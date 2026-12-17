from bs4 import BeautifulSoup

with open("data/spoilers.html", encoding="utf-8") as f:
    soup = BeautifulSoup(f.read(), "html.parser")

tables = soup.find_all("table")
print("Tables:", len(tables))
for i, t in enumerate(tables[:10]):
    rows = t.find_all("tr")
    print(f"Table {i}: {len(rows)} rows, classes={t.get('class')}")
    if rows:
        print(
            "  Header:",
            [c.get_text(strip=True) for c in rows[0].find_all(["th", "td"])],
        )
        if len(rows) > 1:
            imgs = rows[1].find_all("img")
            print(
                "  Row 1 text:",
                [c.get_text(strip=True) for c in rows[1].find_all(["th", "td"])],
            )
            print(
                "  Row 1 imgs:", [(img.get("alt"), img.get("src")) for img in imgs[:5]]
            )
