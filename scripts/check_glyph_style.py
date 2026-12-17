from bs4 import BeautifulSoup

with open("data/spoilers.html", encoding="utf-8") as f:
    soup = BeautifulSoup(f.read(), "html.parser")

table0 = soup.find_all("table")[0]
row1 = table0.find_all("tr")[1]
print("Row 1 HTML:")
print(row1.prettify()[:1500])
