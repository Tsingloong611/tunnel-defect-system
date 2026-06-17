import requests

from backend.tests.test_login import get_token

TOKEN = get_token()

url = "http://localhost:5000/api/history/stats"
headers = {
    "Authorization": f"Bearer {TOKEN}"
}

response = requests.get(url, headers=headers)
print("状态码:", response.status_code)
print("响应内容:", response.json())
