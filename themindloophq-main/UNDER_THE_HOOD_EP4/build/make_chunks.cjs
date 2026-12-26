// Two lines follow the recording, not the storyboard: "But how?" and "But there's more to it."
// EP4 voiceover chunks -> build/chunks.json + build/asr/c_NN.wav (then force_align.ps1, forced_to_words.cjs)
const fs=require('fs'),path=require('path'),{execFileSync:x}=require('child_process');
const C=[[0,"Here’s something strange:",1.5],[1.85,"a QR code can be damaged,",3.75],[3.87,"partially covered,",4.85],[5.0,"and still reveal the exact same information.",7.9],[8.2,"How is that even possible?",9.8],
[10.25,"The answer is that a QR code carries extra information that helps it recover from damage.",15.6],[15.93,"But how?",16.7],[17.23,"When a QR code is created,",18.9],
[19.03,"its message is converted into small groups of eight bits, called codewords.",23.8],[24.06,"But there’s more to it.",25.2],[25.54,"It uses a mathematical technique called Reed-Solomon error correction",29.8],
[29.91,"to calculate additional codewords from the original data.",33.2],[33.61,"These extra codewords aren’t copies of the message.",36.7],[36.91,"They create mathematical relationships that help a computer detect errors",41.25],
[41.38,"and work out what the missing information should have been.",44.3],[44.63,"So when your phone scans a damaged QR code,",47.7],[47.84,"it uses these relationships to identify corrupted data",51.15],[51.26,"and reconstruct the original message.",53.6],
[54.03,"But there’s another clever detail.",56.2],[56.53,"QR codes distribute their codewords across multiple blocks",60.27],[60.39,"using a technique called interleaving.",62.7],[63.05,"This means damage concentrated in one area",65.8],
[65.9,"can affect several blocks instead of wiping out one entire block,",69.65],[69.82,"making recovery easier.",71.6],[72.0,"Depending on the protection level,",73.65],[73.8,"a QR code can recover roughly 7% to 30% of damaged codewords.",79.0],
[79.3,"Of course, there’s a trade-off.",81.0],[81.29,"More protection means less room for the original message.",84.6],[84.89,"And if the damage is too extensive, or the patterns needed to locate the code are destroyed,",89.85],[90.0,"scanning can fail.",91.5],
[91.87,"So, what looks like a simple pattern of black and white squares",95.55],[95.67,"is actually a message built with its own recovery system.",99.2]];
const sp=(t)=>t.toLowerCase().replace(/-/g,' ').replace(/’/g,"'").replace(/7%/,'seven percent').replace(/30%/,'thirty percent').replace(/\bqr\b/g,'Q R').replace(/codeword/g,'code word').replace(/[“”.,:?]/g,'');
fs.writeFileSync(path.join(__dirname,'chunks.json'),JSON.stringify({chunks:C.map(([start,text])=>({start,text,spoken:sp(text)})),join:{QR:2,"codewords":2,"codewords.":2,"Reed-Solomon":2,"trade-off.":2,"7%":2,"30%":2}},null,1));
const d=path.join(__dirname,'asr');fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d);
C.forEach(([a,,b],i)=>{const s=Math.max(0,a-.05);x('ffmpeg',['-v','error','-y','-i',path.join(__dirname,'../assets/audio/voiceover/vo_main.mp3'),'-ss',String(s),'-to',String(b),'-ar','16000','-ac','1',path.join(d,'c_'+String(i).padStart(2,'0')+'.wav')]);});
