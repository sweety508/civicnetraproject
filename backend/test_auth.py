import requests
import uuid

BASE_URL = "http://127.0.0.1:8000"

# Generate a unique email for each run to avoid duplicate errors on subsequent test runs
test_email = f"test_{uuid.uuid4().hex[:6]}@example.com"

# 1. Register a new user
register_data = {
    "full_name": "Test User",
    "email": test_email,
    "password": "password123",
    "phone": "1234567890"
}
print(f"Registering new user with email {test_email}...")
resp = requests.post(f"{BASE_URL}/register", json=register_data)
if resp.status_code == 200:
    print("SUCCESS: Register success:", resp.json())
else:
    print("FAILED: Register failed:", resp.status_code, resp.text)

# 2. Duplicate email returns HTTP 409
print("Testing duplicate email...")
resp_dup = requests.post(f"{BASE_URL}/register", json=register_data)
if resp_dup.status_code == 409:
    print("SUCCESS: Duplicate email correctly returned 409")
else:
    print("FAILED: Duplicate email returned:", resp_dup.status_code, resp_dup.text)

# 3. Wrong password returns HTTP 401
print("Testing wrong password...")
login_wrong = {"username": test_email, "password": "wrongpassword"}
resp_wrong = requests.post(f"{BASE_URL}/login", data=login_wrong)
if resp_wrong.status_code == 401:
    print("SUCCESS: Wrong password correctly returned 401")
else:
    print("FAILED: Wrong password returned:", resp_wrong.status_code, resp_wrong.text)

# 4. Login returns a valid JWT
print("Testing successful login...")
login_data = {"username": test_email, "password": "password123"}
resp_login = requests.post(f"{BASE_URL}/login", data=login_data)
token = None
if resp_login.status_code == 200:
    token = resp_login.json().get("access_token")
    print("SUCCESS: Login success, got token:", token[:15] + "...")
else:
    print("FAILED: Login failed:", resp_login.status_code, resp_login.text)

# 5. GET /me works with the JWT
if token:
    print("Testing GET /me...")
    headers = {"Authorization": f"Bearer {token}"}
    resp_me = requests.get(f"{BASE_URL}/me", headers=headers)
    if resp_me.status_code == 200:
        print("SUCCESS: GET /me success:", resp_me.json())
    else:
        print("FAILED: GET /me failed:", resp_me.status_code, resp_me.text)

# 6. Verify User in Database
print("Verifying in Database...")
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import User

engine = create_engine("postgresql://postgres:postgre@localhost:5432/civicnetra_db")
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

db_user = db.query(User).filter(User.email == test_email).first()
if db_user:
    print(f"SUCCESS: User found in DB. ID: {db_user.id}, Hash: {db_user.password_hash[:20]}...")
else:
    print("FAILED: User not found in DB")
db.close()
