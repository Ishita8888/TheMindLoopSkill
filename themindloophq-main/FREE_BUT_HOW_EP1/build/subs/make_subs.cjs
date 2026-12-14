// Builds build/subs/subtitles.ass for the main part (0 - 38.70 s).
// Phrase times come from silence detection on the recorded VO; long phrases are split at "/" and
// the split time is estimated from syllable counts. Wording = what the recording says (checked with speech recognition).
const fs = require('fs'), path = require('path');
const P = [
  [0.00, 1.55, 'WhatsApp is free for you.'],
  [2.00, 3.89, 'So how does it make billions?'],
  [4.54, 7.74, 'The answer is hiding in messages / you already receive.'],
  [8.50, 9.64, 'Ordered something online?'],
  [10.27, 12.83, 'A store sends you a delivery update / on WhatsApp.'],
  [13.35, 14.91, 'You pay nothing to receive it.'],
  [15.40, 17.69, 'But the store pays WhatsApp / to deliver it.'],
  [18.29, 19.20, 'Businesses pay.'],
  [19.62, 20.28, "You don't."],
  [21.02, 22.49, 'By late 2025,'],
  [22.84, 28.07, 'these paid messages / were generating revenue / at a pace of over / two billion dollars a year.'],
  [28.75, 32.18, 'Also, Meta recently announced / that Status ads in WhatsApp,'],
  [32.57, 34.80, 'and the update is being / rolled out in phases.'],
  [35.23, 38.43, 'So you might soon start / seeing ads on WhatsApp too.'],
];
const syl = (w) => { w = w.toLowerCase().replace(/[^a-z0-9]/g, ''); if (/^\d+$/.test(w)) return w.length >= 4 ? 4 : 2; const m = w.replace(/e$/, '').match(/[aeiouy]+/g); return Math.max(1, m ? m.length : 1); };
const cues = [];
for (const [a, b, txt] of P) {
  const parts = txt.split(' / ');
  const w = parts.map((p) => p.split(' ').reduce((s, x) => s + syl(x), 0));
  const tot = w.reduce((s, x) => s + x, 0);
  let t = a;
  parts.forEach((p, i) => { const d = (b - a) * w[i] / tot; cues.push([t, t + d, p]); t += d; });
}
// hold each cue a little past its last word, never into the next cue
for (let i = 0; i < cues.length; i++) { const next = i + 1 < cues.length ? cues[i + 1][0] : 38.7; cues[i][1] = Math.min(cues[i][1] + 0.3, next - 0.02); }
const ts = (t) => { const cs = Math.round(t * 100); const h = Math.floor(cs / 360000), m = Math.floor(cs / 6000) % 60, s = Math.floor(cs / 100) % 60, c = cs % 100; return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`; };
const ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Inter,50,&H00EAF1F4,&H00EAF1F4,&H100C0A0A,&H100C0A0A,-1,0,0,0,100,100,0,0,3,16,0,2,140,140,262,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${cues.map(([a, b, t]) => `Dialogue: 0,${ts(a)},${ts(b)},Sub,,0,0,0,,{\\fad(80,80)}${t}`).join('\n')}
`;
fs.writeFileSync(path.join(__dirname, 'subtitles.ass'), ass);
console.log(cues.map(([a, b, t]) => `${a.toFixed(2)}-${b.toFixed(2)}  ${t}`).join('\n'));
