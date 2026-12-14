// FREE BUT HOW? Ep 01 (WhatsApp): generates compositions/s01..s07 from shared components.
// Times are local to each shot. Shot starts (global, frame-snapped) are listed in SHOTS and used for index.html.
// VO anchors (global s, from silence detection + per-segment speech recognition of the recorded VO):
//  0.00 "WhatsApp is free for you." | 2.00 "So how does it make billions?" (billions ~3.15)
//  4.54 "The answer is hiding in messages you already receive." | 8.50 "Ordered something online?"
//  10.27 "A store sends you a delivery update on WhatsApp." | 13.35 "You pay nothing to receive it."
//  15.40 "But the store pays WhatsApp to deliver it." | 18.29 "Businesses pay." | 19.62 "You don't."
//  21.02 "By late 2025," 22.84 "these paid messages ... two billion (~26.66) dollars a year." (ends 28.07)
//  28.75 "Also" 29.45 Meta recently announced ... Status ads (~31.0) ... 32.57 rolled out in phases ... 35.23 So 35.84 ... seeing ads ... (ends 38.43)
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'compositions');

const FONTS = `
    @font-face { font-family: 'Outfit'; font-weight: 100 900; src: url('assets/fonts/Outfit-Variable.woff2') format('woff2'); }
    @font-face { font-family: 'Inter'; font-weight: 400; src: url('assets/fonts/Inter-400.woff2') format('woff2'); }
    @font-face { font-family: 'Inter'; font-weight: 700; src: url('assets/fonts/Inter-700.woff2') format('woff2'); }
    @font-face { font-family: 'JetBrains Mono'; font-weight: 400; src: url('assets/fonts/JetBrainsMono-400.woff2') format('woff2'); }
    @font-face { font-family: 'JetBrains Mono'; font-weight: 700; src: url('assets/fonts/JetBrainsMono-700.woff2') format('woff2'); }`;

