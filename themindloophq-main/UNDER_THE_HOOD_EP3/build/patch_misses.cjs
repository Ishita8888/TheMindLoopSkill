// The forced grammar rejects chunks 4 and 7, so their word times come from the same recognizer in dictation mode
// (measured inside each chunk; the short run-together words "at the" / "which is" are split within their measured span).
const fs=require('fs'),f=__dirname+'/forced_words.txt';
const P={4:'it 0.03 0.16,all 0.18 0.46,starts 0.46 0.88,at 0.88 0.96,the 0.96 1.05,check 1.05 1.23,in 1.23 1.34,counter 1.34 1.62',
7:'which 0.05 0.14,is 0.14 0.19,linked 0.19 0.35,to 0.35 0.44,your 0.44 0.60,flight 0.60 0.90,details 0.90 1.44,in 1.44 1.58,the 1.58 1.69,airlines 1.69 2.11,system 2.11 2.62'};
const L=fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').trim().split(/\r?\n/);
fs.writeFileSync(f,L.flatMap(l=>{const m=l.match(/^(\d+)\|MISS/);return m?P[m[1]].split(',').map(w=>m[1]+'|'+w.split(' ').join('|')+'|1.00'):[l]}).join('\n'));
