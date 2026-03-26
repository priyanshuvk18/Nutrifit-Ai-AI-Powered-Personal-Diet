
from pymongo import MongoClient
import sys

def make_admin():
    try:
        client = MongoClient('mongodb://localhost:27017')
        db = client['nutrifit_db']
        result = db.users.update_many({}, {'$set': {'is_admin': True}})
        print(f"Matched: {result.matched_count}, Modified: {result.modified_count}")
        
        # Verify
        admins = db.users.count_documents({'is_admin': True})
        print(f"Total admins now: {admins}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    make_admin()
