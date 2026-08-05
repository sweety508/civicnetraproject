import requests
import uuid

BASE_URL = "http://127.0.0.1:8000"

# Register a unique user for this test
test_email = f"test_complaint_{uuid.uuid4().hex[:6]}@example.com"
register_data = {
    "full_name": "Complaint Tester",
    "email": test_email,
    "password": "password123",
    "phone": "0987654321"
}
requests.post(f"{BASE_URL}/register", json=register_data)

# Login
login_data = {"username": test_email, "password": "password123"}
resp_login = requests.post(f"{BASE_URL}/login", data=login_data)
token = resp_login.json().get("access_token")
headers = {"Authorization": f"Bearer {token}"}

print("=== Testing Complaints Module ===")

# 1. Create a complaint
print("\nTesting POST /complaints...")
complaint_data = {
    "title": "Pothole on Main St",
    "description": "Large pothole causing traffic",
    "issue_type": "Road Hazard",
    "city": "Testville",
    "priority": "High"
}
resp_create = requests.post(f"{BASE_URL}/complaints", json=complaint_data, headers=headers)
if resp_create.status_code == 201:
    created_complaint = resp_create.json()
    print("SUCCESS: Complaint created:", created_complaint)
    complaint_id = created_complaint["id"]
else:
    print("FAILED: Complaint creation:", resp_create.status_code, resp_create.text)
    exit(1)

# 2. Get all complaints
print("\nTesting GET /complaints...")
resp_get_all = requests.get(f"{BASE_URL}/complaints", headers=headers)
if resp_get_all.status_code == 200:
    print("SUCCESS: Fetched all complaints. Count:", len(resp_get_all.json()))
else:
    print("FAILED: Get all complaints:", resp_get_all.status_code, resp_get_all.text)

# 3. Get my complaints
print("\nTesting GET /complaints/my...")
resp_get_my = requests.get(f"{BASE_URL}/complaints/my", headers=headers)
if resp_get_my.status_code == 200:
    print("SUCCESS: Fetched my complaints. Count:", len(resp_get_my.json()))
else:
    print("FAILED: Get my complaints:", resp_get_my.status_code, resp_get_my.text)

# 4. Get complaint by ID
print(f"\nTesting GET /complaints/{complaint_id}...")
resp_get_single = requests.get(f"{BASE_URL}/complaints/{complaint_id}", headers=headers)
if resp_get_single.status_code == 200:
    print("SUCCESS: Fetched single complaint:", resp_get_single.json()["title"])
else:
    print("FAILED: Get single complaint:", resp_get_single.status_code, resp_get_single.text)

# 5. Update complaint
print(f"\nTesting PUT /complaints/{complaint_id}...")
update_data = {"title": "Updated: Pothole on Main St"}
resp_update = requests.put(f"{BASE_URL}/complaints/{complaint_id}", json=update_data, headers=headers)
if resp_update.status_code == 200:
    print("SUCCESS: Complaint updated:", resp_update.json()["title"])
else:
    print("FAILED: Complaint update:", resp_update.status_code, resp_update.text)

# Verify in database before delete
print("\nVerifying in Database...")
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Complaint

engine = create_engine("postgresql://postgres:postgre@localhost:5432/civicnetra_db")
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

db_complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
if db_complaint:
    print(f"SUCCESS: Complaint found in DB. Status: {db_complaint.status}, Title: {db_complaint.title}")
else:
    print("FAILED: Complaint not found in DB")
db.close()

# 6. Delete complaint
print(f"\nTesting DELETE /complaints/{complaint_id}...")
resp_delete = requests.delete(f"{BASE_URL}/complaints/{complaint_id}", headers=headers)
if resp_delete.status_code == 200:
    print("SUCCESS: Complaint deleted")
else:
    print("FAILED: Complaint delete:", resp_delete.status_code, resp_delete.text)

# Verify deletion
db = SessionLocal()
db_complaint_after = db.query(Complaint).filter(Complaint.id == complaint_id).first()
if not db_complaint_after:
    print("SUCCESS: Verified complaint removed from DB")
else:
    print("FAILED: Complaint still in DB after delete")
db.close()
