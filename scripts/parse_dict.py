import json
from pathlib import Path
from typing import Any

from bs4 import BeautifulSoup

HTML_PATH = Path("data/spoilers.html")
OUT_PATH = Path("data/dictionary.json")

with HTML_PATH.open(encoding="utf-8") as f:
    soup = BeautifulSoup(f.read(), "html.parser")

tables = soup.find_all("table")

# Table 0: Atomic glyphs
atoms: list[dict[str, Any]] = []
for row in tables[0].find_all("tr")[1:]:
    cells = [c.get_text(strip=True) for c in row.find_all(["th", "td"])]
    if len(cells) >= 4 and cells[0]:
        atoms.append(
            {
                "glyph": cells[0],
                "atom": cells[1],
                "type": cells[2],
                "meaning": cells[3],
            }
        )

# Table 1: Main word dictionary
words: list[dict[str, str]] = []
for row in tables[1].find_all("tr")[1:]:
    cells = [c.get_text(strip=True) for c in row.find_all(["th", "td"])]
    if len(cells) >= 2 and cells[0]:
        w = cells[0]
        meaning = cells[1]
        subwords = cells[2] if len(cells) > 2 else ""
        logic = cells[3] if len(cells) > 3 else ""
        words.append(
            {
                "word": w,
                "meaning": meaning,
                "subwords": subwords,
                "logic": logic,
            }
        )

# Table 2: Morphemes / additional words
morphemes: list[dict[str, str]] = []
for row in tables[2].find_all("tr")[1:]:
    cells = [c.get_text(strip=True) for c in row.find_all(["th", "td"])]
    if len(cells) >= 4 and cells[3]:
        morphemes.append(
            {
                "morpheme": cells[0],
                "meaning": cells[1],
                "subwords": cells[2],
                "written": cells[3],
                "source": cells[4] if len(cells) > 4 else "",
            }
        )

# Count atomic glyph frequencies across all dictionary words
freq: dict[str, int] = {}
for entry in words:
    for ch in entry["word"]:
        freq[ch] = freq.get(ch, 0) + 1

for atom in atoms:
    atom["frequency"] = freq.get(atom["glyph"], 0)

atoms.sort(key=lambda a: a["frequency"], reverse=True)

data = {
    "atoms": atoms,
    "words": words,
    "morphemes": morphemes,
}

OUT_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
print(
    f"Parsed {len(atoms)} atoms, {len(words)} words, {len(morphemes)} morphemes -> {OUT_PATH}"
)
