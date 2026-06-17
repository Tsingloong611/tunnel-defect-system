import requests

url = "http://localhost:5000/api/auth/me"
headers = {
    "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlcjEiLCJpZCI6MywiZXhwIjoxNzQ2MzQ2MDIwfQ.SDS_sRvUjA_dDj0XLd99uV-pk8bk5tXXOT8TC4_iA_g"
}

response = requests.get(url, headers=headers)
print("状态码:", response.status_code)
print("响应内容:", response.text)  # 不用 .json()，直接输出文本
