# Rosetta

A locally hosted, mobile-first web app for translating unbroken strings of *Heaven's Vault* glyphs.

## Features
- **Visual Glyph Picker:** Touch-friendly grid rendered with the `Ancient` webfont (`assets/fonts/ancientrunes.woff2`), sorted by personal usage (persisted in `localStorage`, re-sorted on **Clear**) with dictionary frequency as the tie-breaker.
- **In-Browser Segmentation Solver:** Uses a Trie and dynamic programming (`js/solver.js`) to break glyph strings into valid dictionary words, supporting optional partial words at the start (suffixes) and end (prefixes).
- **Offline-First:** Zero build step; runs entirely in the browser from `data/dictionary.json`.

## Quick Start

```bash
./run.sh        # Serves on port 8000 (http://0.0.0.0:8000)
./run.sh 8080   # Or specify a custom port
```

Open `http://<your-host-ip>:8000` in your phone's browser on the same local network.

## Setup (Font & Dictionary)

Because the font and wiki dictionary are third-party assets, they are not included in this repository. Before running the app:

1. **Font:** Download [`ancientrunes.woff2`](https://heavensvault.gamerescape.com/fonts/ancientrunes.woff2) and save it to `assets/fonts/ancientrunes.woff2`.
2. **Dictionary:** Open [`Language/spoilers`](https://heavensvault.gamerescape.com/wiki/Language/spoilers) in your browser, save the page as `data/spoilers.html`, and generate `data/dictionary.json`:
   ```bash
   source .venv/bin/activate
   python scripts/parse_dict.py
   ```