// Shared look: Ink ground, Slate glow (cool "midnight" light), faint grid; graphite phone with cyan rim light.
const BASE = `
    .scn { position: absolute; inset: 0; overflow: hidden; color: #F4F1EA; font-family: 'Inter', sans-serif; }
    .bg { position: absolute; inset: 0; background: radial-gradient(900px 1000px at 50% 56%, rgba(42,49,64,.75) 0%, rgba(20,24,31,.35) 45%, rgba(10,12,16,0) 72%), #0A0C10; }
    .grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(244,241,234,.028) 1px, transparent 1px), linear-gradient(90deg, rgba(244,241,234,.028) 1px, transparent 1px); background-size: 72px 72px; -webkit-mask-image: radial-gradient(700px 800px at 50% 55%, #000 0%, transparent 75%); mask-image: radial-gradient(700px 800px at 50% 55%, #000 0%, transparent 75%); }
    .pool { position: absolute; left: 140px; top: 1180px; width: 800px; height: 260px; border-radius: 50%; background: radial-gradient(closest-side, rgba(56,225,211,.10), rgba(56,225,211,0)); }
    .hl { position: absolute; left: 96px; width: 888px; text-align: center; font-family: 'Outfit', sans-serif; font-weight: 700; font-size: 84px; line-height: 88px; letter-spacing: -.01em; color: #F4F1EA; }
    .hl .c { color: #38E1D3; } .hl .e { color: #FFB23E; }
    .mono { position: absolute; font-family: 'JetBrains Mono', monospace; font-weight: 700; font-size: 28px; letter-spacing: .12em; color: #8E97A8; white-space: nowrap; }
    .qual { position: absolute; left: 96px; width: 888px; text-align: center; font-family: 'Inter', sans-serif; font-size: 28px; line-height: 36px; color: #8E97A8; }
    .w { display: inline-block; white-space: nowrap; }
    /* phone: 380 x 780 native */
    .ph { position: absolute; width: 380px; height: 780px; border-radius: 58px; background: linear-gradient(150deg, #3b424e 0%, #1b2028 34%, #0f1217 100%); box-shadow: inset 0 0 0 2px #4a5260, inset 0 0 0 8px #10141a, -16px 0 40px -18px rgba(56,225,211,.55), 0 50px 90px rgba(0,0,0,.65); transform-origin: 50% 0; }
    .ph .scr { position: absolute; left: 12px; top: 12px; right: 12px; bottom: 12px; border-radius: 47px; background: #0B0F16; overflow: hidden; }
    .ph .isl { position: absolute; left: 50%; top: 14px; width: 96px; height: 28px; margin-left: -48px; border-radius: 14px; background: #000; z-index: 5; }
    .ph .glare { position: absolute; inset: 0; border-radius: 47px; background: linear-gradient(118deg, rgba(255,255,255,.08) 0%, rgba(255,255,255,0) 34%); pointer-events: none; z-index: 6; }
    .bar { position: absolute; left: 0; right: 0; top: 0; height: 118px; background: #121821; border-bottom: 1px solid #1f2733; }
    .bar .av { position: absolute; left: 22px; top: 56px; width: 48px; height: 48px; border-radius: 14px; background: #2A3140; }
    .bar .nm { position: absolute; left: 84px; top: 64px; font: 700 28px/32px 'Inter', sans-serif; color: #F4F1EA; white-space: nowrap; }
    .bar .sb { position: absolute; left: 84px; top: 70px; width: 150px; height: 18px; border-radius: 9px; background: rgba(244,241,234,.55); }
    .bb { position: absolute; border-radius: 22px; padding: 18px 20px; font: 400 28px/34px 'Inter', sans-serif; color: #F4F1EA; }
    .bb.in { left: 16px; background: #1B222D; border-bottom-left-radius: 8px; }
    .bb.out { right: 16px; background: rgba(56,225,211,.16); border: 1.5px solid rgba(56,225,211,.5); border-bottom-right-radius: 8px; }
    .ln { height: 14px; border-radius: 7px; background: rgba(244,241,234,.38); margin: 6px 0; }
    .out .ln { background: rgba(56,225,211,.6); }
    .inp { position: absolute; left: 16px; right: 16px; bottom: 22px; height: 64px; border-radius: 32px; background: #161C25; border: 1px solid #232b37; }
    .lock-t { position: absolute; left: 0; right: 0; top: 92px; text-align: center; font: 300 100px/100px 'Outfit', sans-serif; color: #F4F1EA; letter-spacing: -.02em; }
    .lock-d { position: absolute; left: 0; right: 0; top: 204px; text-align: center; font: 400 28px/32px 'Inter', sans-serif; color: #8E97A8; }
    .nt { position: absolute; left: 12px; width: 332px; border-radius: 24px; background: rgba(27,34,45,.96); border: 1px solid #263040; padding: 20px 18px 20px 86px; min-height: 118px; }
    .nt .ic { position: absolute; left: 18px; top: 22px; width: 52px; height: 52px; border-radius: 14px; background: #2A3140; }
    .nt .ln { margin: 10px 0; }
    .panel { position: absolute; background: #14181F; border: 2px solid #2A3140; border-radius: 26px; }
    .cm { position: absolute; width: 34px; height: 34px; border-color: #38E1D3; border-style: solid; border-width: 0; }
    .cm.tl { left: -2px; top: -2px; border-left-width: 4px; border-top-width: 4px; border-top-left-radius: 26px; }
    .cm.tr { right: -2px; top: -2px; border-right-width: 4px; border-top-width: 4px; border-top-right-radius: 26px; }
    .cm.bl { left: -2px; bottom: -2px; border-left-width: 4px; border-bottom-width: 4px; border-bottom-left-radius: 26px; }
    .cm.br { right: -2px; bottom: -2px; border-right-width: 4px; border-bottom-width: 4px; border-bottom-right-radius: 26px; }
    .store { position: absolute; width: 360px; height: 200px; }
    .store .awn { position: absolute; left: 40px; top: 26px; width: 280px; height: 46px; border-radius: 10px 10px 4px 4px; background: repeating-linear-gradient(90deg, #F4F1EA 0 35px, #2A3140 35px 70px); }
    .store .shop { position: absolute; left: 56px; top: 72px; width: 248px; height: 54px; border: 2px solid #2A3140; border-top: 0; border-radius: 0 0 8px 8px; }
    .store .door { position: absolute; left: 160px; top: 84px; width: 40px; height: 42px; background: #2A3140; border-radius: 6px 6px 0 0; }
    .store .lbl { position: absolute; left: 0; right: 0; top: 142px; text-align: center; font: 700 28px/32px 'Inter', sans-serif; letter-spacing: .06em; color: #F4F1EA; white-space: nowrap; }
    .coin { position: absolute; border-radius: 28px; border: 3px solid #FFB23E; background: rgba(255,178,62,.10); color: #FFB23E; font: 800 80px/1 'Outfit', sans-serif; display: flex; align-items: center; justify-content: center; }
    .amt { position: absolute; font-family: 'Outfit', sans-serif; font-weight: 800; color: #FFB23E; letter-spacing: -.02em; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .vline { position: absolute; width: 5px; border-radius: 3px; transform-origin: 50% 0; }

    /* ---- WhatsApp-style dark UI (illustrative) ---- */
    .ph[data-wa] .scr { background: #0B141A; }
    .wa-top { position: absolute; left: 0; right: 0; top: 0; height: 118px; background: #1F2C34; }
    .wa-top svg { position: absolute; width: 26px; height: 26px; fill: none; stroke: #AEBAC1; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .wa-av { position: absolute; width: 46px; height: 46px; border-radius: 50%; font: 700 21px/46px 'Inter', sans-serif; text-align: center; color: #fff; }
    .wa-top .wa-av { left: 40px; top: 58px; }
    .wa-nm { position: absolute; left: 96px; top: 57px; font: 700 22px/28px 'Inter', sans-serif; color: #E9EDEF; white-space: nowrap; display: flex; align-items: center; gap: 6px; }
    .wa-ver { width: 18px; height: 18px; border-radius: 50%; background: #00A884; display: inline-flex; align-items: center; justify-content: center; }
    .wa-ver svg { position: static; width: 12px; height: 12px; stroke: #0B141A; stroke-width: 3.2; }
    .wa-sub { position: absolute; left: 96px; top: 86px; font: 400 16px/20px 'Inter', sans-serif; color: #8696A0; white-space: nowrap; }
    .wa-body { position: absolute; left: 0; right: 0; top: 118px; bottom: 0; background-color: #0B141A; background-image: radial-gradient(circle at 12px 14px, rgba(233,237,239,.045) 2.5px, transparent 3px), radial-gradient(circle at 44px 40px, rgba(233,237,239,.035) 4px, transparent 4.5px); background-size: 58px 58px, 74px 74px; overflow: hidden; }
    .wa-day { position: absolute; left: 0; right: 0; text-align: center; } .wa-day span { display: inline-block; padding: 5px 12px; border-radius: 8px; background: #182229; font: 400 16px/20px 'Inter', sans-serif; color: #8696A0; }
    .wa-b { position: absolute; max-width: 262px; padding: 10px 14px 26px; border-radius: 14px; font: 400 22px/28px 'Inter', sans-serif; color: #E9EDEF; box-shadow: 0 1px 1px rgba(0,0,0,.3); }
    .wa-b.in { left: 12px; background: #202C33; border-top-left-radius: 4px; }
    .wa-b.out { right: 12px; background: #005C4B; border-top-right-radius: 4px; }
    .wa-b .tm { position: absolute; right: 10px; bottom: 5px; font: 400 14px/16px 'Inter', sans-serif; color: rgba(233,237,239,.62); white-space: nowrap; display: flex; align-items: center; gap: 4px; }
    .wa-b .tm svg { width: 18px; height: 12px; fill: none; stroke: #53BDEB; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .wa-tpl { position: absolute; left: 12px; width: 262px; }
    .wa-tpl .wa-b { position: relative; left: 0; max-width: none; border-bottom-left-radius: 0; border-bottom-right-radius: 0; }
    .wa-btn { height: 46px; background: #202C33; border-top: 1px solid #2A3942; border-radius: 0 0 14px 14px; font: 700 19px/46px 'Inter', sans-serif; color: #00A884; text-align: center; }
    .wa-inp { position: absolute; left: 10px; right: 76px; bottom: 16px; height: 56px; border-radius: 28px; background: #1F2C34; font: 400 21px/56px 'Inter', sans-serif; color: #8696A0; padding-left: 54px; }
    .wa-inp i { position: absolute; left: 16px; top: 16px; width: 24px; height: 24px; border-radius: 50%; border: 2.2px solid #8696A0; }
    .wa-mic { position: absolute; right: 10px; bottom: 16px; width: 56px; height: 56px; border-radius: 50%; background: #00A884; }
    .wa-mic svg { position: absolute; left: 15px; top: 15px; width: 26px; height: 26px; fill: none; stroke: #0B141A; stroke-width: 2.4; stroke-linecap: round; }
    .wa-lock { position: absolute; inset: 0; background: linear-gradient(165deg, #17364c 0%, #0f2133 45%, #0a0f17 100%); }
    .wn { position: absolute; left: 10px; width: 336px; border-radius: 22px; background: rgba(46,54,66,.9); border: 1px solid rgba(255,255,255,.06); padding: 14px 16px 16px; }
    .wn .hd { display: flex; align-items: center; gap: 8px; font: 700 14px/18px 'Inter', sans-serif; letter-spacing: .06em; color: #b9c1cc; }
    .wn .hd img { width: 26px; height: 26px; border-radius: 7px; }
    .wn .hd em { margin-left: auto; font-style: normal; font-weight: 400; letter-spacing: 0; }
    .wn .ti { margin-top: 8px; font: 700 21px/26px 'Inter', sans-serif; color: #fff; white-space: nowrap; }
    .wn .bo { margin-top: 2px; font: 400 20px/26px 'Inter', sans-serif; color: #dde2e8; }
    .tri { position: absolute; width: 0; height: 0; border-left: 13px solid transparent; border-right: 13px solid transparent; border-top: 18px solid #38E1D3; }`;

const phone = (id, inner, style = '') => `<div class="ph" id="${id}" style="${style}"><div class="isl"></div><div class="scr">${inner}</div><div class="glare"></div></div>`;
const IC = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  video: '<rect x="2.5" y="6.5" width="12" height="11" rx="2"/><path d="M14.5 10.5l6-3.5v10l-6-3.5"/>',
  call: '<path d="M5 3.5h3.5l1.5 4.5-2.3 1.4a11 11 0 0 0 5.4 5.4l1.4-2.3 4.5 1.5V19a1.5 1.5 0 0 1-1.6 1.5C10 20 4 14 3.5 5.1A1.5 1.5 0 0 1 5 3.5z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  cam: '<path d="M3.5 8h4l2-3h5l2 3h4v11h-17z"/><circle cx="12" cy="13" r="3.6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  chats: '<path d="M4 5h16v11H9l-5 4z"/>',
  upd: '<circle cx="12" cy="12" r="8" stroke-dasharray="4 2.2"/><circle cx="12" cy="12" r="3.2"/>',
  comm: '<circle cx="12" cy="8" r="3.2"/><circle cx="5.5" cy="10" r="2.4"/><circle cx="18.5" cy="10" r="2.4"/><path d="M6.5 19a5.5 5.5 0 0 1 11 0M1.5 18a4 4 0 0 1 5-3.6M22.5 18a4 4 0 0 0-5-3.6"/>',
};
const svg = (n, st = '') => `<svg viewBox="0 0 24 24" style="${st}">${IC[n]}</svg>`;
const TICKS = '<svg viewBox="0 0 18 12"><path d="M1 6.5l3 3 6-7M7 9.5l1 1 6-8"/></svg>';
// WhatsApp-style chat screen. items: ['day', top, text] | ['in'|'out', top, text, time] | ['tpl', top, text, time, button, id]
const waChat = (name, sub, av, avBg, items, verified = false, idChat = '') => `<div class="wa-top">${svg('back', 'left:8px;top:68px')}<div class="wa-av" style="background:${avBg}">${av}</div><div class="wa-nm">${name}${verified ? `<span class="wa-ver">${svg('check')}</span>` : ''}</div><div class="wa-sub">${sub}</div>${verified ? '' : svg('video', 'right:62px;top:68px')}${svg('call', 'right:18px;top:68px')}</div>
  <div class="wa-body">${items.map((it) => it[0] === 'day' ? `<div class="wa-day" style="top:${it[1]}px"><span>${it[2]}</span></div>`
    : it[0] === 'tpl' ? `<div class="wa-tpl" ${it[5] ? `id="${it[5]}"` : ''} style="top:${it[1]}px"><div class="wa-b in">${it[2]}<span class="tm">${it[3]}</span></div><div class="wa-btn">${it[4]}</div></div>`
    : `<div class="wa-b ${it[0]}" ${it[4] ? `id="${it[4]}"` : ''} style="top:${it[1]}px">${it[2]}<span class="tm">${it[3]}${it[0] === 'out' ? TICKS : ''}</span></div>`).join('')}</div>
  <div class="wa-inp"><i></i>Message</div><div class="wa-mic">${svg('mic')}</div>`;
