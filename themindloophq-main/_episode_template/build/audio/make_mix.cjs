// Builds SFX (procedural, original), capped-pause VO copies (no tempo change) and the two platform mixes.
// Originals are read-only. Deterministic (seeded PRNG).
const fs=require("fs"),cp=require("child_process"),path=require("path");
const SR=48000,TOTAL=60.80,JOIN=54.60,CAP=0.30,DIR="build/audio";
const dec=(f)=>{const r=cp.spawnSync("ffmpeg",["-v","error","-i",f,"-ac",f.includes("music_bed")?"2":"1","-ar",String(SR),"-f","f32le","-"],{maxBuffer:1<<30});if(r.status)throw new Error(r.stderr+"");const b=r.stdout;return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const db=x=>Math.pow(10,x/20);
let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296*2-1};
// ---------- VO pause capping ----------
function capPauses(x){const w=Math.round(SR*0.01),n=Math.floor(x.length/w),thr=db(-45);const sil=[];for(let i=0;i<n;i++){let s=0;for(let j=0;j<w;j++){const v=x[i*w+j];s+=v*v}sil.push(Math.sqrt(s/w)<thr)}
 const runs=[];for(let i=0;i<n;){if(sil[i]){let j=i;while(j<n&&sil[j])j++;if(i>0&&j<n&&(j-i)*0.01>=0.25)runs.push([i*w,j*w]);i=j}else i++}
 const keep=Math.round(CAP*SR),half=Math.round(keep/2),out=[],cuts=[];let pos=0,removed=0;
 for(const [a,b] of runs){const L=b-a;if(L<=keep)continue;out.push(x.subarray(pos,a+half));pos=b-half;cuts.push([a,b,removed]);removed+=L-keep}
 out.push(x.subarray(pos));const len=out.reduce((s,a)=>s+a.length,0),y=new Float32Array(len);let o=0;for(const a of out){y.set(a,o);o+=a.length}
 const map=t=>{const s=t*SR;let r=0;for(const [a,b,rem] of cuts){const L=b-a;if(s>=b)r=rem+L-keep;else if(s>a){r=rem+(L-keep)*(s-a)/L;break}else break}return (s-r)/SR};
 return {y,map,removed:removed/SR}}
