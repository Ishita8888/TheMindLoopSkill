#!/bin/bash
# UNDER THE HOOD Ep 02 sound cues (shared synths and mix: house_audio.sh).
set -e; cd "$(dirname "$0")/../.."
MAIN_END=68.7
VO=assets/audio/voiceover/vo_main.mp3
DIP="if(between(t\,57.6\,60.2)\,1.35\,1)"   # the finished picture gets a little more music
source build/audio/house_audio.sh
add() { awk "BEGIN{print $1+$2}"; }
LOWP="lowpass=f=1800,highpass=f=250"
# S01 gallery: six pictures appear, regroup, recede
i=0; for t in 0.15 0.5 0.85 1.2 1.75 2.2; do sfx g$i $t 0.12 "$POP" -31; i=$((i+1)); done
sfx wh1 3.15 0.55 "$WHOOSH" -30 "$LOWP"; sfx wh1b 4.75 0.55 "$WHOOSH" -33 "$LOWP"
# S02 typing, Generate, the interface gives way
sfx win 5.3 0.12 "$POP" -32
for k in 0 1 2 3 4 5 6 7 8 9 10 11; do sfx ty$k $(awk "BEGIN{print 7.14+$k*0.098+($k%3)*0.012}") 0.05 "$TYPE" -34 "highpass=f=1500"; done
sfx tap 8.57 0.06 "$LOCK" -24; sfx wh2 9.5 0.55 "$WHOOSH" -29 "$LOWP"
# S03 one chime per visual hint
sfx pan 10.05 0.12 "$POP" -32
sfx h0 14.05 0.9 "$(tone 784)" -31; sfx h1 14.84 0.9 "$(tone 880)" -31; sfx h2 16.24 0.9 "$(tone 988)" -31; sfx h3 18.55 0.9 "$(tone 1047)" -31; sfx h4 20.36 0.9 "$(tone 1175)" -31
# S04 the sentence separates
sfx wh4 22.6 0.55 "$WHOOSH" -30 "$LOWP"
# S05 numbers fill in, links lock
for r in 0 1 2 3; do for c in 0 2 4; do sfx n$r$c $(awk "BEGIN{print 24.2+$r*0.14+$c*0.08}") 0.05 "$TICK" -34; done; done
for k in 0 1 2 3 4 5 6; do sfx l$k $(awk "BEGIN{print 27.2+$k*0.1}") 0.05 "$LOCK" -33; done
# S06 patterns wake up, come into focus
for t in 31.33 31.63 31.83 32.13 32.23 32.53; do sfx p$t $t 0.12 "$POP" -33; done
sfx r0 33.55 0.9 "$(tone 784)" -31; sfx r2 35.05 0.9 "$(tone 988)" -31; sfx r1 36.0 0.9 "$(tone 1175)" -32; sfx lk 36.24 0.06 "$LOCK" -26
sfx wh6 36.65 0.55 "$WHOOSH" -30 "$LOWP"
# S07-S10 the hiss of pure noise, thinning out with every pass
sfx hiss 37.75 20.3 "(random(0)*2-1)*min(1\,t/1.3)*if(lt(t\,7)\,1\,max(0\,1-(t-7)/13.2))" -43 "highpass=f=700,lowpass=f=6500"
i=0; for t in 44.85 45.3 45.85 46.65 47.2 47.8 48.7 49.5 50.0 50.75 51.65 52.2 52.85 53.4 54.15 54.7 55.15 56.05 56.55 57.0 57.6; do sfx s$i $t 0.05 "$TICK" -31; sfx q$i $t 0.5 "$PULSE" -34; i=$((i+1)); done
sfx res 57.95 2.4 "(0.35*sin(2*PI*523*t)+0.3*sin(2*PI*659*t)+0.25*sin(2*PI*784*t))*exp(-1.5*t)*min(1\,t/0.05)" -27
# S11 search results come and go; the process as one diagram
sfx wh7 60.35 0.55 "$WHOOSH" -31 "$LOWP"
for k in 0 1 2 3 4 5 6 7; do sfx t$k $(awk "BEGIN{print 60.9+$k*0.07}") 0.05 "$TICK" -34; done
sfx wh8 63.4 0.55 "$WHOOSH" -31 "$LOWP"
for k in 0 1 2 3; do sfx f$k $(awk "BEGIN{print 64.85+$k*0.22}") 0.12 "$POP" -31; done
for k in 0 1 2 3; do sfx v$k $(awk "BEGIN{print 66.27+$k*0.2}") 0.05 "$TICK" -31; done; sfx v4 67.07 1.2 "$(tone 1047)" -29
sfx_bed
mix_platforms
