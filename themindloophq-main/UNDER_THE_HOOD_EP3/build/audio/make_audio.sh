#!/bin/bash
# UNDER THE HOOD Ep 03 sound cues for the illustrated version (shared synths and mix: house_audio.sh).
# All times are on the finished video's clock.
set -e; cd "$(dirname "$0")/../.."
MAIN_END=88.266667
VO=assets/audio/voiceover/vo_main.mp3
source build/audio/house_audio.sh
LOWP="lowpass=f=1800,highpass=f=250"
THUD="sin(2*PI*(70+70*exp(-30*t))*t)*exp(-14*t)"      # a bag lands
HUM="(0.5*sin(2*PI*96*t)+0.3*sin(2*PI*193*t)+0.25*(random(0)*2-1))*min(1\,t/0.25)"  # motors and rollers
hum() { sfx $1 $2 $3 "$HUM*min(1\,($3-t)/0.3)" $4 "lowpass=f=700"; }
whoosh() { sfx $1 $2 0.55 "$WHOOSH" $3 "$LOWP"; }
thud() { sfx $1 $2 0.4 "$THUD" $3; }
lock() { sfx $1 $2 0.06 "$LOCK" $3; }
pop() { sfx $1 $2 0.12 "$POP" $3; }
bell() { sfx $1 $2 0.9 "$(tone $3)" $4; }
step() { awk "BEGIN{print $1+$2*$3}"; }
# belts running
hum h1 0 13.4 -41; hum h3 16.8 1.6 -42; hum h5 30.2 7.1 -41; hum h7 40.2 15.8 -41; hum h9 57.4 6.1 -40; hum h12 79.9 1.3 -40; hum h13 83.2 5.0 -42
# S02 the sign turns into a question mark
sfx q2 9.7 0.5 "$PULSE" -29
# S03 the tag prints, swings over, is looped on
for k in 0 1 2 3 4; do sfx pr$k $(step 14.97 $k 0.095) 0.05 "$TYPE" -35 "highpass=f=1500"; done
whoosh w3 15.75 -31; lock at3 16.73 -25
# S04 the code is read, the number locks, the record opens, the digits come apart
for k in 0 1 2 3 4 5 6 7 8 9 10; do sfx d$k $(step 19.15 $k 0.085) 0.05 "$TICK" -33; done
lock n4 21.67 -25; whoosh w4 22.25 -31; for k in 0 1; do pop r$k $(step 23.0 $k 0.35) -31; done; pop r2 24.16 -31; bell sy 24.5 988 -31
whoosh w4b 25.3 -32; for k in 0 1 2; do lock ga$k $(step 25.87 $k 0.12) -31; done; bell ca 26.6 988 -31
for k in 0 1 2 3 4 5; do lock gb$k $(step 28.03 $k 0.09) -32; done; bell cb 29.05 1175 -30
# S05 through the curtain, the scanner reads the tag, the destination comes up
whoosh w5 30.35 -34; sfx p5 34.12 0.5 "$PULSE" -30; bell s5 34.25 1175 -28; bell l5 35.35 1319 -30
# S06 the unknown way
pop q6 37.8 -30; sfx p6 38.9 0.5 "$PULSE" -29
# S07 the picture opens to the whole network, the sorting machines switch on
whoosh w7 40.7 -31; whoosh w7b 41.6 -34; for k in 0 1 2 3 4 5; do lock m7$k $(step 44.0 $k 0.16) -31; done
# S08 the tray tilts and the bag slides; two pushers; then sensor, signal, pusher
lock t8 47.3 -26; whoosh w8 47.4 -28; thud d8 48.05 -26
whoosh q1 50.0 -28; thud q2 50.1 -24; whoosh q3 51.35 -29; thud q4 51.45 -25
bell ey 53.56 1319 -27; lock ty 55.0 -26; whoosh wy 55.03 -28; thud dy 55.12 -24
# S09 off one aircraft, read in the transfer hall, into the next
thud c9 57.9 -29; bell s9 59.65 1175 -28; thud f9 62.75 -28
# S10 the lift, the slot, the clock, and back out
hum e10 64.83 1.2 -34; whoosh i10 66.2 -33; thud j10 66.95 -27; for k in 0 1 2 3 4 5 6 7 8 9 10 11 12 13; do sfx ck$k $(step 67.25 $k 0.15) 0.05 "$TICK" -34; done; hum o10 70.05 0.8 -34; thud p10 70.8 -30
# S11 the pass is read; passenger and suitcase are tied together
bell g11 71.88 1175 -29; lock v11 72.65 -26; bell v11b 72.7 1319 -30
# S12 matches, boardings, the missing passenger; the bag is found, lifted off and set down
for k in 0 1 2 3; do lock m$k $(step 74.75 $k 0.18) -32; done
bell b0 76.76 784 -32; bell b1 77.11 880 -32; bell b2 77.46 988 -32; sfx x12 79.2 0.5 "$PULSE" -25
lock k12 81.12 -24; whoosh w12 81.72 -31; thud d12 82.7 -24
# S13 arrives at the gate
sfx f13 87.75 0.5 "0.5*sin(2*PI*784*t)*exp(-5*t)+0.4*sin(2*PI*1175*t)*exp(-6*t)" -29
sfx_bed
mix_platforms
