
import asyncio

from backend.database import connect_to_sqlite, close_sqlite_connection, get_users_collection

async def make_admin():
    try:
        await connect_to_sqlite()
        users = get_users_collection()
        result = await users.update_many({}, {'$set': {'is_admin': True}})
        admins = await users.count_documents({'is_admin': True})
        print(f"Modified: {result.modified_count}, Total admins: {admins}")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        await close_sqlite_connection()

if __name__ == "__main__":
    asyncio.run(make_admin())
