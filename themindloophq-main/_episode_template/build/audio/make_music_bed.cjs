// Builds the 60.80 s shared music bed from Mixkit "Fallen (Asper)" (trim, crossfade, gain, fade only; no remix).
// Source tempo fitted at 112.00 bpm (beat 0.5357 s, grid 3.448 + k*0.5357 s). Original file is never modified.
const {execFileSync}=require("child_process");
const SRC="assets/audio/music/candidates/Mixkit_FallenAsper_565_Mininni.mp3";
const OUT="build/audio/music_bed_60s.wav";
const TOTAL=60.80, BEAT=60/112, BAR=4*BEAT, GRID0=3.448;
const DELTA=105*BAR;                           // source B time = out time + DELTA (grid-aligned)
const XS=GRID0+83*BEAT;                        // crossfade start (out time, on a beat) ~47.91
const XE=XS+BAR;                               // crossfade end ~50.05
const BSTART=XS+DELTA, BEND=TOTAL+DELTA+0.2;
// gain arc in dB at output times (linear interpolation in dB)
const arc=[[0,-2],[5.5,-6],[12.0,0],[14,-5],[29.5,-5],[33,-1],[37,-1],[40,-3],[44,-3],[49.4,0],[54.6,0],[58.3,-3],[60.8,-3]];
let g="";for(let i=arc.length-1;i>0;i--){const [t0,d0]=arc[i-1],[t1,d1]=arc[i];const lerp=`(${d0}+(${d1}-${d0})*(t-${t0})/(${t1}-${t0}))`;g=g?`if(lt(t,${t1}),${lerp},${g})`:`if(lt(t,${t1}),${lerp},${d1})`}
const vol=`pow(10,(${g})/20)`;
const fc=[
 `[0:a]atrim=0:${(XE+0.05).toFixed(4)},asetpts=PTS-STARTPTS[a]`,
 `[0:a]atrim=${BSTART.toFixed(4)}:${BEND.toFixed(4)},asetpts=PTS-STARTPTS[b]`,
 `[a][b]acrossfade=d=${BAR.toFixed(4)}:c1=qsin:c2=qsin[x]`,
 `[x]aresample=48000,atrim=0:${TOTAL},asetpts=PTS-STARTPTS,volume='${vol}':eval=frame,afade=t=out:st=${(TOTAL-2.5).toFixed(2)}:d=2.5:curve=qsin[o]`
].join(";");
execFileSync("ffmpeg",["-y","-v","error","-i",SRC,"-filter_complex",fc,"-map","[o]","-ac","2","-ar","48000","-c:a","pcm_s24le",OUT],{stdio:"inherit"});
console.log({DELTA,XS,XE,BSTART,BEND,sourceAregion:[0,XE],sourceBregion:[BSTART,BEND]});
