# This file tests the backend document upload endpoint.
# It logs in as the seeded admin and uploads a small sample file to horse id 1.

import json
import pathlib
import urllib.request
import urllib.parse

BASE_URL = "http://127.0.0.1:4000/api/v1"
TEST_FILE = pathlib.Path("test-upload.txt")

if __name__ == "__main__":
    if not TEST_FILE.exists():
        TEST_FILE.write_text("test-upload content")
    login_data = json.dumps({
        "email": "admin@federation.local",
        "password": "AdminPass123!",
    }).encode("utf-8")

    req = urllib.request.Request(f"{BASE_URL}/auth/login", data=login_data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as resp:
        auth = json.loads(resp.read().decode())
    token = auth["data"]["token"]
    print("Logged in, token length:", len(token))

    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    body_lines = []
    body_lines.append(f"--{boundary}")
    body_lines.append('Content-Disposition: form-data; name="file"; filename="test-upload.txt"')
    body_lines.append("Content-Type: text/plain")
    body_lines.append("")
    body_lines.append(TEST_FILE.read_text())
    body_lines.append(f"--{boundary}--")
    body = "\r\n".join(body_lines).encode("utf-8")

    upload_req = urllib.request.Request(
        f"{BASE_URL}/horses/1/documents",
        data=body,
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "Authorization": f"Bearer {token}",
        },
    )

    with urllib.request.urlopen(upload_req) as resp:
        result = json.loads(resp.read().decode())
    print("Upload result:", result)
