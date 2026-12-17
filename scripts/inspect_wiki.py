import requests
from bs4 import BeautifulSoup

url = "https://heavensvault.gamerescape.com/wiki/Language/spoilers"
r = requests.get(url, headers={"User-Agent": "Mozilla/5.0"})
print("Status:", r.status_code, "Length:", len(r.text))
soup = BeautifulSoup(r.text, "html.parser")
tables = soup.find_all("table")
print("Tables:", len(tables))
for i, t in enumerate(tables[:5]):
    rows = t.find_all("tr")
    print(f"Table {i}: {len(rows)} rows, classes={t.get('class')}")
    if rows:
        print("  Header:", [c.get_text(strip=True) for c in rows[0].find_all(["th", "td"])])
        if len(rows) > 1:
            imgs = rows[1].find_all("img")
            print("  Row 1 text:", [c.get_text(strip=True) for c in rows[1].find_all(["th", "td"])])
            print("  Row 1 imgs:", [(img.get("alt"), img.get("src")) for img in imgs[:5]])