const waNotif = (top, title, body, id = '') => `<div class="wn" ${id ? `id="${id}"` : ''} style="top:${top}px"><div class="hd"><img src="assets/images/whatsapp_logo.png" alt="">WHATSAPP<em>now</em></div><div class="ti">${title}</div><div class="bo">${body}</div></div>`;
const waLock = (inner, idT = '', idD = '') => `<div class="wa-lock"></div><div class="lock-t" ${idT ? `id="${idT}"` : ''}>9:41</div><div class="lock-d" ${idD ? `id="${idD}"` : ''}>Tuesday, 14 January</div>${inner}`;
const waPhone = (id, inner, style = '') => phone(id, inner, style).replace('class="ph"', 'class="ph" data-wa data-layout-ignore');
const RIYA = waChat('Riya', 'online', 'R', '#7E57C2', [['day', 14, 'Today'], ['in', 58, 'Hey! Are we still on for tonight?', '9:38 PM'], ['out', 160, 'Yes! Dinner at 8?', '9:39 PM'], ['in', 234, "Perfect. I'll book the table", '9:40 PM'], ['out', 336, 'Sending the location now', '9:41 PM'], ['in', 438, 'See you soon!', '9:41 PM']]);
const NORTH = (bubId = '') => waChat('Northline Store', 'Business account', 'N', '#00A884', [['day', 14, 'Yesterday'], ['in', 56, 'Thanks for shopping with Northline! Order #4821 is confirmed.', '6:12 PM'], ['day', 204, 'Today'], ['tpl', 246, 'Your order is out for delivery. Arriving today by 6 PM.', '9:41 AM', 'Track order', bubId]], true);
const words = (txt) => txt.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');

// helper JS shared by every scene: blur-in word entrance (motion language 4.1)
const JS_HELP = `
    const IN = (tl, sel, t, o = {}) => tl.fromTo(sel, { opacity: 0, y: o.y ?? 12, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: o.d ?? 0.3, ease: 'power3.out', stagger: o.s ?? 0.06 }, t);
    const OUTF = (tl, sel, t, d = 0.25) => tl.to(sel, { opacity: 0, duration: d, ease: 'power2.in' }, t);`;

function comp(id, dur, css, html, js, fade = true) {
  return `<template>
  <style>${FONTS}${BASE}${css}
  </style>
  <div id="${id}-root" data-composition-id="${id}" data-width="1080" data-height="1920" data-duration="${dur}">
    <div class="scn" id="${id}-scn"><div class="bg"></div><div class="grid"></div><div class="pool"></div>
${html}
    </div>
  </div>
  <script>
    (function () {${JS_HELP}
    const tl = gsap.timeline({ paused: true });
    ${fade ? `tl.fromTo('#${id}-scn', { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' }, 0);` : ''}
${js}
    window.__timelines['${id}'] = tl;
    })();
  </script>
</template>
`;
}

const chatBars = (pairs) => pairs.map(([cls, top, w1, w2]) => `<div class="bb ${cls}" style="top:${top}px;width:${Math.max(w1, w2 || 0) + 40}px"><div class="ln" style="width:${w1}px"></div>${w2 ? `<div class="ln" style="width:${w2}px"></div>` : ''}</div>`).join('');

// ---------------- S01 The contradiction (0.00 - 4.20) ----------------
const S1 = comp('s01-contradiction', 4.2, `
    #s1a, #s1b { position: absolute; inset: 0; }
    #s1b { visibility: hidden; }
    #s1logo { position: absolute; left: 670px; top: 640px; width: 150px; height: 150px; border-radius: 34px; box-shadow: 0 18px 40px rgba(0,0,0,.55), 0 0 40px rgba(37,211,102,.25); }
    #s1zero { left: 560px; width: 370px; text-align: center; top: 820px; font-size: 220px; line-height: 220px; }
    #s1free { position: absolute; left: 560px; width: 370px; justify-content: center; top: 1066px; display: flex; align-items: center; gap: 16px; font: 700 36px/40px 'Inter', sans-serif; letter-spacing: .12em; white-space: nowrap; }
    #s1free span { font-size: 34px; } #s1free i { width: 6px; height: 40px; border-radius: 3px; background: #38E1D3; box-shadow: 0 0 14px rgba(56,225,211,.6); }
    #s1q { position: absolute; left: 0; width: 1080px; top: 452px; text-align: center; font: 800 150px/150px 'Outfit', sans-serif; letter-spacing: -.02em; }
    #s1q .e { color: #FFB23E; }
    #s1pre { left: 0; width: 1080px; text-align: center; top: 410px; }
    #s1chip { left: 760px; top: 1180px; font-size: 96px; line-height: 96px; }`,
`      <div id="s1a"><div id="s1cam" style="position:absolute;inset:0;transform-origin:50% 55%">
        ${waPhone('s1ph', RIYA, 'left:150px;top:640px;transform:perspective(1600px) rotateY(20deg)')}
        <img id="s1logo" src="assets/images/whatsapp_logo.png" alt="">
        <div class="amt" id="s1zero">$0</div>
        <div id="s1free"><i></i><span>FREE FOR YOU</span></div>
      </div></div>
      <div id="s1b"><div id="s1cam2" style="position:absolute;inset:0;transform-origin:50% 60%">
        <div class="mono" id="s1pre">FREE FOR YOU &rarr;</div>
        <div id="s1q">BILLIONS<span class="e">?</span></div>
        ${waPhone('s1ph2', RIYA, 'left:350px;top:660px;transform:perspective(1600px) rotateY(8deg)')}
        <div class="amt" id="s1chip">$0</div>
      </div></div>`,
`    tl.fromTo('#s1cam', { scale: 1 }, { scale: 1.07, duration: 3.15, ease: 'power2.inOut' }, 0);
    tl.fromTo('#s1ph .wa-b', { opacity: 0.25, y: 10 }, { opacity: 1, y: 0, duration: 0.3, ease: 'expo.out', stagger: 0.12 }, 0.05);
    tl.fromTo('#s1logo', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)' }, 0.1);
    IN(tl, '#s1zero', 0.55, { d: 0.35 });
    IN(tl, '#s1free', 0.8, { d: 0.3 });
    // sharp cut on "billions"
    tl.set('#s1a', { visibility: 'hidden' }, 3.15).set('#s1b', { visibility: 'visible' }, 3.15);
    tl.fromTo('#s1q', { scale: 1.06, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'expo.out' }, 3.15);
    tl.fromTo('#s1chip', { opacity: 0 }, { opacity: 0.9, duration: 0.3, ease: 'power3.out' }, 3.3);
    tl.fromTo('#s1cam2', { scale: 1 }, { scale: 1.03, duration: 0.6, ease: 'power2.out' }, 3.15);
    tl.to('#s1cam2', { scale: 1.22, duration: 0.45, ease: 'power2.in' }, 3.75);
    tl.to('#s1b', { opacity: 0, duration: 0.3, ease: 'power2.in' }, 3.9);`, false);

