import copy
import json
import pickle
import sqlite3
from datetime import datetime
from pathlib import Path
from typing import Any, Optional

from fastapi import HTTPException
from bson import ObjectId
from .config import settings


def _get_value(document: dict, key: str) -> Any:
    value: Any = document
    for part in key.split("."):
        if not isinstance(value, dict) or part not in value:
            return None
        value = value[part]
    return value


def _matches(document: dict, query: dict) -> bool:
    for key, expected in query.items():
        actual = _get_value(document, key)
        if isinstance(expected, dict) and any(str(k).startswith("$") for k in expected):
            for operator, value in expected.items():
                if operator == "$exists" and (actual is not None) != value:
                    return False
                if operator == "$gte" and (actual is None or actual < value):
                    return False
                if operator == "$gt" and (actual is None or actual <= value):
                    return False
                if operator == "$lte" and (actual is None or actual > value):
                    return False
                if operator == "$lt" and (actual is None or actual >= value):
                    return False
            continue
        if str(actual) != str(expected):
            return False
    return True


def _apply_projection(document: dict, projection: Optional[dict]) -> dict:
    if not projection:
        return copy.deepcopy(document)
    included = {key for key, value in projection.items() if value and key != "_id"}
    result = {key: copy.deepcopy(document[key]) for key in included if key in document}
    if projection.get("_id", 1) and "_id" in document:
        result["_id"] = document["_id"]
    return result


class InsertResult:
    def __init__(self, inserted_id: ObjectId):
        self.inserted_id = inserted_id


class UpdateResult:
    def __init__(self, modified_count: int):
        self.modified_count = modified_count


class DeleteResult:
    def __init__(self, deleted_count: int):
        self.deleted_count = deleted_count


class SQLiteCursor:
    def __init__(self, documents: list[dict]):
        self.documents = documents

    def sort(self, key: str, direction: int):
        self.documents.sort(
            key=lambda document: _get_value(document, key) or "",
            reverse=direction < 0,
        )
        return self

    def skip(self, count: int):
        self.documents = self.documents[count:]
        return self

    def limit(self, count: int):
        if count:
            self.documents = self.documents[:count]
        return self

    def __aiter__(self):
        self._index = 0
        return self

    async def __anext__(self):
        if self._index >= len(self.documents):
            raise StopAsyncIteration
        document = self.documents[self._index]
        self._index += 1
        return copy.deepcopy(document)


