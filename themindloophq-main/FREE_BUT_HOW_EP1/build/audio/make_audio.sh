#!/bin/bash
# FREE BUT HOW? Ep 01: builds build/audio/mix_instagram.wav and mix_youtube.wav (48 kHz stereo, about -14 LUFS).
# Main VO at 0 s, platform CTA VO at MAIN_END (start of the end scene), music bed (Mixkit Fallen Asper)
# trimmed and faded to the full length and ducked under the voice, procedural SFX on visible actions.
# v3: music 5 dB lower (MUSIC_DB), whooshes on scene changes, box sounds, coin clinks + counter ticks, landing chime.
set -e; cd "$(dirname "$0")/../.."
MAIN_END=38.7
MUSIC_DB=${MUSIC_DB:--20}
VO=assets/audio/voiceover/vo_main.mp3
MUSIC=../brand/music/Mixkit_FallenAsper_565_Mininni.mp3
TPL=../_episode_template/assets/audio/voiceover
rm -rf build/audio/sfx; mkdir -p build/audio/sfx

# sfx name time(s) dur expr gain_db [extra filters]
sfx() {
  local extra=${6:+,$6}
  ffmpeg -v error -y -f lavfi -i "aevalsrc=$4:s=48000:d=$3" -af "volume=$5dB$extra,adelay=$(awk "BEGIN{print int($2*1000)}"):all=1,apad=whole_dur=$MAIN_END" -ac 1 build/audio/sfx/$1.wav
}
WHOOSH="(random(0)*2-1)*pow(sin(PI*t/0.55)\,2)"
# --- scene 1-2 ---
sfx chime   0.05 0.9  "0.6*sin(2*PI*1320*t)*exp(-5*t)+0.4*sin(2*PI*1980*t)*exp(-7*t)" -26
sfx pop     0.15 0.12 "sin(2*PI*(500+400*exp(-40*t))*t)*exp(-30*t)" -26
sfx bass    3.12 1.0  "sin(2*PI*(52+40*exp(-20*t))*t)*exp(-4*t)*min(1\,t/0.005)" -14
sfx wh1     3.75 0.55 "$WHOOSH" -24 "lowpass=f=1800,highpass=f=200"
sfx tap1    4.60 0.08 "(0.7*sin(2*PI*1900*t))*exp(-70*t)" -26
sfx tap2    4.95 0.08 "(0.7*sin(2*PI*2000*t))*exp(-70*t)" -26
sfx tap3    5.30 0.08 "(0.7*sin(2*PI*2100*t))*exp(-70*t)" -26
sfx wh2     7.60 0.55 "$WHOOSH" -27 "lowpass=f=1400,highpass=f=200"
# --- scene 3: the box ---
sfx card    8.20 0.45 "(random(0)*2-1)*exp(-9*t)*0.5" -30 "lowpass=f=2500"
sfx flap1   8.72 0.2  "(0.7*sin(2*PI*110*t)+0.5*(random(0)*2-1))*exp(-28*t)" -20 "lowpass=f=900"
sfx flap2   8.97 0.2  "(0.7*sin(2*PI*120*t)+0.5*(random(0)*2-1))*exp(-28*t)" -20 "lowpass=f=900"
sfx tape    9.05 0.45 "(random(0)*2-1)*(0.55+0.45*sin(2*PI*38*t))*min(1\,t/0.03)*min(1\,(0.45-t)/0.05)" -27 "highpass=f=1200,lowpass=f=7000"
sfx label   9.62 0.1  "(0.6*sin(2*PI*700*t)+0.4*(random(0)*2-1))*exp(-45*t)" -24 "lowpass=f=3000"
sfx wh3    10.05 0.5  "$WHOOSH" -28 "lowpass=f=2200,highpass=f=300"
sfx notif  10.40 0.7  "0.6*sin(2*PI*880*t)*exp(-8*t)+0.5*sin(2*PI*1320*(t-0.12))*exp(-8*(t-0.12))*gte(t\,0.12)" -24
# --- scenes 4-5 ---
sfx wh4    15.20 0.6  "$WHOOSH" -26 "lowpass=f=1600,highpass=f=200"
sfx click  16.10 0.05 "sin(2*PI*2400*t)*exp(-150*t)" -22
sfx pay    18.29 0.15 "sin(2*PI*(160+80*exp(-30*t))*t)*exp(-25*t)" -18
sfx dont   19.62 0.15 "sin(2*PI*(140+80*exp(-30*t))*t)*exp(-25*t)" -18
# --- scene 6: money generating ---
sfx wh5    20.60 0.5  "$WHOOSH" -28 "lowpass=f=2000,highpass=f=300"
for n in $(seq 0 47); do   # one clink per coin, landing ~0.1 s after each drop starts (drops at 1.0 + n*4.75/47 local)
  T=$(awk "BEGIN{printf \"%.3f\", 20.7+1.0+$n*4.75/47+0.10}")
  F=$(( 2700 + (n*37 % 9) * 95 ))
  sfx coin$n $T 0.2 "0.5*sin(2*PI*$F*t)*exp(-38*t)+0.35*sin(2*PI*$F*1.49*t)*exp(-52*t)+0.22*sin(2*PI*$F*2.13*t)*exp(-70*t)" -29
