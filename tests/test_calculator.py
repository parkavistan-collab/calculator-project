from main import app

client = app.test_client()

def check(url, expected):
    assert client.get(url).get_json()["result"] == expected

def test_add():
    check("/add?a=10&b=5", 15)

def test_subtract():
    check("/subtract?a=10&b=5", 5)

def test_multiply():
    check("/multiply?a=10&b=5", 50)

def test_divide():
    check("/divide?a=10&b=5", 2)