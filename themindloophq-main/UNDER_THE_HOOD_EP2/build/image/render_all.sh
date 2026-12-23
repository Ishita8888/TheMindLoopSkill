#!/bin/bash
# Renders and grades every picture of the episode into assets/img (about 12 minutes on 8 threads).
cd "$(dirname "$0")"; A=../../assets/img; mkdir -p $A out
p() { node pt.cjs $1 $2 $3 6 && DN=${6:-.004} OW=$2 node post.cjs $1 $2 $A/$4 $5 ${7:-1}; }
p main 1200 150 bookstore.png 0.75 .003 1.12
for v in f_shelf f_books f_glow f_front; do p $v 500 90 $v.png 0 .004 1.1; done
for v in f_wet f_refl; do p $v 500 90 $v.png 0 .004 1.6; done
p f_drops 500 160 f_drops.png 0
for g in g_robot g_city g_island g_fruit g_moon g_balloon; do p $g 740 60 $g.png 0; done
for v in t_a t_b t_c; do p $v 444 50 $v.png 0.4; done
