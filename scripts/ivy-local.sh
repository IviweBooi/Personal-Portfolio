#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
echo "Private Ivy preview on this Mac only. Stop with Control-C."
echo "Use a dedicated, unbilled Free Tier project. Do not continue if billing is linked."
read -r -p "Confirm Free tier, age 18+ and location in South Africa by typing YES: " confirmed
[ "$confirmed" = "YES" ] || exit 1
read -r -s -p "Paste Gemini key (hidden, used for this session only): " IVY_GEMINI_KEY
echo
[ -n "$IVY_GEMINI_KEY" ] || exit 1
export IVY_GEMINI_KEY
exec node scripts/ivy-local.mjs
