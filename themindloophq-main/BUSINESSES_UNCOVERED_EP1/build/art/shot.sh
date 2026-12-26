#!/bin/bash
# shot.sh page.html out.png w h : plain browser screenshot, for checking artwork
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; [ -f "$E" ] || E="/c/Program Files/Google/Chrome/Application/chrome.exe"
"$E" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --user-data-dir="$(cygpath -m /tmp)/ml_shot" --window-size=$3,$4 --virtual-time-budget=3000 --screenshot="$(cygpath -am "$2")" "file:///$(cygpath -am "$1")" >/dev/null 2>&1