done
for k in $(seq 0 23); do   # soft counter ticks while the figure climbs
  T=$(awk "BEGIN{printf \"%.3f\", 21.75+$k*0.2}")
  sfx tick$k $T 0.03 "sin(2*PI*3300*t)*exp(-220*t)" -34
done
sfx swell  25.20 2.0  "(0.5*sin(2*PI*110*t)+0.3*sin(2*PI*165*t))*sin(PI*t/2.0)" -26
sfx land   26.65 1.2  "0.5*sin(2*PI*1568*t)*exp(-4*t)+0.45*sin(2*PI*2093*(t-0.09))*exp(-4*(t-0.09))*gte(t\,0.09)+0.2*sin(2*PI*3136*t)*exp(-9*t)" -22
# --- scene 7 ---
sfx wh6    28.30 0.5  "$WHOOSH" -28 "lowpass=f=1800,highpass=f=250"
sfx tick   29.50 0.08 "(0.8*sin(2*PI*1800*t))*exp(-90*t)" -22
sfx res    31.00 1.6  "(0.4*sin(2*PI*440*t)+0.3*sin(2*PI*660*t))*exp(-3*t)*min(1\,t/0.01)" -30
sfx spons  33.15 0.12 "sin(2*PI*(600+500*exp(-40*t))*t)*exp(-28*t)" -26
sfx lock   35.85 0.06 "sin(2*PI*2600*t)*exp(-120*t)" -24
N=$(ls build/audio/sfx/*.wav | wc -l)
ffmpeg -v error -y $(for f in build/audio/sfx/*.wav; do printf -- "-i %s " "$f"; done) \
  -filter_complex "amix=inputs=$N:normalize=0,atrim=0:$MAIN_END" -ar 48000 -ac 1 build/audio/sfx_bed.wav
echo "sfx events: $N"

for p in instagram:ElevenLabs_Insta.mp3:5.966667 youtube:ElevenLabs_YT.mp3:6.266667; do
  IFS=: read NAME CTA ENDLEN <<< "$p"
  T=$(awk "BEGIN{printf \"%.6f\", $MAIN_END+$ENDLEN}")
  FO=$(awk "BEGIN{print $T-2.0}")
  ffmpeg -v error -y -i "$VO" -i "$TPL/$CTA" -i "$MUSIC" -i build/audio/sfx_bed.wav -filter_complex "
    [0:a]aresample=48000,pan=stereo|c0=c0|c1=c0[vm];
    [1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,atrim=0:$ENDLEN,adelay=$(awk "BEGIN{print int($MAIN_END*1000)}"):all=1[vc];
    [vm][vc]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=$T,atrim=0:$T[voice];
    [voice]asplit=2[v1][key];
    [2:a]aresample=48000,atrim=0:$T,asetpts=PTS-STARTPTS,volume=${MUSIC_DB}dB,afade=t=in:d=0.8,afade=t=out:st=$FO:d=2.0[mus];
    [mus][key]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=450:makeup=1[duck];
    [3:a]aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=$T[fx];
    [v1][duck][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur=$T,atrim=0:$T[out]" \
    -map "[out]" -ar 48000 -ac 2 -c:a pcm_s16le build/audio/mix_$NAME.wav
  echo "$NAME: $(ffprobe -v error -show_entries format=duration -of csv=p=0 build/audio/mix_$NAME.wav) s"
done