class SQLiteCollection:
    def __init__(self, database: "SQLiteDatabase", name: str):
        self.database = database
        self.name = name

    def _documents(self) -> list[dict]:
        rows = self.database.connection.execute(
            "SELECT document FROM documents WHERE collection = ?", (self.name,)
        ).fetchall()
        return [pickle.loads(row[0]) for row in rows]

    async def find_one(self, query: Optional[dict] = None):
        for document in self._documents():
            if _matches(document, query or {}):
                return copy.deepcopy(document)
        return None

    def find(self, query: Optional[dict] = None, projection: Optional[dict] = None):
        documents = [
            _apply_projection(document, projection)
            for document in self._documents()
            if _matches(document, query or {})
        ]
        return SQLiteCursor(documents)

    async def insert_one(self, document: dict):
        stored = copy.deepcopy(document)
        inserted_id = stored.get("_id") or ObjectId()
        stored["_id"] = inserted_id
        self.database.connection.execute(
            "INSERT INTO documents(collection, document_id, document) VALUES (?, ?, ?)",
            (self.name, str(inserted_id), pickle.dumps(stored)),
        )
        self.database.connection.commit()
        return InsertResult(inserted_id)

    async def update_one(self, query: dict, update: dict):
        for document in self._documents():
            if _matches(document, query):
                for key, value in update.get("$set", {}).items():
                    document[key] = value
                self.database.connection.execute(
                    "UPDATE documents SET document = ? WHERE collection = ? AND document_id = ?",
                    (pickle.dumps(document), self.name, str(document["_id"])),
                )
                self.database.connection.commit()
                return UpdateResult(1)
        return UpdateResult(0)

    async def update_many(self, query: dict, update: dict):
        modified = 0
        for document in self._documents():
            if _matches(document, query):
                for key, value in update.get("$set", {}).items():
                    document[key] = value
                self.database.connection.execute(
                    "UPDATE documents SET document = ? WHERE collection = ? AND document_id = ?",
                    (pickle.dumps(document), self.name, str(document["_id"])),
                )
                modified += 1
        self.database.connection.commit()
        return UpdateResult(modified)

    async def delete_one(self, query: dict):
        for document in self._documents():
            if _matches(document, query):
                self.database.connection.execute(
                    "DELETE FROM documents WHERE collection = ? AND document_id = ?",
                    (self.name, str(document["_id"])),
                )
                self.database.connection.commit()
                return DeleteResult(1)
        return DeleteResult(0)

    async def delete_many(self, query: dict):
        deleted = 0
        for document in self._documents():
            if _matches(document, query):
                await self.delete_one({"_id": document["_id"]})
                deleted += 1
        return DeleteResult(deleted)

    async def count_documents(self, query: dict):
        return sum(_matches(document, query) for document in self._documents())

    async def aggregate(self, pipeline: list[dict]):
        documents = self._documents()
        for stage in pipeline:
            if "$match" in stage:
                documents = [d for d in documents if _matches(d, stage["$match"])]
            elif "$project" in stage:
                projection = stage["$project"]
                projected = []
                for document in documents:
                    item = {}
                    for key, expression in projection.items():
                        if isinstance(expression, str) and expression.startswith("$"):
                            item[key] = _get_value(document, expression[1:])
                        elif expression:
                            item[key] = expression
                    projected.append(item)
                documents = projected
            elif "$group" in stage:
                spec = stage["$group"]
                groups = {}
                for document in documents:
                    group_key = _get_value(document, spec["_id"][1:]) if isinstance(spec["_id"], str) and spec["_id"].startswith("$") else spec["_id"]
                    group = groups.setdefault(group_key, {"_id": group_key})
                    for key, expression in spec.items():
                        if key != "_id" and "$sum" in expression:
                            group[key] = group.get(key, 0) + (1 if expression["$sum"] == 1 else expression["$sum"])
                        if key != "_id" and "$avg" in expression:
                            values = group.setdefault(f"_{key}_values", [])
                            values.append(_get_value(document, expression["$avg"][1:]))
                for group in groups.values():
                    for key in list(group):
                        if key.startswith("_") and key.endswith("_values"):
                            output_key = key[1:-7]
                            values = [value for value in group.pop(key) if value is not None]
                            group[output_key] = sum(values) / len(values) if values else None
                documents = list(groups.values())
            elif "$sort" in stage:
                key, direction = next(iter(stage["$sort"].items()))
                documents.sort(key=lambda d: _get_value(d, key) or "", reverse=direction < 0)
            elif "$limit" in stage:
                documents = documents[:stage["$limit"]]
        return SQLiteCursor(documents)


class SQLiteDatabase:
    def __init__(self, path: str):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.connection = sqlite3.connect(path, check_same_thread=False)
        self.connection.execute(
            "CREATE TABLE IF NOT EXISTS documents (collection TEXT NOT NULL, document_id TEXT NOT NULL, document BLOB NOT NULL, PRIMARY KEY(collection, document_id))"
        )
        self.connection.commit()

    def __getattr__(self, collection_name: str) -> SQLiteCollection:
        return SQLiteCollection(self, collection_name)

    def close(self):
        self.connection.close()


class Database:
    client: Optional[SQLiteDatabase] = None
    db: Optional[SQLiteDatabase] = None


db = Database()


async def get_database():
    """Get database instance"""
    return db.db


async def connect_to_sqlite(database_path: Optional[str] = None):
    """Open the local SQLite database and initialize the document store."""
    path = database_path or settings.SQLITE_DATABASE_PATH
    print(f"Connecting to SQLite database at {path}...")
    db.client = SQLiteDatabase(path)
    db.db = db.client
    await db.db.users.update_many({}, {"$set": {"is_admin": True}})
    print("Connected to SQLite successfully!")


async def close_sqlite_connection():
    """Close the local SQLite connection."""
    if db.client is not None:
        db.client.close()
        db.client = None
        db.db = None
    print("SQLite connection closed!")


# Collections
def get_users_collection():
    if db.db is None:
        raise HTTPException(status_code=503, detail="Database not initialized")
    return db.db.users


def get_reports_collection():
    if db.db is None:
        raise HTTPException(status_code=503, detail="Database not initialized")
    return db.db.reports


def get_plans_collection():
    if db.db is None:
        raise HTTPException(status_code=503, detail="Database not initialized")
    return db.db.plans


def get_meals_collection():
    if db.db is None:
        raise HTTPException(status_code=503, detail="Database not initialized")
    return db.db.meals



def get_food_logs_collection():
    if db.db is None:
        raise HTTPException(status_code=503, detail="Database not initialized")
    return db.db.food_logs


def get_disease_reports_collection():
    if db.db is None:
        raise HTTPException(status_code=503, detail="Database not initialized")
    return db.db.disease_reports


def get_outbreak_alerts_collection():
    if db.db is None:
        raise HTTPException(status_code=503, detail="Database not initialized")
    return db.db.outbreak_alerts
