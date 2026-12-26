#!/bin/bash
# BUSINESSES UNCOVERED Ep 01 sound cues (shared synths and mix: house_audio.sh). Times are on the finished video's clock.
set -e; cd "$(dirname "$0")/../.."
MAIN_END=104.7
VO=assets/audio/voiceover/vo_main.mp3
source build/audio/house_audio.sh
LOWP="lowpass=f=1800,highpass=f=250"
THUD="sin(2*PI*(70+70*exp(-30*t))*t)*exp(-14*t)"
JET="(random(0)*2-1)*min(1\,t/0.7)*min(1\,(1.9-t)/0.9)"
seq_() { awk "BEGIN{print $1+$2*$3}"; }
PAPER="(random(0)*2-1)*pow(sin(PI*t/0.3)\,2)*(0.6+0.4*sin(2*PI*38*t))"; PF="highpass=f=1400,lowpass=f=6500"
RIP="(random(0)*2-1)*min(1\,t/0.03)*(0.55+0.45*sin(2*PI*62*t))*exp(-5*t)"; PRT="(random(0)*2-1)*(0.5+0.5*sin(2*PI*24*t))*min(1\,t/0.1)*min(1\,(3.05-t)/0.3)"
slide() { sfx "$1" "$2" 0.3 "$PAPER" "${3:--34}" "$PF"; }
stampit() { sfx "$1" "$2" 0.4 "$THUD" "${3:--23}"; sfx "$1b" "$2" 0.05 "$TICK" -36; }
# S01 the pass moves down, the passenger, the board, the agent, the stamp
sfx w1 2.62 0.55 "$WHOOSH" -32 "$LOWP"; slide h1 3.3; slide b1 3.42; sfx f1 4.12 0.05 "$TICK" -31; slide a1 4.8; slide k1 5.66 -37; stampit s1 6.98
# S02 the printer: a fast run to 200, the line, ten more; the stamp
sfx p2 10.5 3.05 "$PRT" -35 "$PF"; sfx l2 13.65 0.3 "$PAPER" -31 "$PF"; for k in $(seq 0 9); do slide x2_$k $(seq_ 14.18 $k 0.29) -31; done; stampit o2 17.86 -22
# S03 the aircraft slides in
sfx w3 19.2 0.55 "$WHOOSH" -31 "$LOWP"
# S04 three tickets; one torn, two stamped
for k in 0 1 2; do slide p4_$k $(seq_ 20.95 $k 0.45); done; sfx r4 24.66 0.4 "$RIP" -29 "$PF"; stampit c4a 24.98 -25; stampit c4b 26.0 -25; stampit c4c 27.2 -25
# S05 the tag swings in, take-off, the seat torn away
slide t5 30.85; sfx j5 32.75 1.9 "$JET" -31 "lowpass=f=900"; sfx r5 34.85 0.45 "$RIP" -28 "$PF"
# S06 leafing through the lists, laid out, circled; three cards; the slip
slide i6 36.5; for k in 0 1 2 3 4; do slide l6_$k $(seq_ 37.52 $k 0.33) -32; done; for k in 0 1 2 3 4 5; do slide g6_$k $(seq_ 39.75 $k 0.07) -38; sfx c6_$k $(seq_ 40.78 $k 0.2) 0.05 "$TICK" -36; done
sfx b6a 43.9 0.3 "$PAPER" -33 "$PF"; slide b6b 44.6; slide b6c 45.75; sfx p6 46.1 0.5 "${PRT//3.05/0.5}" -33 "$PF"; sfx e6 46.85 0.9 "$(tone 1175)" -29
# S07 the pad
for k in 0 1 2 3; do slide n7_$k $(seq_ 48.03 $k 0.3) -31; done
# S08 two plans; empty seats; extra tickets
slide a8 49.9; slide b8 50.15; for k in $(seq 0 11); do sfx f8_$k $(seq_ 51.42 $k 0.07) 0.05 "$TICK" -37; sfx x8_$k $(seq_ 54.7 $k 0.13) 0.3 "$PAPER" -36 "$PF"; done
# S09 the forecast; ten more tickets; full
slide a9 58.0; for k in $(seq 0 9); do sfx t9_$k $(seq_ 61.35 $k 0.21) 0.05 "$TICK" -32; done; sfx k9 63.5 0.9 "$(tone 1175)" -29
# S10 the count runs on; the forecast tears
for k in $(seq 0 7); do slide q10_$k $(seq_ 67.98 $k 0.215) -32; done; sfx r10 69.95 0.45 "$RIP" -26 "$PF"
# S11 the plan fills; five cards; five stamps
slide p11 70.98; slide c11 73.6; for k in $(seq 0 19); do sfx f11_$k $(seq_ 74.2 $k 0.115) 0.05 "$TICK" -38; done; for k in 0 1 2 3 4; do slide v11_$k $(seq_ 76.95 $k 0.17) -33; stampit s11_$k $(seq_ 79.85 $k 0.13) -29; done
# S12 people gather; the offers; she leaves; the stamp
slide g12 81.2; slide o12 83.6; sfx h12 86.0 0.12 "$POP" -32; slide c12 87.4; slide v12 88.45; slide l12 90.5; slide p12 92.9; stampit d12 94.52
# S13 the pass, the circle, the sheet of 210, the lock
sfx w13 97.25 0.55 "$WHOOSH" -33 "$LOWP"; sfx i13 100.78 0.3 "$PAPER" -35 "$PF"; sfx m13 101.5 0.55 "$WHOOSH" -31 "$LOWP"; sfx k13 102.45 0.06 "$LOCK" -27
sfx_bed
mix_platforms
