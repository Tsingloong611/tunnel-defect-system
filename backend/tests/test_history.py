import requests

from backend.tests.test_login import get_token

TOKEN = get_token()
url = "http://localhost:5000/api/history"
headers = {
    "Authorization": f"Bearer {TOKEN}"  # 替换为你刚才使用的有效 token
}

response = requests.get(url, headers=headers)
print("状态码:", response.status_code)
print("原始响应内容:", response.text)
