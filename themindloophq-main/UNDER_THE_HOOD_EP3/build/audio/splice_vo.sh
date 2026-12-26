#!/bin/bash
# Joins the original voiceover and the two later recordings into assets/audio/voiceover/vo_main.mp3 (wording untouched).
# New line A sits after "...the airline's system.", new line B after "...onto different routes.".
# Old time -> new time: before 25.50 unchanged; 25.50-48.45 +4.55 s; after 48.45 +7.48 s.
set -e; cd "$(dirname "$0")/../.."
O=$(ls Brief/*T17_03_27*.mp3); A=$(ls Brief/*T18_02_38*.mp3); B=$(ls Brief/*T18_14_23*.mp3)
lufs() { ffmpeg -hide_banner -i "$1" -af "$2" -f null - 2>&1 | grep -E "^ +I:" | tail -1 | awk '{print $2}'; }
LO=$(lufs "$O" "atrim=18:30,ebur128=framelog=quiet"); LA=$(lufs "$A" ebur128=framelog=quiet); LB=$(lufs "$B" ebur128=framelog=quiet)
GA=$(awk "BEGIN{print $LO-($LA)}"); GB=$(awk "BEGIN{print $LO-($LB)}"); echo "levels: main $LO, A $LA (gain $GA), B $LB (gain $GB)"
F="aresample=44100,aformat=channel_layouts=mono"
ffmpeg -v error -y -i "$O" -i "$A" -i "$B" -filter_complex "
 [0:a]$F,asplit=3[o1][o2][o3];
 [o1]atrim=0:25.30,asetpts=PTS-STARTPTS,afade=t=out:st=25.28:d=0.02,apad=whole_dur=25.56,atrim=0:25.56[p1];
 [1:a]$F,volume=${GA}dB,atrim=0:4.12,asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st=4.09:d=0.03,apad=whole_dur=4.49,atrim=0:4.49[p2];
 [o2]atrim=25.50:48.20,asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=22.68:d=0.02,apad=whole_dur=22.85,atrim=0:22.85[p3];
 [2:a]$F,volume=${GB}dB,atrim=0:2.60,asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st=2.57:d=0.03,apad=whole_dur=3.03,atrim=0:3.03[p4];
 [o3]atrim=start=48.45,asetpts=PTS-STARTPTS,afade=t=in:d=0.02[p5];
 [p1][p2][p3][p4][p5]concat=n=5:v=0:a=1,alimiter=limit=0.97[o]" -map "[o]" -c:a libmp3lame -b:a 192k assets/audio/voiceover/vo_main.mp3
ffprobe -v error -show_entries format=duration -of csv=p=0 assets/audio/voiceover/vo_main.mp3
