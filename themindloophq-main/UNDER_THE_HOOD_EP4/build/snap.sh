#!/bin/bash
# bash build/snap.sh <name> t1,t2,... [name t1,t2,...]: snapshot sets side by side, each tiled into build/snaps/<name>.jpg
cd "$(dirname "$0")/.."
while [ $# -gt 0 ]; do ( npx --yes hyperframes@0.10.37 snapshot --no-end -o build/snaps/$1 --at $2 > build/snaps/$1.log 2>&1 || tail -5 build/snaps/$1.log
 n=$(ls build/snaps/$1/frame-*.png | wc -l); ffmpeg -v error -y $(for f in build/snaps/$1/frame-*.png; do printf -- "-i %s " $f; done) -filter_complex "$(for ((i=0;i<n;i++)); do printf "[$i:v]crop=1080:1340:0:320,scale=480:-1[v$i];"; done)$(for ((i=0;i<n;i++)); do printf "[v$i]"; done)xstack=inputs=$n:grid=4x$(( (n+3)/4 )):fill=black" -frames:v 1 build/snaps/$1.jpg ) & shift 2; done; wait