// ---------------- S02 Hide the answer in plain sight (4.20 - 8.10) ----------------
const nt = (top, ic = '#2A3140', w1 = 200, w2 = 150, id = '') => `<div class="nt" ${id ? `id="${id}"` : ''} style="top:${top}px"><div class="ic" style="background:${ic}"></div><div class="ln" style="width:${w1}px;filter:blur(5px)"></div><div class="ln" style="width:${w2}px;filter:blur(5px)"></div></div>`;
const S2 = comp('s02-messages', 3.9, `
    #s2hl { top: 410px; font-size: 76px; line-height: 80px; }
    #s2cam { position: absolute; inset: 0; transform-origin: 540px 1100px; }
    #s2n2.sel { }`,
`      <div class="hl" id="s2hl">${words('LOOK AT YOUR')} <span class="w c">MESSAGES</span></div>
      <div id="s2cam">
        ${waPhone('s2ph', waLock(waNotif(262, 'Mom', 'Did you reach home safely?', 's2n1') + waNotif(398, 'Northline Store', 'Your order #4821 has been confirmed.', 's2n2') + waNotif(534, 'College Gang', "Rahul: who's bringing the snacks?", 's2n3')), 'left:350px;top:630px;transform:scale(1.12)')}
      </div>`,
`    IN(tl, '#s2hl .w', 0.3, { s: 0.08 });
    tl.fromTo('#s2cam', { scale: 1.14 }, { scale: 1, duration: 0.55, ease: 'power3.out' }, 0);
    tl.to('#s2cam', { scale: 1.05, duration: 3.0, ease: 'power2.inOut' }, 0.55);
    tl.to('#s2cam', { y: 60, opacity: 0, duration: 0.4, ease: 'power2.in' }, 3.5);
    OUTF(tl, '#s2hl', 3.55, 0.3);
    tl.fromTo(['#s2n1', '#s2n2', '#s2n3'], { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.35, ease: 'expo.out', stagger: 0.35 }, 0.4);
    // one card gains a thin cyan outline; focus shifts to it
    tl.to('#s2n2', { borderColor: '#38E1D3', boxShadow: '0 0 0 3px #38E1D3, 0 0 34px rgba(56,225,211,.45)', scale: 1.03, duration: 0.35, ease: 'power2.out' }, 1.75);
    tl.to(['#s2n1', '#s2n3', '#s2ph .lock-t', '#s2ph .lock-d'], { opacity: 0.55, filter: 'blur(0.8px)', duration: 0.35, ease: 'power2.out' }, 1.75);`);

// ---------------- S03 A familiar example (8.10 - 13.10) ----------------
const S3 = comp('s03-delivery', 5.0, `
    #s3hl { top: 412px; font-size: 56px; line-height: 64px; white-space: nowrap; }
    #s3a, #s3b { position: absolute; inset: 0; } #s3b { visibility: hidden; }
    #s3cam { position: absolute; inset: 0; transform-origin: 540px 960px; }
    #s3persp { position: absolute; inset: 0; perspective: 2200px; perspective-origin: 540px 640px; }
    #s3shadow { position: absolute; left: 230px; top: 1080px; width: 640px; height: 170px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,.75), rgba(0,0,0,0)); }
    #s3cube { position: absolute; left: 580px; top: 930px; width: 0; height: 0; transform-style: preserve-3d; }
    .f { position: absolute; backface-visibility: visible; box-shadow: inset 0 0 0 2px rgba(70,45,20,.35); }
    #s3front { left: -220px; top: -130px; width: 440px; height: 260px; transform: translateZ(160px); background: linear-gradient(180deg, #C1935F 0%, #A97C4C 100%); }
    #s3back { left: -220px; top: -130px; width: 440px; height: 260px; transform: rotateY(180deg) translateZ(160px); background: #7d5833; }
    #s3right { left: -160px; top: -130px; width: 320px; height: 260px; transform: rotateY(90deg) translateZ(220px); background: linear-gradient(180deg, #966B40 0%, #7A5532 100%); }
    #s3left { left: -160px; top: -130px; width: 320px; height: 260px; transform: rotateY(-90deg) translateZ(220px); background: #7d5833; }
    #s3bottom { left: -220px; top: -160px; width: 440px; height: 320px; transform: rotateX(-90deg) translateZ(130px); background: #3d2a18; }
    #s3top { left: -220px; top: -160px; width: 440px; height: 320px; transform: rotateX(90deg) translateZ(130px); transform-style: preserve-3d; box-shadow: none; }
    .flp { position: absolute; left: 0; width: 440px; height: 160px; background: linear-gradient(180deg, #DDB27C 0%, #CC9D66 100%); box-shadow: inset 0 0 0 2px rgba(70,45,20,.3); backface-visibility: visible; }
    #s3fb { top: 0; transform-origin: 50% 0; }
    #s3ff { top: 160px; transform-origin: 50% 100%; background: linear-gradient(0deg, #E3BA86 0%, #D0A16A 100%); }
    #s3tape { position: absolute; left: -4px; top: 134px; width: 448px; height: 52px; background: linear-gradient(180deg, rgba(244,232,206,.95), rgba(226,208,176,.95)); transform-origin: 0 50%; }
    #s3tr { position: absolute; left: 134px; top: 0; width: 52px; height: 70px; background: linear-gradient(180deg, rgba(232,216,186,.95), rgba(214,194,160,.95)); transform-origin: 50% 0; }
    #s3lab { position: absolute; left: 230px; top: 112px; width: 176px; height: 116px; border-radius: 6px; background: #F4F1EA; padding: 14px 16px; box-shadow: 0 2px 6px rgba(0,0,0,.25); }
    #s3lab .ln { background: rgba(10,12,16,.6); height: 10px; margin: 6px 0; }
    #s3lab .bc { margin-top: 10px; height: 26px; background: repeating-linear-gradient(90deg, #0A0C10 0 3px, transparent 3px 6px, #0A0C10 6px 8px, transparent 8px 12px); }
    #s3arr { position: absolute; left: 36px; top: 34px; width: 80px; height: 60px; border: 3px solid rgba(60,38,18,.55); border-radius: 6px; }
    #s3arr:before, #s3arr:after { content: ''; position: absolute; top: 12px; width: 0; height: 0; border-left: 10px solid transparent; border-right: 10px solid transparent; border-bottom: 14px solid rgba(60,38,18,.55); }
    #s3arr:before { left: 12px; } #s3arr:after { left: 46px; }
    #s3ill { left: 0; width: 1080px; text-align: center; top: 494px; font-size: 28px; }
    #s3ill span { background: rgba(20,24,31,.9); border: 2px solid #2A3140; border-radius: 26px; padding: 8px 22px; color: #8E97A8; display: inline-block; }
    #s3chat { position: absolute; inset: 0; opacity: 0; }
`,
`      <div class="hl" id="s3hl">${words('ORDERED SOMETHING')} <span class="w c">ONLINE?</span></div>
      <div id="s3a"><div id="s3cam">
        <div id="s3shadow"></div>
        <div id="s3persp"><div id="s3cube">
          <div class="f" id="s3bottom"></div><div class="f" id="s3back"></div><div class="f" id="s3left"></div>
          <div class="f" id="s3right"><div id="s3tr"></div><div id="s3arr"></div></div>
          <div class="f" id="s3front"><div id="s3lab"><div class="ln" style="width:110px"></div><div class="ln" style="width:140px"></div><div class="ln" style="width:80px"></div><div class="bc"></div></div></div>
          <div class="f" id="s3top"><div class="flp" id="s3fb"></div><div class="flp" id="s3ff"></div><div id="s3tape"></div></div>
        </div></div>
      </div></div>
      <div id="s3b">
        <div class="mono" id="s3ill"><span>ILLUSTRATIVE EXAMPLE</span></div>
        ${waPhone('s3ph', waLock(waNotif(262, 'Northline Store', 'Your order is out for delivery. Arriving today by 6 PM.', 's3nt'), 's3lt', 's3ld') + `<div id="s3chat">${NORTH('s3bub')}</div>`, 'left:350px;top:600px;transform:scale(1.1)')}
      </div>`,
`    IN(tl, '#s3hl .w', 0.35, { s: 0.08 });
    tl.fromTo('#s3cam', { scale: 1 }, { scale: 1.05, duration: 2.05, ease: 'power2.inOut' }, 0);
    // 3D parcel: slow turn, flaps fold shut, tape runs across, label lands
    tl.fromTo('#s3cube', { rotationX: -30, rotationY: -52 }, { rotationX: -30, rotationY: -30, duration: 2.05, ease: 'power2.inOut' }, 0);
    tl.fromTo('#s3fb', { rotationX: 118 }, { rotationX: 0, duration: 0.55, ease: 'power2.inOut' }, 0.1);
    tl.fromTo('#s3ff', { rotationX: -118 }, { rotationX: 0, duration: 0.55, ease: 'power2.inOut' }, 0.35);
    tl.fromTo('#s3tape', { z: 2, scaleX: 0 }, { z: 2, scaleX: 1, duration: 0.45, ease: 'none' }, 0.95);
    tl.fromTo('#s3tr', { scaleY: 0 }, { scaleY: 1, duration: 0.15, ease: 'none' }, 1.4);
    tl.fromTo('#s3lab', { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 0.35, ease: 'expo.out' }, 1.5);
    // match cut: parcel label -> notification
    tl.set('#s3a', { visibility: 'hidden' }, 2.05).set('#s3b', { visibility: 'visible' }, 2.05);
    tl.fromTo('#s3ph', { scale: 1.16 }, { scale: 1.1, duration: 0.5, ease: 'power3.out' }, 2.05);
    IN(tl, '#s3ill', 2.2, { d: 0.3 });
    tl.fromTo('#s3nt', { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, 2.3);
    // notification becomes a chat bubble
    tl.to(['#s3lt', '#s3ld', '#s3ph .wa-lock'], { opacity: 0, duration: 0.3, ease: 'power2.in' }, 3.6);
    tl.to('#s3nt', { y: -100, opacity: 0, duration: 0.4, ease: 'power2.inOut' }, 3.6);
    tl.to('#s3chat', { opacity: 1, duration: 0.3, ease: 'power2.out' }, 3.65);
    tl.fromTo('#s3bub', { y: 100, scale: 0.96 }, { y: 0, scale: 1, duration: 0.45, ease: 'power3.out' }, 3.65);`);

