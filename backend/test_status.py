import requests
import uuid

BASE_URL = "http://127.0.0.1:8000"

# Helper for testing
def create_test_user(prefix, role="citizen"):
    email = f"{prefix}_{uuid.uuid4().hex[:6]}@example.com"
    pwd = "password123"
    
    # 1. Register normally (creates as citizen)
    requests.post(f"{BASE_URL}/register", json={
        "full_name": f"{prefix.capitalize()} Tester",
        "email": email,
        "password": pwd,
        "phone": "0987654321"
    })
    
    # 2. If role != citizen, update directly in DB
    if role != "citizen":
        from sqlalchemy import create_engine
        from sqlalchemy.orm import sessionmaker
        from app.models import User
        
        engine = create_engine("postgresql://postgres:postgre@localhost:5432/civicnetra_db")
        SessionLocal = sessionmaker(bind=engine)
        db = SessionLocal()
        db_user = db.query(User).filter(User.email == email).first()
        db_user.role = role
        db.commit()
        db.close()
        
    return email, pwd

# --- Setup Users ---
print("Setting up test users...")
cit_email, cit_pwd = create_test_user("citizen", "citizen")
adm_email, adm_pwd = create_test_user("admin", "admin")

cit_token = requests.post(f"{BASE_URL}/login", data={"username": cit_email, "password": cit_pwd}).json().get("access_token")
adm_token = requests.post(f"{BASE_URL}/login", data={"username": adm_email, "password": adm_pwd}).json().get("access_token")

cit_headers = {"Authorization": f"Bearer {cit_token}"}
adm_headers = {"Authorization": f"Bearer {adm_token}"}

# --- Create Complaint ---
print("\nCreating complaint as Citizen...")
resp_comp = requests.post(f"{BASE_URL}/complaints", json={
    "title": "Broken pipe",
    "issue_type": "Water",
    "priority": "High"
}, headers=cit_headers)
complaint_id = resp_comp.json()["id"]

# --- Test 1: Citizen tries to update status (should 403) ---
print("\nTest 1: Citizen trying to update status to 'Verified'...")
resp = requests.patch(f"{BASE_URL}/complaints/{complaint_id}/status", json={"new_status": "Verified"}, headers=cit_headers)
if resp.status_code == 403:
    print("SUCCESS: Citizen properly blocked from updating status.")
else:
    print("FAILED: Citizen should be blocked, got", resp.status_code)

# --- Test 2: Admin tries invalid transition (Submitted -> Resolved) ---
print("\nTest 2: Admin tries invalid transition 'Submitted' -> 'Resolved'...")
resp = requests.patch(f"{BASE_URL}/complaints/{complaint_id}/status", json={"new_status": "Resolved"}, headers=adm_headers)
if resp.status_code == 400:
    print("SUCCESS: Invalid transition properly rejected.")
else:
    print("FAILED: Transition should be rejected, got", resp.status_code)

# --- Test 3: Admin performs valid transitions ---
transitions = ["Verified", "Assigned", "In Progress", "Resolved"]
print(f"\nTest 3: Admin performs valid transitions: {transitions}")
for status in transitions:
    resp = requests.patch(f"{BASE_URL}/complaints/{complaint_id}/status", json={"new_status": status}, headers=adm_headers)
    if resp.status_code == 200:
        print(f" -> Moved to {status}")
    else:
        print(f"FAILED to move to {status}:", resp.status_code, resp.text)
        exit(1)

# --- Test 4: Fetch History ---
print("\nTest 4: Citizen fetches complaint history...")
resp = requests.get(f"{BASE_URL}/complaints/{complaint_id}/history", headers=cit_headers)
if resp.status_code == 200:
    history = resp.json()
    print(f"SUCCESS: Retrieved {len(history)} history records.")
    for record in history:
        print(f"  [{record['changed_at']}] {record['old_status']} -> {record['new_status']}")
else:
    print("FAILED to fetch history:", resp.status_code, resp.text)

print("\nAll tests completed.")
