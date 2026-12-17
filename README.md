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

## Regenerating the Dictionary

If you update `data/spoilers.html` (saved from the [Gamer Escape wiki](https://heavensvault.gamerescape.com/wiki/Language/spoilers)):

```bash
source .venv/bin/activate
python scripts/parse_dict.py
```
