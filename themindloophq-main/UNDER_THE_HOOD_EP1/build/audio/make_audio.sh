#!/bin/bash
# UNDER THE HOOD Ep 01: builds build/audio/mix_instagram.wav and mix_youtube.wav (48 kHz stereo, about -14 LUFS).
# Main VO at 0 s, platform CTA VO at MAIN_END (start of the end scene), music bed (Mixkit Fallen Asper)
# trimmed and faded to the full length, ducked under the voice, dipped at the shot-02 freeze and under
# "not necessarily the highest-scoring one"; restrained procedural SFX on visible actions only.
set -e; cd "$(dirname "$0")/../.."
MAIN_END=64.533333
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
POP="sin(2*PI*(520+380*exp(-40*t))*t)*exp(-30*t)"
TICK="sin(2*PI*2600*t)*exp(-140*t)"
LOCK="(0.7*sin(2*PI*1500*t)+0.3*sin(2*PI*3000*t))*exp(-60*t)"
tone() { echo "0.6*sin(2*PI*$1*t)*exp(-7*t)+0.25*sin(2*PI*$1*2*t)*exp(-11*t)"; }
PULSE="sin(2*PI*(90+60*exp(-25*t))*t)*exp(-9*t)"

# S01 three uses, hand-off
sfx u1 0.25 0.12 "$POP" -30; sfx u2 0.55 0.12 "$POP" -30; sfx u3 0.85 0.12 "$POP" -30
sfx wh1 2.95 0.55 "$WHOOSH" -30 "lowpass=f=1800,highpass=f=250"
# S02 question, response typing, freeze, detach
sfx q 3.45 0.12 "$POP" -30
i=0; for t in 3.92 4.06 4.31 4.45 4.71 4.86 5.11 5.24; do sfx ty$i $t 0.05 "(random(0)*2-1)*exp(-90*t)" -34 "highpass=f=1500"; i=$((i+1)); done
sfx frz 5.55 0.5 "$PULSE" -26
sfx wh2 6.15 0.55 "$WHOOSH" -31 "lowpass=f=1600,highpass=f=250"
# S03 five precise divisions, then the pieces separate
for k in 0 1 2 3 4; do sfx cut$k $(awk "BEGIN{print 7.167+$k*0.08}") 0.06 "$TICK" -26; done
sfx sep 7.42 0.4 "$WHOOSH" -33 "highpass=f=1200,lowpass=f=6000"
# S04 one reveal per token kind
sfx k0 10.82 0.9 "$(tone 880)" -30; sfx k1 11.92 0.9 "$(tone 988)" -30; sfx k2 12.87 0.9 "$(tone 1175)" -30
# S05 training: a pulse per example, a correction click on wrong guesses, quick ticks as the list scrolls on
for t in 14.85 15.97 17.09 18.21; do sfx p$t $t 0.6 "$PULSE" -28; done
sfx fix1 16.77 0.05 "$LOCK" -28; sfx fix2 19.01 0.05 "$LOCK" -28
sfx scr 19.25 0.6 "$WHOOSH" -33 "lowpass=f=1500,highpass=f=300"
sfx f1 19.47 0.05 "$TICK" -32; sfx f2 19.82 0.05 "$TICK" -32
# S06 parameters settle, the model compacts
sfx wh3 20.57 0.6 "$WHOOSH" -32 "lowpass=f=1500,highpass=f=250"
sfx settle 21.67 1.2 "0.5*sin(2*PI*659*t)*exp(-4*t)+0.35*sin(2*PI*988*(t-0.08))*exp(-4*(t-0.08))*gte(t\,0.08)" -29
sfx wh4 23.57 0.5 "$WHOOSH" -32 "lowpass=f=2000,highpass=f=300"
# S07 the sentence types in, the open slot appears
for k in 0 1 2 3 4; do sfx w$k $(awk "BEGIN{print 26.353+$k*0.32}") 0.05 "(random(0)*2-1)*exp(-80*t)" -31 "highpass=f=1200"; done
sfx slot 27.95 0.12 "$POP" -31
# S08 emphasis travels across the context, model pulse
sfx sweep 28.78 0.9 "(random(0)*2-1)*sin(PI*t/0.9)" -38 "highpass=f=2500,lowpass=f=7000"
sfx m1 30.68 0.6 "$PULSE" -28
# S09 three candidates
sfx m2 32.10 0.6 "$PULSE" -30
sfx c0 33.32 0.9 "$(tone 784)" -30; sfx c1 34.05 0.9 "$(tone 880)" -30; sfx c2 34.84 0.9 "$(tone 988)" -30
# S10 scores fill, the sampler hops and locks on MAT
sfx m3 36.30 0.6 "$PULSE" -30
sfx fill 36.60 1.0 "(0.4*sin(2*PI*330*t)+0.3*sin(2*PI*495*t))*sin(PI*t/1.0)" -34
i=0; for t in 38.95 39.05 39.30 39.60 39.95 40.35 40.85; do sfx h$i $t 0.05 "$TICK" -30; i=$((i+1)); done
sfx sel 41.00 0.06 "$LOCK" -24
sfx selc 41.02 1.0 "$(tone 1319)" -31
# S11 MAT travels; S12 it joins the sentence, small confirmation
sfx wh5 44.62 0.5 "$WHOOSH" -32 "lowpass=f=2200,highpass=f=300"
sfx join 45.62 0.07 "$LOCK" -24
sfx conf 46.70 0.9 "$(tone 1047)" -32
# S13 the updated context travels into the model
sfx sweep2 50.95 0.7 "(random(0)*2-1)*sin(PI*t/0.7)" -38 "highpass=f=2500,lowpass=f=7000"
sfx wh6 51.75 0.45 "$WHOOSH" -33 "lowpass=f=2000,highpass=f=300"
sfx m4 52.20 0.6 "$PULSE" -28
# S14 three loops: pulse, pick, join
for T in 52.983 54.233 55.283; do
  sfx lp$T $T 0.6 "$PULSE" -30
  sfx lc$T $(awk "BEGIN{print $T+0.45}") 0.05 "$TICK" -30
  sfx lj$T $(awk "BEGIN{print $T+0.98}") 0.07 "$LOCK" -26
