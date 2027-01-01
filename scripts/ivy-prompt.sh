#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
if curl -fs --max-time 1 http://127.0.0.1:8787/ >/dev/null; then
  echo "Local preview already running."
  exit 0
fi
IVY_GEMINI_KEY="$(/usr/bin/osascript <<'APPLESCRIPT'
tell application "System Events"
  activate
  set answer to display dialog "Ivy local preview — Gemini API key" & return & return & "Continue only if you are 18+, in South Africa and your project is Free Tier with billing disabled. Paste your Gemini key below. It stays in the local server's memory for this session. Gemini receives screened portfolio questions and up to three recent exchanges." default answer "" with hidden answer buttons {"Cancel", "Start Ivy"} default button "Start Ivy" cancel button "Cancel" with title "Ivy • Private setup"
  return text returned of answer
end tell
APPLESCRIPT
)"
[ -n "$IVY_GEMINI_KEY" ] || exit 1
export IVY_GEMINI_KEY
exec node scripts/ivy-local.mjs
