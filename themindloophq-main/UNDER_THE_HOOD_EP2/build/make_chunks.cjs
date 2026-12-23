// EP2 voiceover chunks -> build/chunks.json + build/asr/c_NN.wav (then force_align.ps1, forced_to_words.cjs)
const fs=require('fs'),path=require('path'),{execFileSync:x}=require('child_process');
const C=[[0,"Everyone’s generating images with ChatGPT, Gemini and other AI tools.",4.95],[5.36,"But do you know what actually happens after you type a prompt and hit Generate?",9.4],[10.08,"Let’s take an example.",11.1],
[11.57,"We ask AI to generate: “A small bookstore on a rainy evening,",16.1],[16.39,"warm light glowing through its windows,",18.5],[18.70,"books stacked outside,",20.1],[20.27,"and a bicycle by the entrance.”",21.85],
[22.36,"So, what happens first?",23.62],[23.75,"The AI converts your words into numbers that capture their meaning and relationships.",28.85],
[29.21,"During training, it learns how words connect to visual patterns,",32.95],[33.15,"like what a bookstore looks like",34.75],[34.93,"or how light reflects on a wet street.",37.05],
[37.44,"Now, in a diffusion-based image generator,",40.15],[40.37,"the process starts with random noise.",42.65],[43.09,"Using your prompt as guidance,",44.65],[44.82,"the model repeatedly predicts and removes noise from the image.",48.35],
[48.72,"Gradually,",49.4],[49.55,"random patterns become shapes.",51.45],[51.72,"Objects emerge,",52.8],[52.94,"colours appear,",53.85],[54.01,"and details become clearer.",55.7],
[56.05,"Until that noise transforms into an image matching your description.",59.9],[60.45,"The AI isn’t searching for an existing photograph.",64.4],[64.55,"It’s generating something new",66.28],[66.42,"using patterns learned during training.",68.67]];
const sp=(t)=>t.toLowerCase().replace(/chatgpt/g,'chat G P T').replace(/\bai\b/g,'A I').replace(/-/g,' ').replace(/’/g,"'").replace(/colours/g,'colors').replace(/[“”.,:?]/g,'');
fs.writeFileSync(path.join(__dirname,'chunks.json'),JSON.stringify({chunks:C.map(([start,text])=>({start,text,spoken:sp(text)})),join:{ChatGPT:4,"ChatGPT,":4,AI:2,"diffusion-based":2}},null,1));
const d=path.join(__dirname,'asr');fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d);
C.forEach(([a,,b],i)=>{const s=Math.max(0,a-.05);x('ffmpeg',['-v','error','-y','-i',path.join(__dirname,'../assets/audio/voiceover/vo_main.mp3'),'-ss',String(s),'-to',String(b),'-ar','16000','-ac','1',path.join(d,'c_'+String(i).padStart(2,'0')+'.wav')]);});
