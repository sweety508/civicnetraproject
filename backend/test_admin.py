import requests
import uuid

BASE_URL = "http://127.0.0.1:8000"

# Helper for testing
def create_test_user(prefix, role="citizen"):
    email = f"{prefix}_{uuid.uuid4().hex[:6]}@example.com"
    pwd = "password123"
    
    # Register normally (creates as citizen)
    requests.post(f"{BASE_URL}/register", json={
        "full_name": f"{prefix.capitalize()} Tester",
        "email": email,
        "password": pwd,
        "phone": "0987654321"
    })
    
    # Login to get the ID (token doesn't have ID by default in our current setup without decoding, 
    # but we can fetch /me)
    token = requests.post(f"{BASE_URL}/login", data={"username": email, "password": pwd}).json().get("access_token")
    user_data = requests.get(f"{BASE_URL}/me", headers={"Authorization": f"Bearer {token}"}).json()
    user_id = user_data["id"]
    
    # If role != citizen, update directly in DB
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
        
    return email, pwd, user_id

# --- Setup Users ---
print("Setting up test users...")
cit_email, cit_pwd, cit_id = create_test_user("citizen", "citizen")
adm_email, adm_pwd, adm_id = create_test_user("admin", "admin")

cit_token = requests.post(f"{BASE_URL}/login", data={"username": cit_email, "password": cit_pwd}).json().get("access_token")
adm_token = requests.post(f"{BASE_URL}/login", data={"username": adm_email, "password": adm_pwd}).json().get("access_token")

cit_headers = {"Authorization": f"Bearer {cit_token}"}
adm_headers = {"Authorization": f"Bearer {adm_token}"}

# --- Test 1: Citizen Access Denied ---
print("\nTest 1: Citizen tries to access admin dashboard...")
resp = requests.get(f"{BASE_URL}/admin/dashboard", headers=cit_headers)
if resp.status_code == 403:
    print("SUCCESS: Citizen properly blocked (HTTP 403).")
else:
    print("FAILED: Citizen access not blocked:", resp.status_code)

# --- Test 2: Admin Access & Dashboard ---
print("\nTest 2: Admin accesses dashboard...")
resp = requests.get(f"{BASE_URL}/admin/dashboard", headers=adm_headers)
if resp.status_code == 200:
    dashboard = resp.json()
    print("SUCCESS: Dashboard fetched.")
    for key, val in dashboard.items():
        print(f"  {key}: {val}")
else:
    print("FAILED to fetch dashboard:", resp.status_code, resp.text)

# --- Test 3: Admin List Users ---
print("\nTest 3: Admin fetches users...")
resp = requests.get(f"{BASE_URL}/admin/users", headers=adm_headers)
if resp.status_code == 200:
    print(f"SUCCESS: Fetched {len(resp.json())} users.")
else:
    print("FAILED to fetch users:", resp.status_code)

# --- Test 4: Block & Unblock User ---
print("\nTest 4: Admin blocks citizen...")
resp = requests.patch(f"{BASE_URL}/admin/users/{cit_id}/block", headers=adm_headers)
if resp.status_code == 200 and resp.json().get("role") == "blocked":
    print("SUCCESS: User blocked.")
else:
    print("FAILED to block user:", resp.status_code, resp.text)

print("Admin unblocks citizen...")
resp = requests.patch(f"{BASE_URL}/admin/users/{cit_id}/unblock", headers=adm_headers)
if resp.status_code == 200 and resp.json().get("role") == "citizen":
    print("SUCCESS: User unblocked.")
else:
    print("FAILED to unblock user:", resp.status_code, resp.text)

# --- Test 5: Assign Complaint ---
print("\nTest 5: Create complaint (Citizen) & Assign complaint (Admin)...")
resp_comp = requests.post(f"{BASE_URL}/complaints", json={
    "title": "Broken signal",
    "issue_type": "Traffic",
    "priority": "High"
}, headers=cit_headers)
complaint_id = resp_comp.json()["id"]

# To assign, the status must transition from Verified, but the update_complaint_status function requires
# a valid transition. Let's first Verify it, then Assign it.
print("Admin verifying complaint...")
requests.patch(f"{BASE_URL}/complaints/{complaint_id}/status", json={"new_status": "Verified"}, headers=adm_headers)

print("Admin assigning complaint via /admin endpoint...")
resp_assign = requests.patch(f"{BASE_URL}/admin/complaints/{complaint_id}/assign", headers=adm_headers)
if resp_assign.status_code == 200 and resp_assign.json().get("status") == "Assigned":
    print("SUCCESS: Complaint assigned.")
else:
    print("FAILED to assign complaint:", resp_assign.status_code, resp_assign.text)

print("\nAll tests completed.")
