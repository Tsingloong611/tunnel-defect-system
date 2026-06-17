import requests

url = "http://localhost:5000/api/auth/register"
data = {
    "username": "testuser1",
    "email": "testuser1@example.com",
    "password": "12345678",
    "full_name": "测试用户1"
}
response = requests.post(url, json=data)
print(response.status_code)
print(response.json())