done
# S15 the response grows piece by piece, then resolves
for k in 0 1 2 3 4 5; do sfx r$k $(awk "BEGIN{print 58.933+$k*0.24}") 0.05 "$TICK" -34; done
sfx res 60.20 2.2 "(0.35*sin(2*PI*523*t)+0.3*sin(2*PI*659*t)+0.25*sin(2*PI*784*t))*exp(-1.6*t)*min(1\,t/0.03)" -30
# S16 brand signature
sfx sig 63.10 1.4 "0.5*sin(2*PI*1568*t)*exp(-3.5*t)+0.45*sin(2*PI*2093*(t-0.09))*exp(-3.5*(t-0.09))*gte(t\,0.09)+0.2*sin(2*PI*3136*t)*exp(-8*t)" -27

N=$(ls build/audio/sfx/*.wav | wc -l)
ffmpeg -v error -y $(for f in build/audio/sfx/*.wav; do printf -- "-i %s " "$f"; done) \
  -filter_complex "amix=inputs=$N:normalize=0,atrim=0:$MAIN_END" -ar 48000 -ac 1 build/audio/sfx_bed.wav
echo "sfx events: $N"

# music automation: brief dip at the freeze (shot 02) and under "not necessarily the highest-scoring one"
DIP="if(between(t\,5.4\,6.6)\,0.55\,1)*if(between(t\,41.4\,43.9)\,0.6\,1)"
for p in instagram:ElevenLabs_Insta.mp3:5.966667 youtube:ElevenLabs_YT.mp3:6.266667; do
  IFS=: read NAME CTA ENDLEN <<< "$p"
  T=$(awk "BEGIN{printf \"%.6f\", $MAIN_END+$ENDLEN}")
  FO=$(awk "BEGIN{print $T-2.0}")
  ffmpeg -v error -y -i "$VO" -i "$TPL/$CTA" -i "$MUSIC" -i build/audio/sfx_bed.wav -filter_complex "
    [0:a]aresample=48000,pan=stereo|c0=c0|c1=c0[vm];
    [1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,atrim=0:$ENDLEN,adelay=$(awk "BEGIN{print int($MAIN_END*1000)}"):all=1[vc];
    [vm][vc]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=$T,atrim=0:$T[voice];
    [voice]asplit=2[v1][key];
    [2:a]aresample=48000,atrim=0:$T,asetpts=PTS-STARTPTS,volume=${MUSIC_DB}dB,volume='$DIP':eval=frame,afade=t=in:d=0.8,afade=t=out:st=$FO:d=2.0[mus];
    [mus][key]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=450:makeup=1[duck];
    [3:a]aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=$T[fx];
    [v1][duck][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur=$T,atrim=0:$T[out]" \
    -map "[out]" -ar 48000 -ac 2 -c:a pcm_s16le build/audio/mix_$NAME.wav
  echo "$NAME: $(ffprobe -v error -show_entries format=duration -of csv=p=0 build/audio/mix_$NAME.wav) s"
done
