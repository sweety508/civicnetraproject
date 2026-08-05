import requests
import uuid
import os

BASE_URL = "http://127.0.0.1:8000"

# 1. Setup - Create a user, login, and create a complaint
test_email = f"test_image_{uuid.uuid4().hex[:6]}@example.com"
print(f"Setting up with user: {test_email}")
requests.post(f"{BASE_URL}/register", json={
    "full_name": "Image Tester",
    "email": test_email,
    "password": "password123",
    "phone": "0987654321"
})

token = requests.post(f"{BASE_URL}/login", data={"username": test_email, "password": "password123"}).json().get("access_token")
headers = {"Authorization": f"Bearer {token}"}

resp_create_comp = requests.post(f"{BASE_URL}/complaints", json={
    "title": "Broken Streetlight",
    "issue_type": "Infrastructure",
    "priority": "Medium"
}, headers=headers)

if resp_create_comp.status_code != 201:
    print("FAILED to create complaint for image testing:", resp_create_comp.text)
    exit(1)

complaint_id = resp_create_comp.json()["id"]
print(f"Created complaint: {complaint_id}")

# 2. Upload an image
print("\nTesting POST /complaints/{id}/images...")
# Create a dummy image file
dummy_image_path = "test_image.jpg"
with open(dummy_image_path, "wb") as f:
    f.write(b"dummy image content")

with open(dummy_image_path, "rb") as img_file:
    files = {"file": ("test_image.jpg", img_file, "image/jpeg")}
    resp_upload = requests.post(f"{BASE_URL}/complaints/{complaint_id}/images", files=files, headers=headers)

if resp_upload.status_code == 201:
    image_data = resp_upload.json()
    print("SUCCESS: Image uploaded:", image_data)
    image_id = image_data["id"]
    image_url = image_data["image_url"]
else:
    print("FAILED: Image upload:", resp_upload.status_code, resp_upload.text)
    exit(1)

# 3. Verify Static File Serving
print(f"\nTesting static file serving for {image_url}...")
resp_static = requests.get(f"{BASE_URL}{image_url}")
if resp_static.status_code == 200:
    print("SUCCESS: Static file served properly.")
else:
    print("FAILED: Could not fetch static file:", resp_static.status_code)

# 4. Delete the image
print(f"\nTesting DELETE /complaints/images/{image_id}...")
resp_delete = requests.delete(f"{BASE_URL}/complaints/images/{image_id}", headers=headers)
if resp_delete.status_code == 200:
    print("SUCCESS: Image deleted")
else:
    print("FAILED: Image deletion:", resp_delete.status_code, resp_delete.text)

# Cleanup
if os.path.exists(dummy_image_path):
    os.remove(dummy_image_path)
