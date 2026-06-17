import requests

from backend.tests.test_login import get_token

url = "http://localhost:5000/api/defects/analyze"
token = get_token()
image_path = "./image/img_233.png"  # 替换为你的图片路径


settings = {
}

with open(image_path, "rb") as f:
    files = {
        "file": (image_path, f, "image/png")
    }
    data = {
        "settings_json": str(settings).replace("'", '"')  # 确保是 JSON 字符串
    }
    headers = {
        "Authorization": f"Bearer {token}"
    }

    response = requests.post(url, headers=headers, data=data, files=files)

print("状态码:", response.status_code)
try:
    print("响应内容:", response.json())
except Exception as e:
    print("解析 JSON 失败:", e)
    print("原始响应:", response.text)
