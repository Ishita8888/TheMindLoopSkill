// EP3 voiceover chunks -> build/chunks.json + build/asr/c_NN.wav (then force_align.ps1, forced_to_words.cjs)
const fs=require('fs'),path=require('path'),{execFileSync:x}=require('child_process');
const C=[[0,"At an airport,",1.1],[1.17,"thousands of suitcases move towards dozens of different flights.",4.95],[5.31,"But no one is manually directing each bag to its aircraft.",9.0],
[9.4,"So what actually decides where every suitcase goes?",13.0],[13.63,"It all starts at the check-in counter,",15.4],[15.49,"where a baggage tag is attached to your suitcase.",18.2],
[18.54,"That tiny barcode contains a unique identification number,",22.35],[22.45,"which is linked to your flight details in the airline’s system.",25.3],
[25.78,"As your bag enters the airport’s hidden baggage network,",29.0],[29.09,"scanners read this code and identify its destination.",32.6],[32.99,"But how does it actually get there?",35.2],
[35.74,"Your suitcase travels through a massive network of conveyor belts and automated sorting machines.",41.3],[41.63,"Some use moving trays that tilt,",43.85],[43.93,"while others use mechanical pushers to divert bags onto different routes.",48.3],
[48.72,"If you’re catching a connecting flight,",50.55],[50.63,"your suitcase is transferred to another baggage system and directed towards your next aircraft.",55.8],
[56.21,"And if you’ve checked in particularly early,",58.65],[58.74,"your bag might even wait in an automated storage facility until it’s time for departure.",63.6],[64.07,"But there’s one final check.",66.0],
[66.33,"Airlines also match checked bags with passengers boarding the aircraft.",70.8],[71.0,"So, if you don’t board,",72.55],[72.61,"your suitcase can be identified and removed.",75.5],
[75.85,"All this happens behind the scenes, while you’re simply making your way to the boarding gate.",80.77]];
const sp=(t)=>t.toLowerCase().replace(/-/g,' ').replace(/’/g,"'").replace(/[“”.,:?]/g,'');
// two later recordings are spliced in (build/audio/splice_vo.sh), so everything after them moves
const sh=(t)=>+(t<25.5?t:t<48.45?t+4.55:t+7.48).toFixed(3);C.forEach((c)=>{c[0]=sh(c[0]);c[2]=sh(c[2]);});
C.splice(8,0,[25.56,"Three digits name the airline.",27.60],[27.86,"The last six, your bag.",29.72]);
C.splice(16,0,[52.90,"Sensors tell them exactly when to move.",55.55]);
fs.writeFileSync(path.join(__dirname,'chunks.json'),JSON.stringify({chunks:C.map(([start,text])=>({start,text,spoken:sp(text)})),join:{"check-in":2}},null,1));
const d=path.join(__dirname,'asr');fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d);
C.forEach(([a,,b],i)=>{const s=Math.max(0,a-.05);x('ffmpeg',['-v','error','-y','-i',path.join(__dirname,'../assets/audio/voiceover/vo_main.mp3'),'-ss',String(s),'-to',String(b),'-ar','16000','-ac','1',path.join(d,'c_'+String(i).padStart(2,'0')+'.wav')]);});
