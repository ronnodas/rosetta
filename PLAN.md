# Heaven's Vault Glyph Translator (Rosetta) — Project Plan

## 1. Architecture Overview
- **Zero-Build Frontend (Vanilla HTML/CSS/JS):** A lightweight, mobile-first web app that runs entirely in a phone's browser.
- **Offline Precomputation (Python):** A one-time script (`scripts/parse_dict.py`) to parse the Gamer Escape wiki dictionary (`data/spoilers.html`) and compile `data/dictionary.json`.
- **Local Hosting:** Served over local Wi-Fi (e.g., `python3 -m http.server 8000 --bind 0.0.0.0`) so it can be opened directly on a phone browser.

## 2. Phase 1: Data Extraction & Precomputation (Python) — DONE
- Parse `data/spoilers.html` into `data/dictionary.json`:
  - `atoms`: 46 atomic glyphs (`glyph`, `atom`, `type`, `meaning`)
  - `words`: 872 dictionary words (`word`, `meaning`, `subwords`, `logic`)
  - `morphemes`: 58 additional morphemes

## 3. Phase 2: In-Browser Segmentation & Solver (`js/solver.js`)
- Build a Trie from `dictionary.json` on page load for fast $O(L)$ word matching.
- Use Dynamic Programming / Backtracking with Memoization to break an unbroken string of glyphs into valid dictionary words:
  - **Exact matches:** Complete dictionary words.
  - **Partial start:** Optional first segment matching a proper suffix of a known dictionary word.
  - **Partial end:** Optional last segment matching a proper prefix of a known dictionary word.
- Rank candidate segmentations by fewest partial segments, fewest total segments, and shortest partial text.

## 4. Phase 3: Mobile-First UI (`index.html`, `css/style.css`, `js/app.js`)
- **Glyph Sequence Bar (Top):** Horizontal scrollable strip of tapped glyphs with Backspace, Clear, and tap-to-remove.
- **Results Panel (Middle):** Live-updating word breakdown with translations, subword logic, and partial-word completion candidates.
- **Visual Glyph Picker (Bottom):** Touch-friendly grid (44×44px+ tap targets) of atomic glyphs rendered with the `Ancient` webfont (`assets/fonts/ancientrunes.woff2`), grouped by category tabs (`All`, `Part of speech`, `Connector`, `Root`, etc.).
- **Extensibility:** Input layer emits a string of glyph IDs to the solver, making it easy to add text-code input or camera/image matching later.

## 5. Phase 4: Local Hosting & Verification
- Test solver against real *Heaven's Vault* glyph strings (exact, partial-start, partial-end, ambiguous).
- Serve locally and verify mobile layout.
