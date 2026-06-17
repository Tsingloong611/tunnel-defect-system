import requests

from backend.tests.test_login import get_token

TOKEN = get_token()
record_id = 2  # 你可以替换为任意存在的记录ID
url = f"http://localhost:5000/api/history/{record_id}"
headers = {
    "Authorization": f"Bearer {TOKEN}"
}

response = requests.get(url, headers=headers)
print("状态码:", response.status_code)
print("响应内容:", response.json())
