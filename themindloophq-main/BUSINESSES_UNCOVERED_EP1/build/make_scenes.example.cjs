// Skeleton of an episode's build/make_scenes.cjs (copy it into the episode and replace everything marked EPISODE).
// All house style (fonts, background, bands, camera centring, captions, series tag, title, chat UI) comes from house.cjs;
// this file holds only the episode: its cut list, its shots and their content.
const path = require('path');
const H = require('./house.cjs');
const ROOT = path.join(__dirname, '..');
const words = H.loadWords(__dirname);                         // build/words.json (forced alignment)

// EPISODE: main length = voiceover length snapped to a frame; one cut per storyboard shot (frames at 30 fps).
const MAIN_FRAMES = Math.ceil((words[words.length - 1].b + 0.15) * H.FPS);
const CUTS = [0, 90, MAIN_FRAMES];
const NAMES = ['s01-question', 's02-chat'];
const START = (i) => H.r3(CUTS[i] / H.FPS), DUR = (i) => H.r3((CUTS[i + 1] - CUTS[i]) / H.FPS);

const S = [];

// EPISODE shot 1: the opening title (title-lockup) is on screen here; the shot itself only needs its background.
S[0] = H.comp(NAMES[0], DUR(0), '', '', '', { fade: false });

// EPISODE shot 2: a chat exchange, centred between the series tag and the captions.
const WIN = { y: 600, h: 800 };                               // unshifted stage position; centre() shifts the block
S[1] = H.comp(NAMES[1], DUR(1), '',
  `      ${H.chatWindow('s02-win', WIN.y, WIN.h,
    H.userMsg('s02-q', 140, 'EPISODE: the viewer\'s question?') +
    H.reply('s02-r', 288, 'EPISODE: the first words of the answer appear one by one.') +
    H.actions('s02-ac', 288 + 2 * 62 + 28))}`,
  `    IN(tl, '#s02-win', 0.1);
    IN(tl, '#s02-q', 0.4);
    tl.to('#s02-r .rw', { opacity: 1, duration: 0.05, stagger: 0.09 }, 0.8);
    tl.fromTo('#s02-ac', { opacity: 0 }, { opacity: 1, duration: 0.25 }, 1.9);`,
  { cam: [H.centre(WIN.y, WIN.y + WIN.h), H.centre(WIN.y, WIN.y + WIN.h)] });

const res = H.writeEpisode({
  root: ROOT, total: H.r3(MAIN_FRAMES / H.FPS), words,
  shots: NAMES.map((name, i) => ({ name, start: START(i), dur: DUR(i), html: S[i] })),
  series: 'EPISODE series name', episode: 'Episode NN', title: 'EPISODE title as a question?', emphasis: 'QUESTION',
});
console.log('wrote', NAMES.length, 'shots +', res.phrases, 'caption phrases');
