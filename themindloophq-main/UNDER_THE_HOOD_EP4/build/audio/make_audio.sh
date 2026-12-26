#!/bin/bash
# UNDER THE HOOD Ep 04 sound cues (shared synths and mix: house_audio.sh). Times are seconds in the finished main part.
set -e; cd "$(dirname "$0")/../.."
MAIN_END=99.266667
VO=assets/audio/voiceover/vo_main.mp3
source build/audio/house_audio.sh
# cues are independent files: build six at a time
eval "$(declare -f sfx | sed "1s/sfx/sfx1/")"; nq=0; sfx() { sfx1 "$@" & nq=$((nq+1)); if ((nq%6==0)); then wait; fi; }
LOWP="lowpass=f=1800,highpass=f=250"
THUD="sin(2*PI*(70+70*exp(-30*t))*t)*exp(-14*t)"
RIP="(random(0)*2-1)*(0.55+0.45*sin(2*PI*31*t))*pow(sin(PI*t/0.42)\,1.2)"
j=0; at() { awk "BEGIN{print $1}"; }
# ticks <first> <step> <count> <synth> <gain>: a run of identical small steps
ticks() { local i; for ((i=0;i<$3;i++)); do j=$((j+1)); sfx k$j $(at "$1+$i*$2") 0.05 "$4" $5; done; }
# S01 the corner tears, the sticker lands, the phone scans
sfx rip 3.08 0.42 "$RIP" -27 "highpass=f=900,lowpass=f=6500"; sfx stk 4.28 0.4 "$THUD" -23
sfx ph 4.85 0.55 "$WHOOSH" -30 "$LOWP"; sfx lk 6.0 0.06 "$LOCK" -25; sfx sc 6.05 0.8 "0.5*sin(2*PI*(500+500*t)*t)*sin(PI*t/0.8)" -36; sfx ok 6.92 0.9 "$(tone 1175)" -26; sfx pu 8.6 0.55 "$WHOOSH" -31 "$LOWP"
# S02 the pattern turns over, the extra layer lifts, the gaps fill
sfx fl 11.4 0.55 "$WHOOSH" -31 "$LOWP"; sfx ex 12.6 0.9 "$(tone 784)" -29; ticks 14.1 0.09 9 "$TICK" -35; sfx rf 15.0 0.9 "$(tone 988)" -30
# S03 typing, bits, groups, one group enlarged, tiles line up
ticks 17.2 0.07 22 "$TYPE" -37; ticks 19.75 0.066 13 "$TICK" -35; sfx gr 20.98 0.06 "$LOCK" -29; sfx g1 21.5 0.06 "$LOCK" -25; sfx g2 21.75 0.12 "$POP" -30; sfx g3 22.35 0.12 "$POP" -31; sfx ln 23.85 0.55 "$WHOOSH" -31 "$LOWP"
# S04 the calculation: nine codewords go in, sixteen come out
sfx bx 25.6 0.12 "$POP" -30; sfx bp 26.1 0.5 "$PULSE" -30; sfx nm 27.75 0.12 "$POP" -31
ticks 30.15 0.25 9 "$LOCK" -31; ticks 32.32 0.07 8 "$TICK" -33; sfx ec 32.95 0.9 "$(tone 988)" -28
# S05 the copy is struck out, links draw, errors flagged, six repairs
sfx cp 34.2 0.55 "$WHOOSH" -32 "$LOWP"; sfx st 35.25 0.3 "$THUD" -26; sfx wb 37.1 0.55 "$WHOOSH" -32 "$LOWP"; sfx er 39.5 0.5 "$PULSE" -25; ticks 40.3 0.08 6 "$LOCK" -30
for n in 0 1 2 3 4 5; do sfx fx$n $(at "41.95+$n*0.27") 0.5 "$(tone $((784+n*78)))" -31; done
# S06 read, flag, correct, result
ticks 45.3 0.1 12 "$TICK" -36; ticks 49.55 0.11 5 "$LOCK" -30; for n in 0 1 2 3 4; do sfx fy$n $(at "51.45+$n*0.2") 0.5 "$(tone $((784+n*98)))" -31; done; sfx ok2 52.78 0.9 "$(tone 1175)" -26
# S07 into blocks, interleaved, the patch lands, traced to four blocks, recovered
sfx b1 56.7 0.55 "$WHOOSH" -30 "$LOWP"; sfx b2 57.2 0.55 "$WHOOSH" -32 "$LOWP"; ticks 61.17 0.1 8 "$LOCK" -31; ticks 62.0 0.055 14 "$TICK" -35; sfx pt 63.75 0.4 "$THUD" -23; sfx pl 64.25 0.06 "$LOCK" -26
sfx sh 65.65 0.55 "$WHOOSH" -31 "$LOWP"; ticks 66.9 0.1 10 "$TICK" -31; sfx rc 70.55 0.9 "$(tone 1175)" -28
# S08 levels
for n in 0 1 2 3; do sfx lv$n $(at "72.12+$n*0.3") 0.12 "$POP" -31; sfx lw$n $(at "75.52+$n*0.35") 0.6 "$(tone $((659+n*110)))" -30; done
# S09 the protection grows
for n in 0 1 2; do sfx tr$n $(at "$(at "81.6+$n*0.9")") 0.06 "$LOCK" -27; done; ticks 81.75 0.045 7 "$TICK" -36; ticks 82.65 0.045 7 "$TICK" -36; ticks 83.55 0.045 6 "$TICK" -36
# S10 burn, locating patterns, both fail
sfx bu 85.45 1.3 "(random(0)*2-1)*sin(PI*t/1.3)" -38 "lowpass=f=900"; ticks 87.38 0.15 3 "$LOCK" -28; for n in 0 1 2; do sfx fp$n $(at "88.96+$n*0.14") 0.3 "$THUD" -26; done; sfx f1 90.05 0.5 "$PULSE" -24; sfx f2 90.3 0.5 "$PULSE" -26
# S11 the layers open and fold back
sfx op 95.6 0.55 "$WHOOSH" -30 "$LOWP"; sfx oq 96.2 0.9 "$(tone 784)" -31; sfx cl 97.85 0.55 "$WHOOSH" -31 "$LOWP"; sfx fi 98.45 0.8 "0.5*sin(2*PI*784*t)*exp(-5*t)+0.4*sin(2*PI*1175*t)*exp(-6*t)" -29
wait
sfx_bed
mix_platforms