// ---------------- S04 Reveal who pays (13.10 - 18.00) ----------------
const chatN = NORTH();
const S4 = comp('s04-who-pays', 4.9, `
    #s4h1, #s4h2 { top: 410px; font-size: 80px; line-height: 84px; }
    #s4zero { left: 610px; top: 820px; font-size: 200px; line-height: 200px; transform-origin: 0 0; }
    #s4ph { left: 170px; top: 640px; transform-origin: 0 0; }
    #s4store { left: 360px; top: 520px; }
    #s4hub { position: absolute; left: 465px; top: 830px; width: 150px; height: 150px; border-radius: 34px; box-shadow: 0 0 0 3px rgba(56,225,211,.7), 0 0 40px rgba(56,225,211,.3); }
    #s4hub img { width: 150px; height: 150px; border-radius: 34px; display: block; }
    #s4hub .g { position: absolute; left: 35px; top: 38px; width: 80px; height: 60px; border-radius: 18px; border: 5px solid #38E1D3; }
    #s4hub .g:after { content: ''; position: absolute; left: 10px; bottom: -18px; border-left: 0 solid transparent; border-right: 16px solid transparent; border-top: 16px solid #38E1D3; }
    #s4hubl { left: 0; width: 1080px; text-align: center; top: 996px; color: #F4F1EA; }
    #s4m1 { left: 488px; top: 720px; height: 100px; background: #38E1D3; }
    #s4m2 { left: 488px; top: 1040px; height: 50px; background: #38E1D3; }
    #s4a1 { left: 478px; top: 812px; } #s4a2 { left: 478px; top: 1082px; }
    #s4p1 { left: 588px; top: 720px; height: 100px; background: #FFB23E; }
    #s4a3 { left: 578px; top: 812px; border-top-color: #FFB23E; }
    #s4ml { left: 120px; top: 750px; color: #38E1D3; letter-spacing: .08em; }
    #s4pl { left: 640px; top: 750px; color: #FFB23E; letter-spacing: .08em; }
    #s4you { left: 0; width: 1080px; text-align: center; top: 1460px; }
    #s4qual { top: 1500px; }`,
`      <div class="hl" id="s4h1">${words('YOU RECEIVE IT:')} <span class="w e">$0</span></div>
      <div class="hl" id="s4h2">${words('THE STORE')} <span class="w e">PAYS</span></div>
      <div class="panel store" id="s4store"><div class="awn"></div><div class="shop"></div><div class="door"></div><div class="lbl">NORTHLINE STORE</div></div>
      <div id="s4hub"><img src="assets/images/whatsapp_logo.png" alt=""></div><div class="mono" id="s4hubl">WHATSAPP</div>
      <div class="vline" id="s4m1"></div><div class="tri" id="s4a1"></div>
      <div class="vline" id="s4m2"></div><div class="tri" id="s4a2"></div>
      <div class="vline" id="s4p1"></div><div class="tri" id="s4a3"></div>
      <div class="mono" id="s4ml">DELIVERY UPDATE</div>
      <div class="mono" id="s4pl">MESSAGE FEE $</div>
      ${waPhone('s4ph', chatN)}
      <div class="amt" id="s4zero">$0</div>
      <div class="qual" id="s4qual">Eligible paid business messages; exemptions apply</div>`,
`    tl.set(['#s4store', '#s4hub', '#s4hubl', '#s4ml', '#s4pl', '#s4a1', '#s4a2', '#s4a3', '#s4qual'], { opacity: 0 }, 0);
    tl.set(['#s4m1', '#s4m2', '#s4p1'], { scaleY: 0 }, 0);
    IN(tl, '#s4h1 .w', 0.25, { s: 0.08 });
    IN(tl, '#s4zero', 0.6, { d: 0.35 });
    // pull back into the diagram on "But the store"
    OUTF(tl, '#s4h1', 2.1, 0.2);
    tl.to('#s4ph', { x: 287, y: 460, scale: 0.44, duration: 0.75, ease: 'power2.inOut' }, 2.15);
    tl.to('#s4zero', { x: 50, y: 400, scale: 0.36, duration: 0.75, ease: 'power2.inOut' }, 2.15);
    IN(tl, '#s4h2 .w', 2.3, { s: 0.08 });
    tl.fromTo('#s4store', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)' }, 2.35);
    tl.fromTo(['#s4hub', '#s4hubl'], { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)' }, 2.55);
    // message path: store -> WhatsApp -> customer
    tl.to('#s4m1', { scaleY: 1, duration: 0.3, ease: 'power2.out' }, 2.8).to('#s4a1', { opacity: 1, duration: 0.1 }, 3.05);
    tl.to('#s4m2', { scaleY: 1, duration: 0.25, ease: 'power2.out' }, 3.1).to('#s4a2', { opacity: 1, duration: 0.1 }, 3.3);
    IN(tl, '#s4ml', 2.9, { d: 0.3 });
    // payment path: store -> WhatsApp only (soft click)
    tl.to('#s4p1', { scaleY: 1, duration: 0.35, ease: 'power2.out' }, 3.0).to('#s4a3', { opacity: 1, duration: 0.1 }, 3.3);
    IN(tl, '#s4pl', 3.1, { d: 0.3 });
    IN(tl, '#s4qual', 3.3, { d: 0.35 });`);

