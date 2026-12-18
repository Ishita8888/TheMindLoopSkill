#!/bin/bash
# House kit (no episode content). Joins the once-rendered main (build/video/main.mp4) with each platform end scene,
# replaces all audio with build/audio/mix_<platform>.wav (made by build/audio/make_audio.sh),
# writes Output/<platform>/final_<platform>.mp4.
# Stream copy when the main's H.264 parameters match the end clip; otherwise (END_X264=1)
# the end clip is re-encoded once with the main's settings so the join stays a stream copy.
set -e; cd "$(dirname "$0")/.."
MAIN=${MAIN:-main.mp4}
LS=../_episode_template/assets/video/LastScene
mkdir -p Output/instagram Output/youtube build/video
sig() { ffprobe -v error -select_streams v -show_entries stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,time_base -of csv=p=0 "$1"; }
for p in instagram:TheMindLoop_Instagram.mp4 youtube:TheMindLoop_YouTube.mp4; do
  NAME=${p%%:*}; CLIP=${p##*:}
  OUT=Output/$NAME/final_$NAME.mp4
  if [ "$(sig build/video/$MAIN)" = "$(sig $LS/$CLIP)" ] && [ -z "$END_X264" ]; then
    ffmpeg -v error -y -i "$LS/$CLIP" -an -c:v copy build/video/end_$NAME.mp4      # drop the clip's own voice
  else
    ffmpeg -v error -y -i "$LS/$CLIP" -an -c:v libx264 -profile:v high -level 4.0 -pix_fmt yuv420p -preset slow -crf 15 -r 30 -video_track_timescale 15360 build/video/end_$NAME.mp4
  fi
  printf "file '$MAIN'\nfile 'end_$NAME.mp4'\n" > build/video/list_$NAME.txt
  ffmpeg -v error -y -f concat -safe 0 -i build/video/list_$NAME.txt -c copy build/video/joined_$NAME.mp4
  N=$(ffprobe -v error -select_streams v -count_frames -show_entries stream=nb_read_frames -of csv=p=0 build/video/joined_$NAME.mp4); T=$(awk "BEGIN{printf \"%.6f\", $N/30}")
  ffmpeg -v error -y -i build/video/joined_$NAME.mp4 -i build/audio/mix_$NAME.wav -map 0:v -map 1:a \
    -c:v copy -af "apad" -c:a aac -b:a 256k -ar 48000 -t "$T" -movflags +faststart "$OUT"
  echo "$NAME -> $OUT ($N frames, $T s)"
done