const vm=capPauses(dec("assets/audio/voiceover/ElevenLabs_UnderTheHood_Episode01.mp3"));
const vig=capPauses(dec("assets/audio/voiceover/ElevenLabs_Insta.mp3"));
const vyt=capPauses(dec("assets/audio/voiceover/ElevenLabs_YT.mp3"));
const M=vm.map;
console.log("main VO",(vm.y.length/SR).toFixed(3),"s (removed",vm.removed.toFixed(3),") | IG",(vig.y.length/SR).toFixed(3),"| YT",(vyt.y.length/SR).toFixed(3));
// ---------- anchors (raw VO time -> final) ----------
const A={hookEnd:M(4.497),squares:M(5.099),PA:M(12.777),PN:M(15.856),AM:M(17.848),rupee:M(21.1),CU:M(22.9),TN:M(24.9),however:M(28.142),static:M(31.666),dynamic:M(34.2),prefill:M(38.9),scanning:M(39.919),tap:M(41.594)+0.06,review:M(41.918),PIN:M(45.3),OTP:M(45.9),PW:M(46.5),bal:M(48.2),allthat:M(51.707),packed:M(53.27),end:M(56.686)};
const shots={S01:0,S02:2.7,S03:5.467,S04:A.PA,S05:A.AM,S06:A.however,S07:A.static,S08:A.scanning,S09:M(45.021),S10:A.allthat,S11:JOIN};
console.log("shots",JSON.stringify(Object.fromEntries(Object.entries(shots).map(([k,v])=>[k,+v.toFixed(3)]))));
// ---------- procedural SFX ----------
const T=(n,dur)=>Math.round(dur*SR);
function mk(dur,fn){const n=Math.round(dur*SR),b=new Float32Array(n);for(let i=0;i<n;i++)b[i]=fn(i/SR,i);return b}
const ex=(t,k)=>Math.exp(-t*k), ar=(t,a,d)=>t<a?t/a:Math.max(0,1-(t-a)/(d-a));
function lp(x,fc){const a=1-Math.exp(-2*Math.PI*fc/SR);let y=0;for(let i=0;i<x.length;i++){y+=a*(x[i]-y);x[i]=y}return x}
function hp(x,fc){const a=Math.exp(-2*Math.PI*fc/SR);let px=0,py=0;for(let i=0;i<x.length;i++){const y=a*(py+x[i]-px);px=x[i];py=y;x[i]=y}return x}
const click=(f=2400,len=0.04)=>mk(len,(t)=>(Math.sin(2*Math.PI*f*t)*0.6+rnd()*0.4)*ex(t,160));
const tick=(f=1800)=>mk(0.08,(t)=>(Math.sin(2*Math.PI*f*t)*0.7+rnd()*0.25)*ex(t,90));
const thump=(f0=70,dur=0.9)=>mk(dur,(t)=>Math.sin(2*Math.PI*(f0+60*ex(t,25))*t)*ex(t,4.5)*Math.min(1,t/0.004));
const sweep=(f0,f1,dur,nz=0.25)=>{let ph=0;return mk(dur,(t)=>{const f=f0+(f1-f0)*(t/dur);ph+=2*Math.PI*f/SR;return (Math.sin(ph)*(1-nz)+rnd()*nz*0.6)*Math.sin(Math.PI*t/dur)**1.5})};
const tone=(f,dur,dec=6)=>mk(dur,(t)=>(Math.sin(2*Math.PI*f*t)+0.3*Math.sin(4*Math.PI*f*t))*ex(t,dec)*Math.min(1,t/0.003));
const pluck=(f,dur)=>mk(dur,(t)=>{let s=0;for(let h=1;h<=5;h++)s+=Math.sin(2*Math.PI*f*h*t)/(h*h)*ex(t,3+h*2);return s*Math.min(1,t/0.004)});
const data=(dur)=>{const b=lp(mk(dur,()=>rnd()),3500);for(let i=0;i<b.length;i++){const t=i/SR;b[i]*=((Math.floor(t*40)%3===0)?1:0.15)*Math.sin(Math.PI*t/dur)}return b};
const ev=[];const add=(t,buf,gdb,pan=0,name="")=>ev.push({t,buf,g:db(gdb),pan,name});
add(0.0,lp(mk(2.7,(t)=>(Math.sin(2*Math.PI*55*t)*ex(t%1.3,3)+rnd()*0.05)*Math.min(1,t/0.5)),400),-14,0,"A2 macro pulse");
add(1.6,sweep(600,900,1.1,0.1),-20,0,"S1 scan tone");
add(3.35,click(2600),-14,0,"S2 autofocus click");
add(3.5,sweep(1200,2400,1.9,0.2),-20,0.3,"S3 QR scan sweep");
add(5.5,sweep(900,3200,1.4,0.3),-19,0.3,"S4 capture sweep");
for(let k=0;k<6;k++)add(7.0+k*0.25,tick(1500+k*60),-23,0,"S5 alignment tick "+(k+1));
add(8.8,data(1.8),-22,0,"S6 digital decoding");
add(10.8,thump(60,0.9),-15,0,"S7 data-reveal impact");
add(A.PA+0.10,click(2200),-20,-0.1,"S8 select click pa");
add(A.PN-0.05,click(2000),-20,0.1,"S9 select click pn");
add(A.AM-0.1,pluck(784,0.45),-24,0,"S10 parameter reveal am");
add(A.rupee,thump(80,0.8),-14,0,"S11 rupee impact");
add(A.CU,click(2300),-21,-0.3,"S12 click cu");
add(A.TN,click(2100),-21,0.3,"S13 click tn");
add(A.however-0.05,sweep(700,1400,0.55,0.3),-23,0.4,"S14 muted click + stereo move");
add(A.static+0.05,tone(180,0.4,12),-23,-0.4,"S15 static settle");
add(A.dynamic,tone(1000,0.18,18),-24,0.4,"S16a POS tone 1");
add(A.dynamic+0.22,tone(1500,0.3,12),-24,0.4,"S16b POS tone 2");
add(A.dynamic+1.4,sweep(500,1500,0.7,0.2),-25,0,"S17 comparison swipe");
add(A.prefill,tick(2000),-24,0.3,"S18 prefill tick");
add(37.666667+4.55*(4.833333/5.7),hp(click(1400,0.12),300),-12,0,"S19 payment authorisation tap (locked to thumb contact in Shot 08)");
for(const [k,t] of [["PIN",A.PIN],["OTP",A.OTP],["password",A.PW],["balance",A.bal]])add(t,tick(1300),-26,k==="OTP"||k==="balance"?0.2:-0.2,"S20-23 tick "+k);
add(A.allthat-1.2,lp(mk(1.5,(t)=>Math.sin(2*Math.PI*50*t)*ar(t,0.4,1.5)),120),-22,0,"S24 low pause");
// brand signature: D-A-F# plucks + pad bloom, ends decaying to TOTAL
const sigStart=58.70;
add(sigStart,mk(TOTAL-sigStart,(t)=>(Math.sin(2*Math.PI*146.83*t)+0.5*Math.sin(2*Math.PI*220*t)+0.4*Math.sin(2*Math.PI*277.18*t))*ar(t,0.9,TOTAL-sigStart)*0.35),-26,0,"B1 pad bloom");
[[587.33,0],[880,0.3],[1108.7,0.6]].forEach(([f,o],i)=>add(sigStart+0.4+o,pluck(f,1.5),-25,[-0.2,0,0.2][i],"B1 note "+(i+1)));
// ambience
const amb=mk(JOIN+1,(t)=>0);{let r=lp(Float32Array.from({length:amb.length},()=>rnd()),600);for(let i=0;i<amb.length;i++){const t=i/SR;amb[i]=(r[i]*0.6+Math.sin(2*Math.PI*120*t)*0.01+Math.sin(2*Math.PI*60*t)*0.01)*Math.min(1,t/1)*Math.min(1,Math.max(0,(JOIN+1-t)))}}
// ---------- mix ----------
const N=Math.round(TOTAL*SR);
function mixFor(vo2,name){
 const L=new Float32Array(N),R=new Float32Array(N);
 const put=(buf,t0,g,pan)=>{const s=Math.round(t0*SR),gl=g*Math.cos((pan+1)*Math.PI/4)*Math.SQRT2,gr=g*Math.sin((pan+1)*Math.PI/4)*Math.SQRT2;for(let i=0;i<buf.length&&s+i<N;i++){if(s+i<0)continue;L[s+i]+=buf[i]*gl;R[s+i]+=buf[i]*gr}};
 // VO: normalised so main speech ~ -15 LUFS-ish (gain computed later); build VO track
 const vo=new Float32Array(N);vo.set(vm.y.subarray(0,Math.min(vm.y.length,N)),0);const s2=Math.round(JOIN*SR);for(let i=0;i<vo2.length&&s2+i<N;i++)vo[s2+i]+=vo2[i];
 // VO activity envelope for ducking
 const env=new Float32Array(N);{let e=0;const aA=1-Math.exp(-1/(0.05*SR)),aR=1-Math.exp(-1/(0.5*SR));for(let i=0;i<N;i++){const v=Math.abs(vo[i])>0.02?1:0;e+=((v>e)?aA:aR)*(v-e);env[i]=e}}
 // music
 const mus=dec(DIR+"/music_bed_60s.wav");const musGain=db(-15.3); // bed LUFS -16.7 -> ~ -32, i.e. ~17 dB under VO at -15
 for(let i=0;i<N&&2*i+1<mus.length;i++){const t=i/SR;let d=-4*Math.min(1,env[i]*1.2);
  // extra authorisation duck 37.9-41.2 (ramps 0.8s)
  const a=A.scanning-0.8,b=A.review+0.6;d+=-5*Math.max(0,Math.min(1,(t-a)/0.8,(b+0.8-t)/0.8));
  const g=musGain*db(d);L[i]+=mus[2*i]*g;R[i]+=mus[2*i+1]*g}
 // ambience under everything
 for(let i=0;i<amb.length&&i<N;i++){const g=db(-37);L[i]+=amb[i]*g;R[i]+=amb[i]*g}
 for(const e of ev)put(e.buf,e.t,e.g*0.18,e.pan); // SFX (g relative to VO ~ -15 dBFS peak scale)
 // VO gain: speech to about -15 LUFS (source -20.9 LUFS => +5.9 dB)
 const vg=db(5.9);for(let i=0;i<N;i++){L[i]+=vo[i]*vg;R[i]+=vo[i]*vg}
 const out=new Float32Array(2*N);for(let i=0;i<N;i++){out[2*i]=L[i];out[2*i+1]=R[i]}
 fs.writeFileSync(DIR+"/_mix_"+name+".f32",Buffer.from(out.buffer));
 // normalise to -14 LUFS, limit -1 dBTP, 48k stereo wav + aac
 const raw=DIR+"/_mix_"+name+".f32";
 const m=cp.spawnSync("ffmpeg",["-hide_banner","-nostats","-f","f32le","-ar",String(SR),"-ac","2","-i",raw,"-af","ebur128","-f","null","-"]).stderr.toString().match(/I:\s+(-?[\d.]+) LUFS/g).pop().match(/-?[\d.]+/)[0];
 const gain=-14-parseFloat(m);console.log(name,"pre-norm",m,"LUFS ->gain",gain.toFixed(2),"dB");
 cp.spawnSync("ffmpeg",["-y","-v","error","-f","f32le","-ar",String(SR),"-ac","2","-i",raw,"-af",`volume=${gain}dB,alimiter=limit=0.89:level=disabled,afade=t=out:st=${TOTAL-0.05}:d=0.05`,"-c:a","pcm_s24le",DIR+"/mix_"+name+".wav"],{stdio:"inherit"});
 fs.unlinkSync(raw)}
mixFor(vig.y,"instagram");mixFor(vyt.y,"youtube");
fs.writeFileSync(DIR+"/cue_times.json",JSON.stringify({anchors:A,shots,join:JOIN,total:TOTAL,cues:ev.map(e=>({t:+e.t.toFixed(3),dur:+(e.buf.length/SR).toFixed(3),name:e.name,gDb:+(20*Math.log10(e.g)).toFixed(1),pan:e.pan}))},null,1));
