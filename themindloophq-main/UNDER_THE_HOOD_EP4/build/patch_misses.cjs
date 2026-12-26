// Chunks the forced grammar rejects. 2, 15, 19: same recognizer, other cut points ("queue are" for "Q R"). 6 and 9:
// dictation-mode word edges checked against the 25 ms energy envelope. Times are seconds in the full voiceover.
const fs=require('fs'),f=__dirname+'/forced_words.txt',st=JSON.parse(fs.readFileSync(__dirname+'/chunks.json','utf8')).chunks.map(c=>Math.max(0,c.start-.05));
const P={2:'partially 3.80 4.29,covered 4.29 4.81',6:"but 15.90 16.00,how 16.00 16.50",9:"but 24.03 24.14,there's 24.14 24.32,more 24.32 24.55,to 24.55 24.78,it 24.78 25.00",
15:'so 44.60 45.00,when 45.04 45.20,your 45.20 45.34,phone 45.34 45.68,scans 45.68 46.11,a 46.11 46.23,damaged 46.23 46.70,Q 46.70 46.93,R 46.93 47.12,code 47.12 47.51',
19:'Q 56.50 56.65,R 56.65 56.82,codes 56.82 57.19,distribute 57.19 57.78,their 57.78 57.95,code 57.95 58.27,words 58.27 58.55,across 58.55 58.96,multiple 58.96 59.52,blocks 59.52 60.07'};
const L=fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').trim().split(/\r?\n/);
fs.writeFileSync(f,L.flatMap(l=>{const m=l.match(/^(\d+)\|MISS/);return m?P[m[1]].split(',').map(w=>{const [n,a,b]=w.split(' ');return [m[1],n,(a-st[m[1]]).toFixed(3),(b-st[m[1]]).toFixed(3),'1.00'].join('|');}):[l];}).join('\n'));
