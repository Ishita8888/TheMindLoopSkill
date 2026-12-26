#!/bin/bash
# The Mind Loop house sound (brand/house_style.md §10). Sourced by an episode's build/audio/make_audio.sh, which sets
# MAIN_END (main length, s), VO (voiceover file), optional DIP (music volume automation, an ffmpeg expression in t),
# lists its sfx events and then calls sfx_bed and mix_platforms. Run from the episode folder.
# Music: brand/music Mixkit Fallen Asper (MUSIC=...ForestWalk... only if asked), -20 dB, ducked under the voice.
# CTA voice per platform starts at MAIN_END; each mix is MAIN_END + that platform's end clip, normalised to -14 LUFS.
MUSIC_DB=${MUSIC_DB:--20}
MUSIC=${MUSIC:-../brand/music/Mixkit_FallenAsper_565_Mininni.mp3}
TPL=../_episode_template/assets/audio/voiceover
LS=../_episode_template/assets/video/LastScene
DIP=${DIP:-1}
rm -rf build/audio/sfx; mkdir -p build/audio/sfx

# sfx name time(s) dur expr gain_db [extra filters]   (restrained, procedural, only on visible actions)
sfx() {
  local extra=${6:+,$6}
  ffmpeg -v error -y -f lavfi -i "aevalsrc=$4:s=48000:d=$3" -af "volume=$5dB$extra,adelay=$(awk "BEGIN{print int($2*1000)}"):all=1,apad=whole_dur=$MAIN_END" -ac 1 build/audio/sfx/$1.wav
}
# Sound palette (use these, at -24 to -38 dB):
WHOOSH="(random(0)*2-1)*pow(sin(PI*t/0.55)\,2)"         # transitions, things travelling   + lowpass/highpass
POP="sin(2*PI*(520+380*exp(-40*t))*t)*exp(-30*t)"        # an element appears
TICK="sin(2*PI*2600*t)*exp(-140*t)"                       # small steps, cuts, typing beats
LOCK="(0.7*sin(2*PI*1500*t)+0.3*sin(2*PI*3000*t))*exp(-60*t)"  # something locks / is selected
tone() { echo "0.6*sin(2*PI*$1*t)*exp(-7*t)+0.25*sin(2*PI*$1*2*t)*exp(-11*t)"; }  # soft chime at $1 Hz
PULSE="sin(2*PI*(90+60*exp(-25*t))*t)*exp(-9*t)"         # low pulse: a system "thinks"
TYPE="(random(0)*2-1)*exp(-90*t)"                         # key tap  (+ highpass=f=1500)

sfx_bed() {
  N=$(ls build/audio/sfx/*.wav | wc -l)
  ffmpeg -v error -y $(for f in build/audio/sfx/*.wav; do printf -- "-i %s " "$f"; done) \
    -filter_complex "amix=inputs=$N:normalize=0,atrim=0:$MAIN_END" -ar 48000 -ac 1 build/audio/sfx_bed.wav
  echo "sfx events: $N"
}

mix_platforms() {
  for p in instagram:ElevenLabs_Insta.mp3:TheMindLoop_Instagram.mp4 youtube:ElevenLabs_YT.mp3:TheMindLoop_YouTube.mp4; do
    IFS=: read NAME CTA CLIP <<< "$p"
    ENDLEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$LS/$CLIP")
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
}
