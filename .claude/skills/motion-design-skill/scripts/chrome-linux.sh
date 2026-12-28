#!/bin/sh
# Browser for render.mjs on a Linux cloud container (runs as root, no GPU).
# Use: export CHROME="$PWD/.claude/skills/motion-design-skill/scripts/chrome-linux.sh"  (absolute path)
B=$(ls -d /opt/pw-browsers/chromium-*/real/chrome-linux64/chrome 2>/dev/null | head -1)
[ -x "$B" ] || B=$(command -v chromium || command -v google-chrome || command -v chromium-browser)
exec "$B" --no-sandbox --use-angle=swiftshader --use-gl=angle "$@" 2>/dev/null