// ---------------- S05 Make it stick (18.00 - 20.70) ----------------
const S5 = comp('s05-businesses-pay', 2.7, `
    #s5h1 { top: 400px; font-size: 92px; line-height: 96px; }
    #s5h2 { top: 506px; font-size: 92px; line-height: 96px; }
    #s5store { left: 120px; top: 680px; }
    #s5coin { left: 230px; top: 920px; width: 140px; height: 140px; }
    #s5pays { left: 120px; width: 360px; text-align: center; top: 1080px; color: #F4F1EA; }
    #s5div { position: absolute; left: 538px; top: 680px; width: 3px; height: 450px; background: #2A3140; }
    #s5ph { left: 606px; top: 660px; transform: scale(.44); }
    #s5zero { left: 600px; width: 360px; text-align: center; top: 1000px; font-size: 110px; line-height: 110px; }
    #s5you { left: 600px; width: 360px; text-align: center; top: 1120px; color: #F4F1EA; }
    #s5qual { top: 1210px; }`,
`      <div class="hl" id="s5h1">${words('BUSINESSES')} <span class="w e">PAY.</span></div>
      <div class="hl" id="s5h2">${words("YOU DON'T.")}</div>
      <div class="panel store" id="s5store"><div class="awn"></div><div class="shop"></div><div class="door"></div><div class="lbl">THE STORE</div></div>
      <div class="coin" id="s5coin">$</div><div class="mono" id="s5pays">PAYS</div>
      <div id="s5div"></div>
      ${waPhone('s5ph', chatN)}
      <div class="amt" id="s5zero">$0</div><div class="mono" id="s5you">YOU</div>
      <div class="qual" id="s5qual">For eligible business messages</div>`,
`    tl.fromTo('#s5div', { scaleY: 0 }, { scaleY: 1, duration: 0.35, ease: 'power3.out' }, 0.05);
    tl.fromTo('#s5store', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'expo.out' }, 0.05);
    tl.fromTo('#s5ph', { opacity: 0 }, { opacity: 0.55, duration: 0.3, ease: 'power2.out' }, 0.05);
    IN(tl, '#s5h1 .w', 0.27, { s: 0.1 });
    tl.fromTo('#s5coin', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)' }, 0.3);
    IN(tl, '#s5pays', 0.45);
    IN(tl, '#s5h2 .w', 1.6, { s: 0.1 });
    tl.to('#s5ph', { opacity: 1, duration: 0.3 }, 1.6);
    tl.fromTo('#s5zero', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)' }, 1.62);
    IN(tl, '#s5you', 1.75);
    IN(tl, '#s5qual', 0.6, { d: 0.35 });`);

// ---------------- S06 The billion-dollar evidence (20.70 - 28.40) ----------------
// v2: card is up at once; a revenue counter climbs while coin stacks grow, landing on $2B+ at "two billion".
const S6COINS = `<i class="cn" id="s6c0" style="left:0px;top:170px"></i><i class="cn" id="s6c1" style="left:122px;top:170px"></i><i class="cn" id="s6c2" style="left:245px;top:170px"></i><i class="cn" id="s6c3" style="left:367px;top:170px"></i><i class="cn" id="s6c4" style="left:490px;top:170px"></i><i class="cn" id="s6c5" style="left:612px;top:170px"></i><i class="cn" id="s6c6" style="left:0px;top:156px"></i><i class="cn" id="s6c7" style="left:122px;top:156px"></i><i class="cn" id="s6c8" style="left:245px;top:156px"></i><i class="cn" id="s6c9" style="left:367px;top:156px"></i><i class="cn" id="s6c10" style="left:490px;top:156px"></i><i class="cn" id="s6c11" style="left:612px;top:156px"></i><i class="cn" id="s6c12" style="left:0px;top:142px"></i><i class="cn" id="s6c13" style="left:122px;top:142px"></i><i class="cn" id="s6c14" style="left:245px;top:142px"></i><i class="cn" id="s6c15" style="left:367px;top:142px"></i><i class="cn" id="s6c16" style="left:490px;top:142px"></i><i class="cn" id="s6c17" style="left:612px;top:142px"></i><i class="cn" id="s6c18" style="left:122px;top:128px"></i><i class="cn" id="s6c19" style="left:245px;top:128px"></i><i class="cn" id="s6c20" style="left:367px;top:128px"></i><i class="cn" id="s6c21" style="left:490px;top:128px"></i><i class="cn" id="s6c22" style="left:612px;top:128px"></i><i class="cn" id="s6c23" style="left:122px;top:114px"></i><i class="cn" id="s6c24" style="left:245px;top:114px"></i><i class="cn" id="s6c25" style="left:367px;top:114px"></i><i class="cn" id="s6c26" style="left:490px;top:114px"></i><i class="cn" id="s6c27" style="left:612px;top:114px"></i><i class="cn" id="s6c28" style="left:245px;top:100px"></i><i class="cn" id="s6c29" style="left:367px;top:100px"></i><i class="cn" id="s6c30" style="left:490px;top:100px"></i><i class="cn" id="s6c31" style="left:612px;top:100px"></i><i class="cn" id="s6c32" style="left:245px;top:86px"></i><i class="cn" id="s6c33" style="left:367px;top:86px"></i><i class="cn" id="s6c34" style="left:490px;top:86px"></i><i class="cn" id="s6c35" style="left:612px;top:86px"></i><i class="cn" id="s6c36" style="left:367px;top:72px"></i><i class="cn" id="s6c37" style="left:490px;top:72px"></i><i class="cn" id="s6c38" style="left:612px;top:72px"></i><i class="cn" id="s6c39" style="left:367px;top:58px"></i><i class="cn" id="s6c40" style="left:490px;top:58px"></i><i class="cn" id="s6c41" style="left:612px;top:58px"></i><i class="cn" id="s6c42" style="left:490px;top:44px"></i><i class="cn" id="s6c43" style="left:612px;top:44px"></i><i class="cn" id="s6c44" style="left:490px;top:30px"></i><i class="cn" id="s6c45" style="left:612px;top:30px"></i><i class="cn" id="s6c46" style="left:612px;top:16px"></i><i class="cn" id="s6c47" style="left:612px;top:2px"></i>`;
const S6 = comp('s06-evidence', 7.7, `
    #s6hl { top: 404px; font-size: 76px; line-height: 80px; }
    #s6cam { position: absolute; inset: 0; transform-origin: 540px 900px; }
    #s6ln { position: absolute; left: 120px; top: 500px; width: 6px; height: 780px; border-radius: 3px; background: #FFB23E; box-shadow: 0 0 18px rgba(255,178,62,.45); transform-origin: 50% 0; }
    #s6card { left: 120px; top: 500px; width: 840px; height: 780px; padding: 44px 60px 0 72px; text-align: center; }
    #s6card .eb { font: 700 28px/32px 'JetBrains Mono', monospace; letter-spacing: .1em; color: #38E1D3; white-space: nowrap; }
    #s6amt { position: relative; margin-top: 16px; font-size: 190px; line-height: 190px; transform-origin: 50% 60%; }
    #s6rr { margin-top: 4px; height: 52px; font: 700 46px/52px 'Inter', sans-serif; letter-spacing: .1em; color: #F4F1EA; white-space: nowrap; }
    #s6coins { position: relative; margin-top: 24px; width: 708px; height: 200px; overflow: hidden; }
    #s6tl { position: absolute; left: 0; width: 708px; text-align: center; top: 0; font: 700 28px/32px 'JetBrains Mono', monospace; letter-spacing: .06em; color: #8E97A8; white-space: nowrap; }
    .cn { position: absolute; width: 96px; height: 30px; border-radius: 50%; background: linear-gradient(180deg, #FFD88A 0%, #FFB23E 48%, #D9891C 100%); box-shadow: inset 0 -5px 0 #A9661A, 0 3px 5px rgba(0,0,0,.45); }
    #s6glint { position: absolute; left: 0; top: 0; width: 160px; height: 230px; background: linear-gradient(100deg, transparent, rgba(255,240,210,.55) 50%, transparent); mix-blend-mode: screen; opacity: 0; }
    #s6rule { margin-top: 22px; height: 2px; background: #2A3140; }
    #s6note { margin-top: 18px; font: 400 28px/36px 'Inter', sans-serif; color: #c9ccd2; }
    #s6src { margin-top: 12px; font: 400 28px/36px 'JetBrains Mono', monospace; color: #8E97A8; }`,
`      <div class="hl" id="s6hl">${words('BY LATE')} <span class="w c">2025</span></div>
      <div id="s6cam">
        <div class="panel" id="s6card"><i class="cm tl"></i><i class="cm tr"></i><i class="cm bl"></i><i class="cm br"></i>
          <div class="eb" id="s6eb">WHATSAPP PAID MESSAGING · Q4 2025</div>
          <div class="amt" id="s6amt">$0</div>
          <div id="s6rr">ANNUAL RUN RATE</div>
          <div id="s6coins"><div id="s6tl">PAID MESSAGES &rarr; REVENUE</div>${S6COINS}</div>
          <div id="s6rule"></div>
          <div id="s6note">Annualized revenue pace, not full-year revenue or profit</div>
          <div id="s6src">Source: Meta earnings remarks<br>28 Jan 2026 · p. 7</div>
        </div>
        <div id="s6ln"></div>
      </div>`,
`    // the payment arrow becomes the card's accent bar, quickly
    tl.fromTo('#s6ln', { x: 418, y: -110, scaleY: 0 }, { scaleY: 0.6, duration: 0.35, ease: 'power2.out' }, 0.0);
    tl.to('#s6ln', { x: 0, y: 0, scaleY: 1, duration: 0.45, ease: 'power2.inOut' }, 0.35);
    tl.fromTo('#s6card', { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' }, 0.4);
    tl.set(['#s6rr', '#s6rule', '#s6note'], { opacity: 0 }, 0);
    IN(tl, '#s6hl .w', 0.32, { s: 0.1 });
    IN(tl, '#s6eb', 0.65);
    IN(tl, '#s6amt', 0.85, { d: 0.35 });
    IN(tl, '#s6tl', 0.95);
    IN(tl, '#s6src', 1.4);
    tl.fromTo('#s6cam', { scale: 1 }, { scale: 1.04, duration: 6.9, ease: 'power2.inOut' }, 0.8);
    // revenue counter: $0 -> $1.9B, lands on $2B+ with "two billion dollars"
    const amt = document.getElementById('s6amt');
    const fmt = (v) => v < 0.995 ? '$' + (Math.round(v * 100) * 10) + 'M' : '$' + (Math.floor(v * 10) / 10).toFixed(1) + 'B';
    const cnt = { v: 0 };
    tl.fromTo(cnt, { v: 0 }, { v: 2, duration: 4.95, ease: 'power2.in', onUpdate: () => { const v = cnt.v; amt.textContent = v <= 0 ? '$0' : v >= 2 ? '$2B+' : fmt(v); } }, 1.0);
    // coins drop into stacks that rise like a chart
    gsap.utils.toArray('#s6coins .cn').forEach((c, n, all) => {
      tl.fromTo(c, { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 1.0 + n * (4.75 / (all.length - 1)));
    });
    // landing
    tl.fromTo('#s6amt', { scale: 1.07, textShadow: '0 0 40px rgba(255,178,62,.8)' }, { scale: 1, textShadow: '0 0 0px rgba(255,178,62,0)', duration: 0.6, ease: 'power3.out', immediateRender: false }, 5.95);
    IN(tl, '#s6rr', 6.15);
    tl.to('#s6rule', { opacity: 1, duration: 0.3 }, 6.35);
    IN(tl, '#s6note', 6.4);`);

