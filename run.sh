#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-8000}"
cd "$(dirname "$0")"

if [ -f .venv/bin/activate ]; then
  # shellcheck disable=SC1091
  source .venv/bin/activate
fi

echo "Serving Rosetta at http://0.0.0.0:${PORT}"
exec python3 -m http.server "$PORT" --bind 0.0.0.0
