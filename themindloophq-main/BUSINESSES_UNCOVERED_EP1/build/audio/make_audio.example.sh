#!/bin/bash
# Episode sound: copy to build/audio/make_audio.sh, fill in this episode's values and cues, run from anywhere.
# Shared synths and the mix live in build/audio/house_audio.sh (copied from brand/house_kit); don't edit that per episode.
set -e; cd "$(dirname "$0")/../.."
MAIN_END=0            # main length in seconds (= voiceover, snapped to a frame), e.g. 64.533333
VO=assets/audio/voiceover/vo_main.mp3
# DIP="if(between(t\,A\,B)\,0.6\,1)"   # optional: dip the music where the voice needs room
source build/audio/house_audio.sh

# One line per visible action, timed to the frame it happens on, for example:
# sfx pop1 0.25 0.12 "$POP" -30
# sfx move1 2.95 0.55 "$WHOOSH" -30 "lowpass=f=1800,highpass=f=250"
# sfx pick 41.00 0.06 "$LOCK" -24

sfx_bed
mix_platforms
