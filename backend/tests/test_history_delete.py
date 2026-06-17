import requests
from backend.tests.test_login import get_token

TOKEN = get_token()
record_id = 1  # 请确保该记录是当前用户的，否则会返回 404
url = f"http://localhost:5000/api/history/{record_id}"
headers = {
    "Authorization": f"Bearer {TOKEN}"
}

response = requests.delete(url, headers=headers)
print("状态码:", response.status_code)
print("响应内容:", response.json())
