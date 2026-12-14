#!/bin/bash
# Joins the once-rendered main with each platform end scene by stream copy,
# replaces all audio with build/audio/mix_<platform>.wav (made by build/audio/make_audio.sh),
# writes Output/<platform>/final_<platform><SUFFIX>.mp4.
# Usage: MAIN=main_v2.mp4 SUFFIX=_v2 bash build/finish.sh   (defaults: main.mp4, no suffix)
# v3 (subtitles burned into main): MAIN=main_v3.mp4 SUFFIX=_v3 END_X264=1 bash build/finish.sh
set -e; cd "$(dirname "$0")/.."
MAIN=${MAIN:-main.mp4}; SUFFIX=${SUFFIX:-}
LS=../_episode_template/assets/video/LastScene
mkdir -p Output/instagram Output/youtube build/video
for p in instagram:TheMindLoop_Instagram.mp4 youtube:TheMindLoop_YouTube.mp4; do
  NAME=${p%%:*}; CLIP=${p##*:}
  OUT=Output/$NAME/final_$NAME$SUFFIX.mp4
  if [ -n "$END_X264" ]; then   # main was re-encoded (e.g. burned subtitles): encode the end clip with the same x264 settings
    ffmpeg -v error -y -i "$LS/$CLIP" -an -c:v libx264 -profile:v high -level 4.0 -pix_fmt yuv420p -preset slow -crf 15 -r 30 -video_track_timescale 15360 build/video/end_$NAME.mp4
  else
    ffmpeg -v error -y -i "$LS/$CLIP" -an -c:v copy build/video/end_$NAME.mp4      # drop the clip's own voice
  fi
  printf "file '$MAIN'\nfile 'end_$NAME.mp4'\n" > build/video/list_$NAME$SUFFIX.txt
  ffmpeg -v error -y -f concat -safe 0 -i build/video/list_$NAME$SUFFIX.txt -c copy build/video/joined_$NAME$SUFFIX.mp4
  N=$(ffprobe -v error -select_streams v -count_frames -show_entries stream=nb_read_frames -of csv=p=0 build/video/joined_$NAME$SUFFIX.mp4); T=$(awk "BEGIN{printf \"%.6f\", $N/30}")
  ffmpeg -v error -y -i build/video/joined_$NAME$SUFFIX.mp4 -i build/audio/mix_$NAME.wav -map 0:v -map 1:a \
    -c:v copy -af "apad" -c:a aac -b:a 256k -ar 48000 -t "$T" -movflags +faststart "$OUT"
  echo "$NAME -> $OUT ($T s)"
done
