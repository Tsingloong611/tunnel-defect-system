import requests


def get_token():
    url = "http://localhost:5000/api/auth/login"
    data = {
        "username": "testuser1",
        "password": "12345678"
    }

    headers = {
        "Content-Type": "application/x-www-form-urlencoded"
    }

    response = requests.post(url, data=data, headers=headers)
    print("<UNK>:", response.status_code)
    print("<UNK>:", response.text)
    return response.json()["access_token"]

get_token()