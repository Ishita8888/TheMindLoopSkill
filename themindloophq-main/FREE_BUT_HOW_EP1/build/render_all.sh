#!/bin/bash
# Renders the shared main once, the two platform end cards, joins (stream copy) and muxes platform audio.
# Usage: HF_CLI="<path to hyperframes plugin-cli.mjs>" MAIN_END=54.6 TOTAL=60.8 ./build/render_all.sh
set -e; cd "$(dirname "$0")/.."
: "${HF_CLI:?set HF_CLI to the path of the hyperframes plugin-cli.mjs}"
MAIN_END="${MAIN_END:-54.6}"; TOTAL="${TOTAL:-60.8}"
R="node $HF_CLI render --skill=hyperframes -q delivery --workers 2 --sdr --quiet"
mkdir -p build/video output/instagram output/youtube
cp index.html build/index_instagram.html
$R --start 0 --end "$MAIN_END" -o build/video/main.mp4
$R --start "$MAIN_END" --end "$TOTAL" -o build/video/end_ig.mp4
sed -i 's|"ctaVerb":"FOLLOW","handle":"@themindloophq"|"ctaVerb":"SUBSCRIBE","handle":"@TheMindLoop_YT"|' index.html
cp index.html build/index_youtube.html
$R --start "$MAIN_END" --end "$TOTAL" -o build/video/end_yt.mp4
cp build/index_instagram.html index.html
cd build/video
for p in ig:instagram yt:youtube; do k=${p%%:*}; n=${p##*:}
 printf "file 'main.mp4'\nfile 'end_$k.mp4'\n" > list_$k.txt
 ffmpeg -y -v error -f concat -safe 0 -i list_$k.txt -c copy joined_$k.mp4
 ffmpeg -y -v error -i joined_$k.mp4 -i ../audio/mix_$n.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart ../../output/$n/final_$n.mp4
done