// ---------------- S07 The final correction (28.40 - 38.70) ----------------
const ST = [['Aarav', '#3B6EA5'], ['Meera', '#A5527A'], ['Kabir', '#4E8A5E'], ['Zoya', '#9A7B3C'], ['Dev', '#5B5FA8']];
const thumbs = `<div class="st me" style="left:14px"><div class="ring"><div class="pic" style="background:#2A3942">Y</div><b>+</b></div><span>My status</span></div>` + ST.map(([n, c], i) => `<div class="st" style="left:${120 + i * 106}px"><div class="ring"><div class="pic" style="background:${c}">${n[0]}</div></div><span>${n}</span></div>`).join('');
const CH = [['Tech Daily', 'New phones launching this week', '9:12', '3', '#2F6F8F'], ['Cricket Live', 'India need 42 runs from 30 balls', '9:30', '12', '#3F7D4E'], ['Travel Diaries', 'Top 10 beaches to visit in 2026', '8:05', '', '#8A5A3C']];
const chans = CH.map(([n, m, t, u, c], i) => `<div class="chn" style="top:${398 + i * 78}px"><div class="wa-av" style="background:${c};left:16px;top:6px;width:50px;height:50px;line-height:50px">${n[0]}</div><div class="cn1">${n}</div><div class="cn2">${m}</div><div class="cn3">${t}</div>${u ? `<div class="cn4">${u}</div>` : ''}</div>`).join('');
const NAV = [['chats', 'Chats'], ['upd', 'Updates'], ['comm', 'Communities'], ['call', 'Calls']].map(([ic, l], i) => `<div class="nav${i === 1 ? ' on' : ''}" style="left:${i * 89}px"><div class="pill">${svg(ic)}</div><span>${l}</span></div>`).join('');
const S7 = comp('s07-status-ads', 10.3, `
    #s7z { top: 396px; font-size: 104px; line-height: 108px; color: #F4F1EA; }
    #s7zt { position: relative; display: inline-block; }
    #s7strike { position: absolute; left: 0; top: 52px; width: 84%; height: 8px; border-radius: 4px; background: #38E1D3; transform-origin: 0 50%; }
    #s7out { position: absolute; left: 0; width: 1080px; justify-content: center; top: 520px; display: flex; align-items: center; gap: 16px; font: 700 44px/48px 'Inter', sans-serif; letter-spacing: .14em; color: #38E1D3; white-space: nowrap; }
    #s7out i { width: 6px; height: 46px; border-radius: 3px; background: #38E1D3; }
    #s7h { top: 404px; font-size: 64px; line-height: 72px; white-space: nowrap; }
    #s7date { left: 0; width: 1080px; text-align: center; top: 490px; color: #8E97A8; font-size: 30px; }
    #s7cam { position: absolute; inset: 0; }
    #s7ph { left: 350px; top: 640px; transform-origin: 50% 15%; }
    #s7ph .ut { position: absolute; left: 18px; top: 58px; font: 700 32px/38px 'Inter', sans-serif; color: #E9EDEF; }
    #s7ph .tic svg { position: absolute; width: 26px; height: 26px; fill: none; stroke: #AEBAC1; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    #s7ph .tic i { position: absolute; right: 22px; top: 64px; width: 5px; height: 5px; border-radius: 50%; background: #AEBAC1; box-shadow: 0 9px 0 #AEBAC1, 0 18px 0 #AEBAC1; }
    #s7ph .sec { position: absolute; left: 18px; font: 700 23px/28px 'Inter', sans-serif; color: #E9EDEF; }
    #s7ph .exp { position: absolute; right: 18px; top: 352px; font: 700 18px/22px 'Inter', sans-serif; color: #00A884; }
    #s7row { position: absolute; left: 0; top: 168px; width: 900px; height: 160px; }
    .st { position: absolute; top: 0; width: 96px; text-align: center; }
    .st .ring { position: relative; width: 84px; height: 84px; margin: 0 auto; border-radius: 50%; border: 3px solid #00A884; padding: 4px; }
    .st.me .ring { border-color: transparent; }
    .st .pic { width: 70px; height: 70px; border-radius: 50%; font: 700 28px/70px 'Inter', sans-serif; color: #fff; }
    .st .ring b { position: absolute; right: 0; bottom: 0; width: 26px; height: 26px; border-radius: 50%; background: #00A884; border: 3px solid #0B141A; font: 700 20px/20px 'Inter', sans-serif; color: #0B141A; }
    .st span { display: block; margin-top: 8px; font: 400 16px/20px 'Inter', sans-serif; color: #E9EDEF; white-space: nowrap; }
    #s7sp { position: absolute; left: 14px; top: 160px; width: 196px; height: 150px; border-radius: 18px; background: linear-gradient(150deg, #FFB23E 0%, #C46A2B 55%, #5a2d1a 100%); border: 3px solid #38E1D3; overflow: visible; }
    #s7sp .bx { position: absolute; left: 22px; top: 20px; width: 62px; height: 52px; border-radius: 6px; background: linear-gradient(180deg, #E3BA86, #B98C5A); box-shadow: 0 6px 12px rgba(0,0,0,.35); }
    #s7sp .sl { position: absolute; left: 0; right: 0; bottom: 0; height: 60px; padding: 8px 12px; border-radius: 0 0 15px 15px; background: rgba(11,20,26,.82); }
    #s7sp .sl b { display: block; font: 700 18px/22px 'Inter', sans-serif; color: #fff; }
    #s7sp .sl i { display: block; font: 400 15px/20px 'Inter', sans-serif; font-style: normal; color: #38E1D3; }
    #s7sp .tag { position: absolute; right: 10px; top: 10px; padding: 3px 8px; border-radius: 8px; background: rgba(11,20,26,.75); font: 700 14px/18px 'Inter', sans-serif; color: #E9EDEF; }
    .chn { position: absolute; left: 0; right: 0; height: 64px; }
    .cn1 { position: absolute; left: 80px; top: 6px; font: 700 19px/24px 'Inter', sans-serif; color: #E9EDEF; white-space: nowrap; }
    .cn2 { position: absolute; left: 80px; top: 32px; width: 200px; font: 400 16px/20px 'Inter', sans-serif; color: #8696A0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cn3 { position: absolute; right: 16px; top: 8px; font: 400 14px/18px 'Inter', sans-serif; color: #00A884; }
    .cn4 { position: absolute; right: 16px; top: 32px; min-width: 24px; height: 24px; padding: 0 6px; border-radius: 12px; background: #00A884; font: 700 14px/24px 'Inter', sans-serif; color: #0B141A; text-align: center; }
    #s7tab { position: absolute; left: 0; right: 0; bottom: 0; height: 100px; background: #0B141A; border-top: 1px solid #1F2C34; }
    .nav { position: absolute; top: 12px; width: 89px; text-align: center; }
    .nav .pill { width: 60px; height: 34px; margin: 0 auto; border-radius: 17px; position: relative; }
    .nav.on .pill { background: #103529; }
    .nav svg { position: absolute; left: 17px; top: 4px; width: 26px; height: 26px; fill: none; stroke: #AEBAC1; stroke-width: 2.1; stroke-linecap: round; stroke-linejoin: round; }
    .nav.on svg { stroke: #E9EDEF; }
    .nav span { display: block; margin-top: 6px; font: 400 14px/18px 'Inter', sans-serif; color: #AEBAC1; }
    .nav.on span { font-weight: 700; color: #E9EDEF; }
    #s7lock { position: absolute; left: -12px; top: -12px; right: -12px; bottom: -12px; }
    #s7lock .cm { width: 30px; height: 30px; }
    #s7lab { left: 0; width: 1080px; text-align: center; top: 536px; font-size: 28px; }
    #s7lab span { background: rgba(20,24,31,.9); border: 2px solid #2A3140; border-radius: 26px; padding: 8px 22px; color: #8E97A8; display: inline-block; }
    #s7wm { position: absolute; left: 0; width: 1080px; justify-content: center; top: 318px; display: flex; align-items: center; gap: 18px; }
    #s7wm .mk { position: relative; width: 40px; height: 40px; border: 6px solid #F4F1EA; border-radius: 6px; }
    #s7wm .mk i { position: absolute; right: -6px; top: -6px; width: 14px; height: 14px; background: #38E1D3; }
    #s7wm span { font: 700 32px/36px 'Outfit', sans-serif; letter-spacing: .18em; color: #F4F1EA; white-space: nowrap; }`,
`      <div class="hl" id="s7z"><span id="s7zt">&ldquo;ZERO ADS&rdquo;?<i id="s7strike"></i></span></div>
      <div id="s7out"><i></i><span>OUTDATED.</span></div>
      <div class="hl" id="s7h">${words('STATUS ADS')} <span class="w c">ANNOUNCED</span></div>
      <div class="mono" id="s7date">JUNE 2025</div>
      <div id="s7cam">
        ${waPhone('s7ph', `<div class="ut">Updates</div><div class="tic">${svg('cam', 'right:96px;top:62px')}${svg('search', 'right:52px;top:62px')}<i></i></div>
          <div class="sec" style="top:124px">Status</div>
          <div id="s7row" data-layout-allow-overflow>${thumbs}</div>
          <div id="s7sp"><div class="bx"></div><div class="tag">Ad</div><div class="sl"><b>Northline</b><i>Sponsored</i></div><div id="s7lock"><i class="cm tl"></i><i class="cm tr"></i><i class="cm bl"></i><i class="cm br"></i></div></div>
          <div class="sec" style="top:350px">Channels</div><div class="exp">Explore</div>
          ${chans}
          <div id="s7tab">${NAV}</div>`)}
      </div>
      <div class="mono" id="s7lab"><span>UPDATES TAB · ILLUSTRATIVE INTERFACE</span></div>
      <div id="s7wm"><div class="mk"><i></i></div><span>THE MIND LOOP</span></div>`,
`    tl.set(['#s7date', '#s7sp', '#s7lock', '#s7lab', '#s7wm'], { opacity: 0 }, 0);
    tl.set('#s7strike', { scaleX: 0 }, 0);
    tl.fromTo('#s7ph', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.05);
    IN(tl, '#s7z', 0.35, { d: 0.35 });
    // "outdated" tick
    tl.to('#s7strike', { scaleX: 1, duration: 0.25, ease: 'power2.out' }, 1.1);
    tl.to('#s7z', { color: '#8E97A8', duration: 0.2 }, 1.1);
    IN(tl, '#s7out', 1.15, { d: 0.25 });
    // replaced by the announcement on "Status ads"
    OUTF(tl, ['#s7z', '#s7out'], 2.45, 0.2);
    IN(tl, '#s7h .w', 2.6, { s: 0.08 });
    IN(tl, '#s7date', 2.95);
    // push toward the Updates tab; a sponsored card joins the status row
    tl.to('#s7ph', { scale: 1.22, duration: 0.9, ease: 'power2.inOut' }, 4.1);
    tl.to('#s7row', { x: 212, duration: 0.5, ease: 'power2.inOut' }, 4.6);
    tl.fromTo('#s7sp', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.45, ease: 'expo.out' }, 4.75);
    IN(tl, '#s7lab', 5.2);
    // lock onto the sponsored card on "you might soon start seeing ads"
    tl.fromTo('#s7lock', { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)' }, 7.45);
    // small Mind Loop wordmark in the final half-second
    IN(tl, '#s7wm', 9.8, { d: 0.3 });`);

const files = { 's01-contradiction': S1, 's02-messages': S2, 's03-delivery': S3, 's04-who-pays': S4, 's05-businesses-pay': S5, 's06-evidence': S6, 's07-status-ads': S7 };
for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n + '.html'), c);
console.log('wrote', Object.keys(files).join(', '));
