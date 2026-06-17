import requests

filename = "6cdb91e0-3919-4121-afa6-cb4457771355.png"  # 替换成实际的图片文件名
url = f"http://localhost:5000/api/images/{filename}"

response = requests.get(url)
print("状态码:", response.status_code)
with open("downloaded_image.png", "wb") as f:
    f.write(response.content)
print("图片已保存为 downloaded_image.png")
