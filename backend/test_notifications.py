import requests
import uuid

BASE_URL = "http://127.0.0.1:8000"

# Helper for testing
def create_test_user(prefix, role="citizen"):
    email = f"{prefix}_{uuid.uuid4().hex[:6]}@example.com"
    pwd = "password123"
    
    requests.post(f"{BASE_URL}/register", json={
        "full_name": f"{prefix.capitalize()} Tester",
        "email": email,
        "password": pwd,
        "phone": "0987654321"
    })
    
    token = requests.post(f"{BASE_URL}/login", data={"username": email, "password": pwd}).json().get("access_token")
    user_data = requests.get(f"{BASE_URL}/me", headers={"Authorization": f"Bearer {token}"}).json()
    user_id = user_data["id"]
    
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
        
    return email, pwd, user_id, token

# --- Setup Users ---
print("Setting up test users...")
cit_email, cit_pwd, cit_id, cit_token = create_test_user("citizen", "citizen")
adm_email, adm_pwd, adm_id, adm_token = create_test_user("admin", "admin")
# Another citizen for security testing
cit2_email, cit2_pwd, cit2_id, cit2_token = create_test_user("citizen2", "citizen")

cit_headers = {"Authorization": f"Bearer {cit_token}"}
adm_headers = {"Authorization": f"Bearer {adm_token}"}
cit2_headers = {"Authorization": f"Bearer {cit2_token}"}

# --- Action: Create Complaint (should trigger 1 notification) ---
print("\nCitizen creating complaint...")
resp_comp = requests.post(f"{BASE_URL}/complaints", json={
    "title": "Broken bench",
    "issue_type": "Park",
    "priority": "Medium"
}, headers=cit_headers)
complaint_id = resp_comp.json()["id"]

# --- Action: Admin changes statuses (triggers 4 more notifications) ---
print("Admin changing statuses...")
requests.patch(f"{BASE_URL}/complaints/{complaint_id}/status", json={"new_status": "Verified"}, headers=adm_headers)
requests.patch(f"{BASE_URL}/admin/complaints/{complaint_id}/assign", headers=adm_headers)
requests.patch(f"{BASE_URL}/complaints/{complaint_id}/status", json={"new_status": "In Progress"}, headers=adm_headers)
requests.patch(f"{BASE_URL}/complaints/{complaint_id}/status", json={"new_status": "Resolved"}, headers=adm_headers)

# --- Test: Unread Count ---
print("\nTest: Check unread count...")
resp = requests.get(f"{BASE_URL}/notifications/unread-count", headers=cit_headers)
if resp.status_code == 200:
    count = resp.json().get("unread_count")
    if count == 5:
        print("SUCCESS: Unread count is correct (5).")
    else:
        print("FAILED: Expected 5 unread notifications, got", count)
else:
    print("FAILED to fetch unread count:", resp.status_code, resp.text)

# --- Test: Fetch Notifications (Newest First) ---
print("\nTest: Fetch notifications (should be newest first)...")
resp = requests.get(f"{BASE_URL}/notifications", headers=cit_headers)
if resp.status_code == 200:
    notifs = resp.json()
    print(f"SUCCESS: Fetched {len(notifs)} notifications.")
    # The newest should be the Resolved one
    if "resolved" in notifs[0]["title"].lower():
        print("SUCCESS: Newest notification is first.")
    else:
        print("FAILED: Order may be incorrect. First notification is:", notifs[0]["title"])
else:
    print("FAILED to fetch notifications:", resp.status_code, resp.text)

first_notif_id = notifs[0]["id"]

# --- Test: Security (Cannot access another user's notifications) ---
print("\nTest: Second citizen tries to read first citizen's notification...")
resp = requests.patch(f"{BASE_URL}/notifications/{first_notif_id}/read", headers=cit2_headers)
if resp.status_code == 403:
    print("SUCCESS: Access denied properly.")
else:
    print("FAILED: Expected 403, got", resp.status_code)

# --- Test: Mark ONE as Read ---
print("\nTest: Mark one notification as read...")
resp = requests.patch(f"{BASE_URL}/notifications/{first_notif_id}/read", headers=cit_headers)
if resp.status_code == 200 and resp.json().get("is_read") == True:
    print("SUCCESS: Notification marked as read.")
    # Verify count is now 4
    count = requests.get(f"{BASE_URL}/notifications/unread-count", headers=cit_headers).json()["unread_count"]
    if count == 4:
        print("SUCCESS: Unread count updated to 4.")
    else:
        print("FAILED: Count should be 4, got", count)
else:
    print("FAILED to mark read:", resp.status_code, resp.text)

# --- Test: Mark ALL as Read ---
print("\nTest: Mark all as read...")
resp = requests.patch(f"{BASE_URL}/notifications/read-all", headers=cit_headers)
if resp.status_code == 200:
    print("SUCCESS: All marked as read.")
    count = requests.get(f"{BASE_URL}/notifications/unread-count", headers=cit_headers).json()["unread_count"]
    if count == 0:
        print("SUCCESS: Unread count updated to 0.")
    else:
        print("FAILED: Count should be 0, got", count)
else:
    print("FAILED to mark all read:", resp.status_code, resp.text)

# --- Test: Delete a notification ---
print("\nTest: Delete a notification...")
resp = requests.delete(f"{BASE_URL}/notifications/{first_notif_id}", headers=cit_headers)
if resp.status_code == 200:
    print("SUCCESS: Notification deleted.")
    notifs_after = requests.get(f"{BASE_URL}/notifications", headers=cit_headers).json()
    if len(notifs_after) == 4:
        print("SUCCESS: Notification correctly removed from list.")
    else:
        print("FAILED: Notification still in list or too many deleted.")
else:
    print("FAILED to delete notification:", resp.status_code, resp.text)

print("\nAll tests completed.")
