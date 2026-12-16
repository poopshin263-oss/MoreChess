/* The opponents. Pokpong is fourteen, with choppy black hair, thick brows and a navy polo with a striped collar. Hobbes has a straight fringe, thin
   glasses that keep sliding down his nose, and one eyebrow that is nearly always up. Shin has a heavy, uneven fringe of soft black hair, big dark eyes, a small
   smile and a black t-shirt with a doodle on it. All are drawn flat and with as little as possible, a few clean shapes
   in two tones, because what counts is how they move. They sit behind the board, so no arms show: only Shin lifts one hand now and then, to scratch his
   head when he has spotted something.
   All of a figure is a list of numbers: how far each eye is open and how it bends when it closes, the corners of the mouth, where the head is and which way it
   leans, both hands, even how far the hair trails behind. A mood is one such list. A short act, a wave or a nod, is a function that changes some of the
   numbers while it lasts. Between the list he is at and the list he wants to be at there is a spring for every number, so he can be interrupted at any
   moment, by anything, and still never jumps.
   Put one anywhere with an element that has `data-m="idle"` (and `data-who="hobbes"`) and `Pok.svg('idle', 'hobbes')` inside; `Pok.mood(el, name)` changes
   his mind. */
const Pok = (() => {
  const f = x => Math.round(x * 100) / 100, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, exp = Math.exp;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, soft = t => (t = clamp(t), t * t * (3 - 2 * t)), part = (l, a, b) => soft((l - a) / (b - a));
  // There and back again: 0 before `a`, 1 between `b` and `c`, 0 after `d`.
  const span = (l, a, b, c, d) => part(l, a, b) * (1 - part(l, c, d));
  const SKIN = '#f4be92', SHADE = '#df9a6b', HAIR = '#2b2433', SHEEN = '#4a3f58', EYE = '#2a1c22', IN = '#76282a', NAVY = '#2f3d8c', DEEP = '#243072', PALE = '#eef5ff', SKY = '#86b9f7';

  /* ---------- the numbers ----------
     ol or: how far the eyes are open      sl sr: how they bend when they are shut, up for a smile, down for sleep      w: bigger eyes      ix: cross-eyed
     star: stars for eyes      bl br: brows up (-) or down      al ar: their inner ends down (+) or up      arch: how bent they are
     mx my mw: middle and half width of the mouth      kl kr: its corners      u o: upper and lower lip, as the pull of the curve between them
     sk: wavy      a: how square      tf: teeth      tg: tongue inside      to tx: tongue outside, and where      jaw: chin down      ck: cheeks full of air
     bh: red cheeks      te: a tear      dr: a drop of sweat      zz nt sp: sleep, notes and sparkles around him
     hx hy hr hz: head      yw: which way it is turned      by bn: body      jy sq: all of him, up and squashed
     lx ly lq rx ry rq: hands, on the left and the right of the picture      fl fr: which hand it is, see HANDS      tu ts: tuft of hair
     gl gs: how far the glasses have slid down, and the light that runs over them */
  const BASE = { ol: 1, or: 1, sl: 1, sr: 1, w: 1, ix: 0, star: 0, bl: 0, br: 0, al: 0, ar: 0, arch: 0.5, mx: 80, my: 113, mw: 10.5, kl: -2, kr: -3, u: 4.6, o: 4.6, sk: 0, a: 0.55, tf: 0, tg: 0, to: 0, tx: 0, jaw: 0, ck: 0, bh: 0,
    te: 0, dr: 0, zz: 0, nt: 0, sp: 0, hx: 0, hy: 0, hr: 0, hz: 1, yw: 0, by: 0, bn: 0, jy: 0, sq: 0, lx: 18, ly: 214, lq: 0, rx: 142, ry: 214, rq: 0, tu: 0, ts: 1, gl: 0, gs: 0 };
  const GRIN = { mw: 13.5, kl: -4.4, kr: -4.8, u: -0.6, o: 16.5, a: 0.62, tf: 0.34, tg: 0.46, jaw: 0.8 };
  const O = { mw: 5, kl: 0, kr: 0, u: -7.5, o: 8.5, a: 1.02, tf: 0, tg: 0.3, jaw: 0.9 };
  const SHUT = { ol: 0, or: 0, sl: 1, sr: 1 };
  const FACES = {
    idle: {},
    think: { ol: 0.82, or: 0.96, bl: 2, al: 8, br: -4.5, ar: -3, arch: 0.6, mx: 82.5, mw: 6, kl: 0.8, kr: -1.6, u: 1.2, o: 1.2, rx: 106, ry: 137, rq: -26, hr: 3, yw: 0.12 },
    joy: { ...SHUT, ...GRIN, mw: 15, o: 20, bl: -5, br: -5, arch: 1, my: 111, jaw: 1.2, bh: 1, lx: 18, ly: 116, lq: -10, rx: 142, ry: 116, rq: 10, hy: -2 },
    smirk: { ol: 0.6, or: 0.78, sl: 0.25, sr: 0.2, bl: 1, al: 4, br: -6, ar: -4, arch: 0.95, mx: 82, mw: 12, kl: -0.6, kr: -6.2, u: 4.2, o: 8.8, sk: -1, tf: 0.9, bh: 0.5, hr: 6, hx: 1, hy: -3, yw: 0.2 },
    pout: { ol: 0.78, or: 0.78, bl: 3.5, br: 3.5, al: 14, ar: 14, arch: 0.2, my: 115, mw: 4.6, kl: 2.2, kr: 2.2, u: -2.4, o: -2.4, ck: 1, bh: 0.8, hr: -6, hy: 4, yw: -0.45 },
    wow: { w: 1.24, bl: -7, br: -7, arch: 1.2, my: 114.5, ...O, hy: -2, dr: 1, lx: 37, ly: 121, lq: 14, rx: 123, ry: 121, rq: -14, fl: 'open', fr: 'open', ts: 1.2 },
    sad: { ol: 0.8, or: 0.8, w: 1.06, te: 1, bl: -1.5, br: -1.5, al: -18, ar: -18, arch: 0.3, my: 116, mw: 7.4, kl: 3.2, kr: 3.4, u: -4, o: -1.8, sk: 0.8, hr: 6, hy: 6, by: 5, tu: 46, ts: 0.85 },
    cheer: { ...GRIN, bl: -4.5, br: -4.5, arch: 0.8, my: 111, bh: 0.5, hr: -4 },
    proud: { ...SHUT, bl: -4, br: -4, arch: 0.9, mw: 11.5, kl: -3.4, kr: -3.4, u: 6, o: 6, bh: 0.7, sp: 1, hr: -6, hy: -5 },
    shy: { ol: 0.86, or: 0.86, bl: -3, br: -3, al: -11, ar: -11, my: 114, mw: 7, kl: 0.8, kr: -2.4, u: 2.2, o: 2.2, sk: 2.2, bh: 1, hr: 7, hy: 2, yw: -0.5, rx: 139, ry: 117, rq: -16, fr: 'open' },
    star: { ...GRIN, mw: 14, o: 18, w: 1.1, star: 1, bl: -6, br: -6, arch: 1, my: 111, bh: 0.9, sp: 1, lx: 58, ly: 141, lq: 18, rx: 102, ry: 141, rq: -18, hy: -2 },
    focus: { ol: 0.8, or: 0.8, bl: 4, br: 4, al: 11, ar: 11, arch: 0.2, my: 113.5, mw: 7.5, kl: 0.4, kr: -1, u: 0.4, o: 0.4, to: 0.45, tx: 4.4, dr: 0.7, hy: 3, hz: 1.05, rx: 112, ry: 141, rq: -20 },
    sleepy: { ol: 0, or: 0, sl: -0.7, sr: -0.7, bl: -1, br: -1, al: -5, ar: -5, ...O, my: 114.5, mw: 3.4, u: -3, o: 4.4, jaw: 0.4, zz: 1, hr: 7, hy: 5, tu: 10 },
    giggle: { ...SHUT, ...GRIN, mw: 10, kl: -3.2, kr: -3.2, u: 0, o: 12, bl: -4, br: -4, arch: 0.9, my: 112, jaw: 0.4, bh: 0.9, hr: 5, hy: 2, rx: 92, ry: 130, rq: -24 },
    // Out comes the tongue, one eye squeezed shut. Just because he can.
    silly: { ...GRIN, mw: 14, u: 0, o: 14, tf: 0.4, tg: 0, to: 1, tx: 2.5, or: 0, w: 1.12, ix: 1.6, bl: -5.5, br: 2, al: -4, ar: 8, arch: 0.9, my: 110.5, bh: 0.7, lx: 19, ly: 82, lq: -22, rx: 141, ry: 82, rq: 22, fl: 'open', fr: 'open' }
  };
  for (const k in FACES) FACES[k] = Object.assign({ fl: 'fist', fr: 'fist' }, BASE, FACES[k]);
  // Hobbes pulls the same faces in his own way: at rest one brow is up and his mouth is pressed into half a smile.
  const HOB = {}; for (const k in FACES) HOB[k] = { ...FACES[k] };
  const own = (k, o) => Object.assign(HOB[k], o);
  own('idle', { ol: 0.9, or: 0.96, bl: 1.6, al: 3, br: -7.5, ar: -2, arch: 0.75, mx: 81, mw: 10.5, kl: -0.6, kr: -4.4, u: 2.6, o: 2.6, sk: -0.6, hr: 2.5 });
  own('think', { bl: 3, al: 10, br: -7, ar: -2, mx: 83, rx: 108, ry: 138, hr: 5 });
  own('smirk', { ol: 0.62, or: 0.76, sl: 0.2, sr: 0.2, bl: 2.4, al: 6, br: -9, ar: -3, mw: 13, kl: -0.8, kr: -7.4, u: 3.6, o: 5, tf: 0, sk: -0.8, hr: 8, gl: -1 });
  own('cheer', { mw: 12.5, kl: -2.4, kr: -5.6, u: 1, o: 13, br: -8, bl: -2, hr: -5 });
  own('joy', { mw: 16, o: 21, lx: 22, ly: 108, rx: 138, ry: 108, hy: -4 });
  own('wow', { gl: 6, w: 1.2, fl: 'fist', fr: 'open' }); own('sad', { gl: 4.5, tu: 20 }); own('pout', { br: -1, ar: 6, bl: 4.5, gl: 2 }); own('focus', { gl: 1.5, to: 0, bl: 4.5, br: 1, hz: 1.07 });
  // Shin is calm and kind: at rest his eyes are soft and a small smile stays on his face. His big feelings are a size smaller than the others'.
  const SHIN = {}; for (const k in FACES) SHIN[k] = { ...FACES[k] };
  const mild = (k, o) => Object.assign(SHIN[k], o);
  mild('idle', { ol: 0.9, or: 0.9, sl: 0.6, sr: 0.6, bl: -1.5, br: -1.5, al: -3, ar: -3, arch: 0.6, mw: 8.5, kl: -2.8, kr: -2.8, u: 3.4, o: 5.4, bh: 0.35, hr: -2 });
  mild('think', { ol: 0.86, or: 0.86, bl: 1, al: 4, br: -0.5, ar: 1, mx: 81, mw: 6, kl: 0, kr: -1, u: 1.6, o: 1.6, hr: 2 });
  mild('cheer', { mw: 11.5, o: 12, kl: -3.4, kr: -3.4, u: 1.5, tf: 0.25, tg: 0.3, bl: -3, br: -3, bh: 0.6, hr: -2 });
  mild('smirk', { ol: 0.72, or: 0.72, sl: 0.5, sr: 0.5, bl: -1, br: -2, al: -2, ar: 0, arch: 0.7, mx: 81, mw: 10, kl: -3, kr: -4, u: 4, o: 6.5, tf: 0, sk: 0, bh: 0.6, hr: 4, hx: 0, hy: -1, yw: 0.1 });
  mild('proud', { mw: 9, kl: -3, kr: -3, u: 5, o: 5, bh: 0.7, sp: 0.8, hr: -3, hy: -2 });
  mild('wow', { w: 1.12, bl: -5, br: -5, mw: 4, u: -5, o: 6, dr: 0, lx: 18, ly: 214, rx: 142, ry: 214, fl: 'fist', fr: 'fist' });
  mild('joy', { mw: 12.5, o: 15, lx: 18, ly: 214, rx: 142, ry: 214 });
  /* He never sulks and never gloats. Where the others pout or smirk, he gives a small, tricky smile instead: eyes half shut and sliding to one side, one
     brow up, the corners of his mouth curling. Cute, and a little sus. */
  const SUS = { ol: 0.6, or: 0.68, sl: 0.62, sr: 0.62, w: 1, bl: -2.6, br: 0.6, al: -3, ar: 2.4, arch: 0.75, mx: 81.5, my: 112.5, mw: 9.6, kl: -3.9, kr: -4.8, u: 3.4, o: 5.4, sk: -0.5, a: 0.6, tf: 0, tg: 0, ck: 0, bh: 0.8, hx: 0, hy: 0, hr: 6, yw: 0.16 };
  mild('smirk', SUS);
  mild('pout', { ...SUS, ol: 0.66, or: 0.66, br: -0.4, mw: 8.4, kl: -3, kr: -3.8, u: 3, o: 4.4, hr: -5, yw: -0.2 });
  // Shin has one arm, and it only comes up to scratch his head. Everything else he does with his face.
  for (const k in SHIN) Object.assign(SHIN[k], { lx: 18, ly: 214, lq: 0, rx: 142, ry: 214, rq: 0, fl: 'fist', fr: 'fist' });
  const SETS = { pokpong: FACES, hobbes: HOB, shin: SHIN };

  // What keeps going while a mood lasts. `l` are the milliseconds since it began; the numbers may be changed in place.
  const hopping = (l, n, T, h) => l < n * T ? -h * abs(sin(l / T * PI)) * (1 - 0.18 * Math.floor(l / T)) : 0, landing = (l, n, T) => l < n * T + 120 && l > 60 ? exp(-((l % T) / 55)) * 0.09 : 0;
  const LIVE = {
    idle(p, l) { p.hr += sin(l / 1900) * 1.6 + sin(l / 3100 + 1) * 1; p.hx += sin(l / 2600) * 0.9; },
    think(p, l) { p.hr += sin(l / 900) * 4; p.yw += sin(l / 1300) * 0.12; p.ry += sin(l / 450) * 0.8; },
    joy(p, l) { const T = 400; p.jy += hopping(l, 3, T, 19); p.sq += landing(l, 3, T); const s = sin(l / (l < 1200 ? 127 : 190)), e = l < 1200 ? 1 : 0.5; p.ly += s * -5 * e; p.ry += s * 5 * e; p.hr += sin(l / 240) * 4 * e; p.o += sin(l / 80) * 1.4; },
    smirk(p, l) { p.hr += sin(l / 700) * 1.6; },
    pout(p, l) { const h = span(l % 3400, 500, 800, 1000, 1500); p.hy += -4 * h; p.ck += 0.35 * h; p.by += -2 * h; },
    wow(p, l) { p.hx += sin(l / 26) * 0.7 * exp(-l / 900); p.hy += -7 * exp(-l / 260); },
    sad(p, l) { p.hr += sin(l / 900) * 2; p.hy += sin(l / 620) * 1.2; },
    cheer(p, l) { p.jy += hopping(l, 2, 340, 9); p.hr += sin(l / 520) * 2; },
    proud(p, l) { p.hr += sin(l / 800) * 1.4; },
    shy(p, l) { p.hr += sin(l / 600) * 2; p.ry += sin(l / 110) * 2; p.rq += sin(l / 110) * 5; },
    star(p, l) { p.jy += hopping(l, 4, 330, 9); p.hr += sin(l / 330) * 3; },
    focus(p, l) { p.hy += sin(l / 500) * 0.8; },
    sleepy(p, l) { const u = (l % 4400) / 4400; p.hr += -5 + 9 * part(u, 0, 0.62) * (1 - part(u, 0.64, 0.72)); p.hy += -4 + 9 * part(u, 0, 0.62) * (1 - part(u, 0.64, 0.72)); const b = sin(u * PI * 4); p.mw += b * 0.7; p.o += b * 1.2; p.u -= b * 0.7; },
    giggle(p, l) { const s = sin(l / 34) * (l < 1500 ? 1 : 0.4); p.by += s * 1.6; p.hy += s * 1.6; },
    silly(p, l) { p.hr += sin(l / 150) * 7; const s = sin(l / 70) * 9; p.lq += s; p.rq -= s; }
  };

  // What is different when it is Hobbes. He leans, he bobs, and his glasses slide until he pushes them up again.
  const LIVE2 = {
    idle(p, l) { p.hr += sin(l / 1050) * 2.6 + sin(l / 1700 + 1) * 1.4; p.hx += sin(l / 1300) * 1.8; p.bn += sin(l / 1300 + 0.4) * 0.9; const u = l % 4200; p.by -= span(u, 300, 500, 1900, 2200) * abs(sin(l / 118)) * 1.7; p.gl += 2.6 * soft((l % 9000) / 8000); },
    think(p, l) { p.hr += sin(l / 560) * 5; p.yw += sin(l / 700) * 0.2; p.ry += sin(l / 150) * 1.8; p.by -= abs(sin(l / 120)) * 1; },
    smirk(p, l) { p.hr += sin(l / 480) * 2.2; p.br += -2 * abs(sin(l / 260)) * span(l, 0, 200, 1400, 1900); },
    cheer(p, l) { p.jy += hopping(l, 4, 280, 11); p.sq += landing(l, 4, 280); p.hr += sin(l / 330) * 3; }
  };
  // What is different when it is Shin. Everything is slower and smaller: a soft sway, one small hop for joy.
  const LIVE3 = {
    idle(p, l) { p.hr += sin(l / 2600) * 1.8 + sin(l / 4100 + 1) * 0.8; p.hx += sin(l / 3400) * 0.7; p.bn += sin(l / 3400 + 0.4) * 0.5; },
    joy(p, l) { p.jy += hopping(l, 2, 420, 8); p.sq += landing(l, 2, 420) * 0.6; p.hr += sin(l / 380) * 2; },
    cheer(p, l) { p.jy += hopping(l, 1, 360, 5); p.hr += sin(l / 700) * 1.6; },
    star(p, l) { p.jy += hopping(l, 2, 360, 6); p.hr += sin(l / 450) * 2; },
    // The sus smile: his eyes slide to one side, then the other, while his head rocks a little.
    smirk(p, l) { p.gxx = 3.6 * sin(l / 820); p.gyy = 0.8; p.hr += sin(l / 820) * 2.2; p.br += -1.2 * abs(sin(l / 410)); },
    pout(p, l) { p.gxx = -3 * sin(l / 950 + 0.6); p.hr += sin(l / 950) * 1.8; }
  };
  const LIFE = { pokpong: LIVE, hobbes: { ...LIVE, ...LIVE2 }, shin: { ...LIVE, ...LIVE3 } };

  /* Short acts: how long, which hands, and what they do to the numbers `l` milliseconds in. Where a hand comes up it comes from below the picture. */
  const up = (p, k, v, x, y, q) => { p[k + 'x'] = mix(p[k + 'x'], x, v); p[k + 'y'] = mix(p[k + 'y'], y, v); p[k + 'q'] = mix(p[k + 'q'], q, v); };
  const to = (p, v, o) => { for (const k in o) p[k] = mix(p[k], o[k], v); };
  const SMILE = { ol: 0, or: 0, sl: 1, sr: 1, mw: 11.5, kl: -3.6, kr: -3.6, u: 6, o: 6, bh: 0.7 };
  const DO = {
    /* He got something. He looks down at what he has done, his chin comes up, one brow after the other, then he leans in close with the grin of somebody who
       has planned this for hours, and then he cannot hold it and laughs out loud. */
    smirk: [2150, { fr: 'fist' }, (p, l) => {
      const down = span(l, 0, 110, 200, 330), chin = span(l, 210, 420, 760, 960), near = span(l, 800, 1020, 1240, 1400), ha = span(l, 1290, 1420, 1900, 2140);
      to(p, down, { gyy: 5, hy: 6, hr: 2, bl: 2, br: 2, kl: -1, kr: -2, u: 3, o: 3, tf: 0, mw: 8 });
      to(p, chin, { ol: 0.55, or: 0.55, hy: -7, hr: -5, yw: -0.25, mw: 11, kl: -2.4, kr: -5.5, u: 4.6, o: 4.6, tf: 0, bl: -2 - 5 * abs(sin(l / 95)), br: -2 - 5 * abs(cos(l / 95)), al: 0, ar: 0 });
      to(p, near, { ol: 0.5, or: 0.5, hz: 1.13, hy: 5, hr: 7, yw: 0.1, mw: 13, kl: -4, kr: -6.4, u: 5.6, o: 5.6, tf: 0, bl: -1, br: -7, al: 4 });
      to(p, ha, { ...GRIN, ol: 0, or: 0, mw: 15.5, o: 20, my: 110.5, bl: -6, br: -6, al: 0, ar: 0, hz: 1, hy: -5, hr: -4, jaw: 1.3, bh: 1 });
      p.hy += ha * sin(l / 33) * 2; p.by += ha * sin(l / 33) * 2; up(p, 'r', span(l, 1260, 1440, 1800, 2080), 138, 122 - abs(sin(l / 80)) * 8, 8);
    }],
    tilt: [1300, 0, (p, l) => { const v = span(l, 0, 300, 850, 1250); p.hr += -11 * v; to(p, v, { bl: -4, br: 1 }); }],
    brows: [760, 0, (p, l) => { const v = abs(sin(clamp(l / 640) * PI * 2)); p.bl -= 7 * v; p.br -= 7 * v; p.hy -= 2 * v; }],
    ruffle: [1600, { fr: 'open' }, (p, l) => { const v = span(l, 60, 360, 1120, 1480), s = sin(l / 62); up(p, 'r', v, 112 + s * 8, 32, -17 + s * 8); to(p, v, SMILE); p.hr += v * (-6 + s * 1.6); p.hy += v * 3; p.tu += v * s * 26; }],
    peek: [1400, 0, (p, l) => { const v = span(l, 0, 260, 980, 1300); to(p, v, { w: 1.12, bl: -4, br: -4, hz: 1.12, hy: 9 }); p.yw += v * sin(l / 220) * 0.35; }],
    sway: [1600, 0, (p, l) => { const v = span(l, 0, 250, 1300, 1600), s = sin(l / 255); p.bn += v * s * 2.4; p.hr += v * s * -5; p.hx += v * s * 4; }],
    tap: [1000, 0, (p, l) => { p.ry -= span(l, 0, 60, 800, 1000) * abs(sin(l / 105)) * 6; }],
    perk: [560, 0, (p, l) => { const v = span(l, 0, 90, 260, 520); to(p, v, { ol: 1, or: 1, w: 1.14, bl: -6, br: -6 }); p.hy -= 7 * v; }],
    wave: [1900, { fr: 'open' }, (p, l) => { const v = span(l, 0, 280, 1480, 1860); up(p, 'r', v, 143, 109, 4 + sin((l - 200) / 92) * 21 * part(l, 180, 380)); to(p, span(l, 0, 200, 1500, 1850), { ...GRIN, my: 111, bl: -5, br: -5, bh: 0.5 }); p.hr += v * -7; }],
    nod: [760, 0, (p, l) => { const v = span(l, 0, 80, 560, 740); p.hy += v * (sin(l / 92) * 5.5 + 1); to(p, v, { ol: 0.6, or: 0.6 }); }],
    shake: [900, 0, (p, l) => { const v = span(l, 0, 90, 620, 880), s = sin(l / 78); p.yw += v * s * 0.8; p.hx += v * s * 2; p.hr += v * s * -2; }],
    wink: [760, 0, (p, l) => { const v = span(l, 0, 110, 440, 700); to(p, v, { or: 0, sr: 1, br: 1, bl: -6, mw: 12, kl: -2, kr: -6, u: 4.2, o: 8.5, tf: 0.9 }); p.hr += 7 * v; }],
    hum: [3000, 0, (p, l) => { const v = span(l, 0, 250, 2600, 3000), s = sin(l / 160); to(p, v, { ...SMILE, mw: 5, kl: -0.6, kr: -0.6, u: 0, o: 4.5 + 1.5 * sin(l / 230), a: 0.9, nt: 1 }); p.hr += v * s * 7; p.hy += v * abs(s) * 2; p.bn += v * s * -1.4; }],
    // A pawn goes up, turns over once and lands in his hand again; he follows it with his eyes.
    toss: [1900, { fr: 'open' }, (p, l) => { const v = span(l, 0, 340, 1480, 1880), air = clamp((l - 620) / 640), dip = exp(-Math.pow((l - 560) / 70, 2)) * 7 + exp(-Math.pow((l - 1300) / 70, 2)) * 8 - exp(-Math.pow((l - 660) / 60, 2)) * 8; up(p, 'r', v, 142, 124 + dip, 0); p.pawn = v > 0.02 ? 1 : 0; p.py = -sin(air * PI) * 62; p.pr = air * 360; to(p, v, { w: 1.06, bl: -3, br: -3, yw: 0.4, gxx: 4, gyy: air > 0 && air < 1 ? -4.5 * sin(air * PI) + 1 : 2, hr: 2 - 4 * sin(air * PI) }); to(p, span(l, 1300, 1420, 1650, 1880), SMILE); }],
    stretch: [2000, { fl: 'fist', fr: 'fist' }, (p, l) => { const v = span(l, 60, 620, 1200, 1800), t = span(l, 620, 760, 1150, 1300) * sin(l / 24) * 0.6; up(p, 'l', v, 8 + t, 88, -15); up(p, 'r', v, 152 + t, 88, 15); to(p, v, { ol: 0, or: 0, sl: 0.3, sr: 0.3, bl: -3, br: -3, mw: 7, kl: -2, kr: -2, u: 2.2, o: 2.2, hy: -4, sq: -0.035 }); }],
    peace: [1800, { fr: 'peace' }, (p, l) => { const v = span(l, 0, 320, 1380, 1780); up(p, 'r', v, 141, 113, -6); to(p, v, { ...GRIN, or: 0, bl: -6, br: 1, my: 111, bh: 0.6 }); p.hr += 8 * v; }],
    thumbs: [1700, { fr: 'thumb' }, (p, l) => { const v = span(l, 0, 300, 1300, 1680); up(p, 'r', v, 135, 121 - 6 * span(l, 300, 420, 480, 640), 4); to(p, v, { ...GRIN, bl: -5, br: -5, my: 111, bh: 0.5 }); p.hy += span(l, 420, 520, 560, 700) * 4; }],
    // Hmm... and then he has it: the hand goes down, his eyes go wide and a little smile comes up.
    scratch: [1750, { fr: 'point' }, (p, l) => { const v = span(l, 0, 300, 1120, 1480), s = sin(l / 55), aha = span(l, 1260, 1400, 1560, 1750); up(p, 'r', v, 137 + s * 2.5, 75 + s * 2.5, -9 + s * 6); to(p, v, { or: 0.7, bl: -3, br: 3, ar: 8, mw: 6, kl: 1.4, kr: -1.6, u: 1, o: 1, mx: 82 }); p.hr += -7 * v; to(p, aha, { ol: 1, or: 1, w: 1.1, bl: -5, br: -5, al: 0, ar: 0, mw: 9, kl: -3.6, kr: -3.6, u: 3.4, o: 5.6, bh: 0.6 }); p.hy -= aha * 3; }],
    yawn: [2500, { fr: 'open' }, (p, l) => { const v = span(l, 100, 620, 1500, 2100); up(p, 'r', span(l, 350, 800, 1450, 2000), 112, 136, -34); to(p, v, { ...O, ol: 0, or: 0, sl: -0.5, sr: -0.5, mw: 8, u: -10, o: 15, jaw: 2.4, bl: -5, br: -5, al: -8, ar: -8, tg: 0.4, hy: -5, hr: -6 }); }],
    bounce: [760, 0, (p, l) => { p.jy += hopping(l, 2, 340, 9); p.sq += landing(l, 2, 340); to(p, span(l, 0, 80, 500, 740), { bl: -4, br: -4 }); }],
    goof: [2000, { fl: 'open', fr: 'open' }, (p, l) => { const v = span(l, 0, 300, 1600, 1980), s = sin(l / 70) * 9; to(p, v, { ...FACES.silly }); p.hr += v * sin(l / 150) * 7; p.lq += v * s; p.rq -= v * s; }],
    // Shoulders left, shoulders right, head the other way.
    dance: [2240, { fl: 'fist', fr: 'fist' }, (p, l) => { const v = span(l, 0, 260, 1880, 2220), s = sin(l / 86), c = cos(l / 43); up(p, 'l', v, 20 - s * 2, 130 + s * 9, -6); up(p, 'r', v, 140 - s * 2, 130 - s * 9, 6); to(p, v, SMILE); p.bn += v * s * 3; p.hx += v * s * 4; p.hr += v * s * -6; p.jy += v * (c - 1) * 1.5; }],
    // One finger to the glasses, and a light runs over them.
    glasses: [1150, { fr: 'point' }, (p, l) => { const v = span(l, 0, 250, 660, 1080), push = span(l, 270, 350, 560, 700); up(p, 'r', v, 101, 109 - push * 4, 3); p.gl = mix(p.gl, -2.2, part(l, 290, 370)); p.gs = part(l, 330, 780); p.hy -= push * 3; p.hr -= v * 4; to(p, v, { bl: -1, br: -6, ol: 0.7, or: 0.7, mw: 9, kl: -1, kr: -4, u: 2.6, o: 2.6 }); }],
    // Both hands talk along.
    explain: [1900, { fl: 'open', fr: 'point' }, (p, l) => { const v = span(l, 0, 220, 1500, 1860), s = sin(l / 105), c = sin(l / 140 + 1); up(p, 'l', v, 27 + c * 5, 126 + s * 6, -14 + s * 8); up(p, 'r', v, 131 - s * 5, 120 + c * 8, 6 - c * 10); p.bl -= v * 3 * abs(c); p.br -= v * 4 * abs(s); p.hr += v * s * 4; p.hy += v * c * 2; }],
    // Two fists on the edge of the table, quick as a drum roll.
    drum: [1500, { fl: 'fist', fr: 'fist' }, (p, l) => { const v = span(l, 0, 220, 1180, 1460), s = sin(l / 44); up(p, 'l', v, 48, 150 + Math.max(0, s) * -9, 8); up(p, 'r', v, 112, 150 + Math.max(0, -s) * -9, -8); p.hy += v * abs(sin(l / 88)) * 3; p.hr += v * sin(l / 176) * 4; to(p, v, { bl: -2, br: -6 }); }],
    // Left. Right. Anything going on? No? Good.
    scan: [1050, 0, (p, l) => { const a = span(l, 0, 110, 330, 420), b = span(l, 400, 520, 760, 1000); p.yw += -0.95 * a + 0.95 * b; p.hx += -4 * a + 4 * b; to(p, Math.max(a, b), { w: 1.1, bl: -5, br: -5, ol: 1, or: 1 }); p.gxx = (p.gxx || 0) - 5 * a + 5 * b; }],
    pump: [820, { fr: 'fist' }, (p, l) => { const v = span(l, 0, 180, 480, 800); up(p, 'r', v, 137, 112 + span(l, 190, 300, 340, 520) * 17, 4); to(p, v, { ol: 0, or: 0, sl: 0.6, sr: 0.6, mw: 12, kl: -3, kr: -5, u: 0, o: 11, tf: 0.5, bl: 2, br: 2, al: 6, ar: 6 }); p.hy += span(l, 190, 300, 340, 520) * 6; }],
    flinch: [460, 0, (p, l) => { const v = span(l, 0, 50, 160, 440); to(p, v, { ol: 0.1, or: 0.1, sl: 0.2, sr: 0.2, al: 9, ar: 9, bl: 3, br: 3, mw: 8, kl: 1.5, kr: 1.5, u: -1, o: 5, tf: 1 }); p.hx -= 6 * v; p.hr -= 6 * v; }]
  };
  const ACTS = Object.keys(DO).filter(k => k !== 'flinch');

  /* ---------- the shapes that belong to a list of numbers ---------- */
  function shapes(p, who) {
    const d = {}, j = p.jaw * 3, c = p.ck * 4.5;
    d.skin = `M40 79C40 53 55 41 80 41S120 53 120 79C120 ${f(91)} ${f(119.2 + c)} ${f(99)} ${f(115.5 + c)} ${f(107 + j * 0.3)} ${f(111 + c * 0.6)} ${f(118 + j * 0.8)} 97 ${f(130 + j)} 80 ${f(130 + j)}S${f(49 - c * 0.6)} ${f(118 + j * 0.8)} ${f(44.5 - c)} ${f(107 + j * 0.3)}C${f(40.8 - c)} 99 40 91 40 79z`;
    // His face is a little longer and runs to a narrower chin.
    if (who === 'hobbes') d.skin = `M42 77C42 52 56 40 80 40S118 52 118 77C118 ${f(90)} ${f(117 + c)} ${f(99)} ${f(112.5 + c)} ${f(108 + j * 0.3)} ${f(106.5 + c * 0.6)} ${f(120.5 + j * 0.8)} 94 ${f(132.5 + j)} 80 ${f(132.5 + j)}S${f(53.5 - c * 0.6)} ${f(120.5 + j * 0.8)} ${f(47.5 - c)} ${f(108 + j * 0.3)}C${f(43 - c)} 99 42 90 42 77z`;
    /* An eye is two curves with the same ends. Open, they bulge away from each other; shut, both run along the same arc. Nothing lies behind them, so a
       shut eye is simply a clean line. Hobbes's eyes are a little smaller, so that they always sit inside his lenses; Shin's a little bigger. */
    const z = who === 'hobbes' ? 0.86 : who === 'shin' ? 1.06 : 1;
    for (const k of ['l', 'r']) {
      const v = clamp(p['o' + k]), W = (5.1 + (1 - v) * 2.5) * (0.5 + 0.5 * p.w) * z, H = 7.2 * v * p.w * z, b = p['s' + k] * 4.6 * (1 - v) * z, e = b * 0.62, x = W * mix(0.5, 0.98, v), hi = f(-b - H * 1.333), lo = f(-b + H * 1.333 + (1 - v) * 1.3);
      d['eye' + k] = `M${f(-W)} ${f(e)}C${f(-x)} ${hi} ${f(x)} ${hi} ${f(W)} ${f(e)} ${f(x)} ${lo} ${f(-x)} ${lo} ${f(-W)} ${f(e)}z`;
      d['top' + k] = -b - H; d['low' + k] = -b + H + (1 - v);
      // The light in the eye sits just under the lid and shrinks as the lid comes down, so it is always white and always inside the eye.
      const g = Math.sqrt(clamp((v - 0.3) / 0.45)) * z;
      d['gl' + k] = `translate(${f(-W * 0.36)} ${f(-b - H + Math.max(2.6 * z, H * 0.55))}) scale(${f(g)})`;
      d['brow' + k] = `M-9 ${f(1.4 + p.arch * 1.2)}Q-1 ${f(-2 - p.arch * 3.6)} 8.5 ${f(0.6 + p.arch * 0.6)}`;
      const s = k === 'l' ? 1 : -1;
      d['bt' + k] = `translate(${f(80 - s * 18)} ${f(74.5 + p['b' + k] * (p['b' + k] < 0 ? 0.5 : 0.75))}) scale(${s} 1) rotate(${f(p['a' + k])})`;
    }
    // One curve for each lip; teeth and tongue are cut from the space between them, so they can never show outside.
    const { mx, my, mw, a } = p, L = [mx - mw, my + p.kl], R = [mx + mw, my + p.kr], X1 = mx - mw * a, X2 = mx + mw * a, hi = [my + p.u + p.sk, my + p.u - p.sk], lo = [my + p.o + p.sk, my + p.o - p.sk];
    const curve = (q, back) => back ? `C${f(X2)} ${f(q[1])} ${f(X1)} ${f(q[0])} ${f(L[0])} ${f(L[1])}` : `C${f(X1)} ${f(q[0])} ${f(X2)} ${f(q[1])} ${f(R[0])} ${f(R[1])}`, mixed = t => [hi[0] + (lo[0] - hi[0]) * t, hi[1] + (lo[1] - hi[1]) * t], start = `M${f(L[0])} ${f(L[1])}`;
    d.mouth = start + curve(hi) + curve(lo, true) + 'z';
    d.teeth = p.tf < 0.02 || p.o - p.u < 1 ? 'M80 110z' : start + curve(mixed(0.04)) + curve(mixed(Math.max(0.04, p.tf)), true) + 'z';
    const on = t => { const v = 1 - t, g = (q0, q1, q2, q3) => v * v * v * q0 + 3 * v * v * t * q1 + 3 * v * t * t * q2 + t * t * t * q3; return [g(L[0], X1, X2, R[0]), g(L[1], lo[0], lo[1], R[1])]; };
    const gap = Math.max(0, (p.o - p.u) * 0.75), [ax, ay] = on(0.2), [bx, by] = on(0.8), [, low] = on(0.5), th = gap * p.tg;
    d.tongue = gap < 1 ? 'M80 110z' : `M${f(ax)} ${f(ay)}C${f(ax + (bx - ax) * 0.22)} ${f(low - th * 1.25)} ${f(bx - (bx - ax) * 0.22)} ${f(low - th * 1.25)} ${f(bx)} ${f(by)} ${f(bx - (bx - ax) * 0.2)} ${f(low + 0.4)} ${f(ax + (bx - ax) * 0.2)} ${f(low + 0.4)} ${f(ax)} ${f(ay)}z`;
    const [qx, qy] = on(clamp(0.5 + p.tx / (2 * mw), 0.1, 0.9));
    d.out = `translate(${f(qx)} ${f(qy - 1.5)}) rotate(${f(-p.tx * 1.6)}) scale(${f(0.55 + 0.45 * p.to)} ${f(Math.max(0.001, p.to))})`;
    return d;
  }

  /* ---------- the drawing ---------- */
  const STAR = 'M0-8.600l2.5 5.3 5.8.700-4.3 4 1.1 5.800L0 4.300l-5.1 2.9 1.1-5.8-4.3-4 5.8-.7z';
  const defs = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(LOOKS).map(([who, L]) => `<linearGradient id="pk-skin-${who}" gradientUnits="userSpaceOnUse" x1="52" y1="44" x2="112" y2="128"><stop stop-color="${L.light}"/><stop offset=".55" stop-color="${L.skin}"/><stop offset="1" stop-color="${L.low}"/></linearGradient><clipPath id="pk-face-${who}"><path d="${shapes(BASE, who).skin}"/></clipPath>`).join('')}</svg>`;
  // Hands: a soft shadow below, the hand in one colour, and as few lines as it takes.
  const rods = (list, w, c) => list.map(([a, b, x, y]) => `<path d="M${a} ${b}L${x} ${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('');
  const PALM = 'M-9.5 2C-10-5-6-8.5 0-8.500S10-5 9.5 2C9.2 9 6 12.5 0 12.500S-9.2 9-9.5 2z', bit = d => `<path d="${d}" fill="none" stroke="${SHADE}" stroke-width="1.7" stroke-linecap="round"/>`;
  const HANDS = {
    fist: ['', 'M-11 1.500C-11.5-6-7-10.5 0-10.500S11.5-6 11 1.500C10.6 9 6.5 12.5 0 12.500S-10.6 9-11 1.500z', bit('M-3.5-9.500v5.500M3-9.500v5.5') + `<path d="M-9.5 3.500C-7 .5-1.5.5 1 3" fill="none" stroke="${SHADE}" stroke-width="1.7" stroke-linecap="round"/>`],
    open: [[[-5.5, 0, -8.5, -11], [-1.8, -2, -2.8, -14.5], [2.4, -2, 3.6, -14], [6, 0, 9.2, -10], [-6.5, 5, -14, 1]], PALM, ''],
    peace: [[[-3, -3, -7, -17], [3, -3, 6, -17.5]], PALM, bit('M-7 2.500C-3.5.5 2 .5 5 2.5')],
    thumb: [[[-5, 0, -6.5, -14.5]], 'M-10 1.500C-10.5-5-6-8.5 1-8.500c7.5 0 10.5 4 10.5 10 0 7-4 11-11 11S-9.5 8.5-10 1.500z', bit('M1-3.500h9M1 1.200h10M1 5.900h8.5')],
    point: [[[-5, -2, -13, -13]], 'M-10.5 1.500C-11-5-7-9.5 0-9.500S11-5 10.5 1.500C10.2 8.5 6.5 12 0 12S-10.2 8.5-10.5 1.500z', bit('M-1-8.500v5M4.5-7.500v4')]
  };
  const hand = (L, k, p, pawn) => `<g class="pk-hand ${k}" transform="${place(p, k)}"><path d="M-7 4C-8 22-9.5 60-9.5 150h19C9.5 60 8 22 7 4z" fill="${L.skin}"/>${pawn || ''}${Object.entries(HANDS).map(([n, [rod, palm, lines]]) => `<g class="hp-${n}"${p['f' + k] === n ? '' : ' style="opacity:0"'}><g transform="translate(0 2)" opacity=".75">${rod ? rods(rod, 6.8, SHADE) : ''}<path d="${palm}" fill="${SHADE}"/></g>${rod ? rods(rod, 6.4, L.hand) : ''}<path d="${palm}" fill="${L.hand}"/>${lines}</g>`).join('')}</g>`;
  const place = (p, k) => `translate(${f(p[k + 'x'])} ${f(p[k + 'y'])}) rotate(${f(p[k + 'q'])})`;
  // Where each part of him is. Turning the head moves what is near one way and what is far the other way.
  const at = {
    all: p => `translate(80 ${f(160 + p.jy)}) scale(${f(1 + p.sq * 0.8)} ${f(1 - p.sq)}) translate(-80 -160)`,
    body: p => `translate(0 ${f(p.by)}) rotate(${f(p.bn)} 80 170)`,
    head: p => `translate(${f(80 + p.hx + p.bn * 0.6)} ${f(130 + p.hy + p.by * 0.6)}) rotate(${f(p.hr)}) scale(${f(p.hz)}) translate(-80 -130)`,
    face: p => `translate(${f(p.yw * 7 + p.gx * 0.5)} ${f(p.gy * 0.45)})`, hair: p => `translate(${f(p.yw * 2.4 + p.gx * 0.2)} ${f(p.gy * 0.12)})`, far: p => `translate(${f(p.yw * -4 - p.gx * 0.3)} 0)`,
    tuft: p => `translate(82 22) rotate(${f(p.tu)}) scale(1 ${f(p.ts)}) translate(-82 -22)`
  };
  const eyeAt = (p, k) => { const s = k === 'l' ? 1 : -1; return `translate(${f(80 - s * 17.5 + s * p.ix + p.gx * 0.55)} ${f(90 + p.gy * 0.55)})`; };
  const put0 = p => Object.assign({ gx: 0, gy: 0, py: 0, pr: 0 }, p);
  const eye = (k, d, p) => `<g class="pk-eye ${k}" transform="${eyeAt(p, k)}"><path class="pk-open ${k}" d="${d['eye' + k]}" fill="${EYE}" stroke="${EYE}" stroke-width="3" stroke-linejoin="round" opacity="${1 - p.star}"/><ellipse class="pk-glint ${k}" rx="2.2" ry="2.5" fill="#fff" transform="${d['gl' + k]}" opacity="${glint(p)}"/><path class="pk-star" d="${STAR}" fill="#ffc22e" stroke="#ffc22e" stroke-width="2.4" stroke-linejoin="round" transform="scale(${f(p.star * 1.050)})"/></g>`;
  const glint = p => f(1 - clamp(p.star));
  const twinkle = (x, y, s) => `<path class="pk-spark" data-x="${x}" data-y="${y}" d="M0 ${-s}q${s * 0.16} ${s * 0.84} ${s} ${s}q${-s * 0.84} ${s * 0.16} ${-s} ${s}q${-s * 0.16} ${-s * 0.84} ${-s} ${-s}q${s * 0.84} ${-s * 0.16} ${s} ${-s}z" fill="#ffe08a" transform="translate(${x} ${y}) scale(0)"/>`;
  const mirror = s => [1, -1].map(k => `<g transform="matrix(${k} 0 0 1 ${k < 0 ? 160 : 0} 0)">${s}</g>`).join('');

  /* ---------- who is who: colours, hair, shirt, and what he wears on his nose ---------- */
  const LOOKS = {
    pokpong: {
      name: 'Pokpong', light: '#f9cba3', skin: SKIN, low: '#e8a87a', shade: SHADE, hand: '#f7c69c', hair: HAIR, brow: 4.4,
      body: `<path d="M4 260V194C5 170 24 158 50 151L67 143C70 155 75 160 80 160S90 155 93 143L110 151C136 158 155 170 156 194V260z" fill="${NAVY}"/><path d="M31 186C28.5 202 28 225 28 260M129 186c2.5 16 3 39 3 74" fill="none" stroke="${DEEP}" stroke-width="3.4" stroke-linecap="round"/><path d="M75.5 160h9v60h-9z" fill="${DEEP}"/><circle cx="80" cy="176" r="1.9" fill="${PALE}"/><circle cx="80" cy="190" r="1.9" fill="${PALE}"/><path d="M67 138C69 152 74 160 80 163 86 160 91 152 93 138z" fill="${SHADE}"/>` + mirror(`<path d="M65 137C59 142 55 147 53.5 153.5 57 161 62.5 167 69.5 171.500L80.5 157z" fill="${PALE}"/><path d="M62.5 143.500C59.8 146.5 58.3 149.5 57.6 153 61 159 65 163.5 69.5 167M69 143.500C66.5 146.5 65 149.5 64.3 152.5 67 157 70 160 73.5 162.5" fill="none" stroke="${SKY}" stroke-width="2.8"/>`),
      back: 'M35 96C29 64 38 30 80 30S131 64 125 96C124 102 122 106 119 109H41C38 106 36 102 35 96z',
      cast: 'M30 32H130V68L112 59 98 70 83 57 68 71 55 59 30 74z',
      tuft: 'M66 26C65 14 70 7 79 2 77.5 7 78.5 10.5 81 13 83.5 7 88 3.5 95 2.5 92 7 92.5 11 95 15.5 98 19 98 23 97 27z',
      front: 'M38 88C33 78 31 68 33.5 57L27.5 58.500C29.5 48 34.5 39.5 42 33L37.5 31C45 23.5 55 19 66 17.5 90 13 108 20 117 33L122.5 32C121 35.5 121 38.5 122.5 42 128 55 127.5 73 122 88 119.5 81 118.5 74 118.5 67 115 61.5 111.5 58 107 55.5 106.5 61 104 65 100 68.5 97.5 62.5 93.5 58 87.5 55 87 61.5 84.5 66 79.5 70 76.5 64 72.5 59 67 56 66 62 62.5 66 57 69 56 64.5 53.5 61 50.5 58 45 62.5 41.5 67.5 41 74 40.5 79 39.8 84 38 88z',
      shine: 'M47 45C54 33.5 66 28 82 28.5 72 32 63 38 56.5 47.5 54 44.5 51 43.8 47 45zM92 30.500C99 32 104.5 35.5 108.5 41 103.5 39.5 98.5 39 93.5 40 94.5 36.5 94 33.5 92 30.500z', sheen: SHEEN, specs: ''
    },
    hobbes: {
      name: 'Hobbes', light: '#f8d0ac', skin: '#f0bf95', low: '#e2a67c', shade: '#d4956a', hand: '#f3c49c', hair: '#211f2e', brow: 3.9,
      body: `<path d="M8 260V196C9 173 27 161 52 153L67 146C70 157 75 162 80 162S90 157 93 146L108 153C133 161 151 173 152 196V260z" fill="#24476a"/><path d="M33 188C30.5 204 30 226 30 260M127 188c2.5 16 3 38 3 72" fill="none" stroke="#19344f" stroke-width="3.2" stroke-linecap="round"/><path d="M74.5 172h11v50h-11z" fill="#19344f"/><circle cx="80" cy="186" r="1.9" fill="#f3fbfa"/><circle cx="80" cy="200" r="1.9" fill="#f3fbfa"/><path d="M62 142 80 180 98 142z" fill="#fbfdff"/><path d="M66 139C68 153 73 160 80 162 87 160 92 153 94 139z" fill="#d4956a"/><path d="M65.5 143.500C67.5 156 73 163.5 80 165.5 87 163.5 92.5 156 94.5 143.500" fill="none" stroke="#dfe8f0" stroke-width="2.6" stroke-linecap="round"/>` + mirror(`<path d="M64.500 138C58 142.500 53.500 148 52 154.500 57 164 64 172.500 72.500 179.500L79.500 171C72.500 163 67 152 64.500 138z" fill="#24476a"/><path d="M54.500 154.500C59 163 65.500 170.500 73 176.800" fill="none" stroke="#f3fbfa" stroke-width="2.6" stroke-linecap="round"/><path d="M58.500 152.500C62.500 160 68.500 167 75 172.500" fill="none" stroke="#5fd0c0" stroke-width="2" stroke-linecap="round"/>`),
      back: 'M36 94C29 62 38 27 80 27S131 62 124 94C123.5 99 122 103 119 106H41C38 103 36.500 99 36 94z',
      cast: 'M30 30H130V66L112 71 104 63 94 73 86 62 74 73 66 62 54 71 48 63 30 72z',
      tuft: 'M72 24C70.500 16 74 10 81 6.500 80.500 11 82.500 14 86 15.500 89 12.500 93.500 11.500 98 12.500 94 15.500 92.500 19.500 92.500 25z',
      front: 'M38.500 93C31.500 80 29 66 32.500 53 38 32 57 18.500 81 18.500 107 18.500 123.500 32.500 127.500 53 130.500 67 128.500 81 121.500 93 119.500 86 118.600 79 118.500 71 116.500 67.500 114.800 63 113.800 58 112 64 108.500 69 103.500 72.500 103 66 101 61 97.500 57 96 64 92.500 70 86.500 74 86.500 67 84.500 61 81 57 79 64 75 69.500 69 73 69 66.500 67.300 61 64.300 57 62 63.500 58.500 68.500 53.500 72 53.500 66 52 61 49.500 57.500 47.500 63 44.500 67.500 41.500 71 41.500 79 40.500 87 38.500 93z',
      shine: 'M44 48C50 35 63 28.500 79 28.500 69 32.500 60.500 39.500 56 49 52 46.800 48 46.500 44 48zM92 29.500C102 32 110 38 114 47 109.500 45 105 44.500 100.500 45.500 99.500 39 96.500 33.500 92 29.500z', sheen: '#423e5c',
      specs: '<g class="pk-specs"><path d="M48 87.500 40.500 84.500M112 87.500 119.500 84.500M75.500 88.500C77.500 86 82.500 86 84.500 88.500" fill="none" stroke="#55536e" stroke-width="2.500" stroke-linecap="round"/>' + [48, 84].map(x => `<rect x="${x}" y="79.500" width="28" height="22" rx="6.500" fill="#fff" fill-opacity=".1" stroke="#55536e" stroke-width="2.500"/>`).join('') + '<path class="pk-flash" d="M0 81.700h6.500l-9 17.600h-6.500z" fill="#fff" opacity="0"/></g>'
    },
    shin: {
      name: 'Shin', light: '#f7d4b4', skin: '#efc49e', low: '#e0a983', shade: '#d39470', hand: '#f3c9a6', hair: '#1c1922', brow: 3.6,
      body: `<path d="M6 260V196C7 172 26 160 51 153L66 147C70 158 75 162 80 162S90 158 94 147L109 153C134 160 153 172 154 196V260z" fill="#24212b"/><path d="M31 188C28.500 204 28 226 28 260M129 188c2.500 16 3 38 3 72" fill="none" stroke="#16141b" stroke-width="3.2" stroke-linecap="round"/><path d="M67 139C69 152 74 158 80 160 86 158 91 152 93 139z" fill="#d39470"/><path d="M65.500 146.500C69.500 158.500 74.500 163 80 163S90.500 158.500 94.500 146.500" fill="none" stroke="#3a3645" stroke-width="4.400" stroke-linecap="round"/><path d="M106 182q1.600 9 10.500 10.500q-8.900 1.500-10.500 10.500q-1.600-9-10.500-10.500q8.900-1.500 10.500-10.500z" fill="#ff9fc0"/><path d="M93.500 205c4-3 8-3 12 0s8 3 12 0" fill="none" stroke="#7fd8ff" stroke-width="2.600" stroke-linecap="round"/>`,
      back: 'M32 100C27 88 25 74 28 60 26 56 26 51 27 47 29 47 31 48 33 46 35 34 44 24 57 19 58 14 62 10 68 8 70 12 72 14 76 15 82 9 90 7 98 8 97 12 97 15 99 18 112 21 123 31 128 44 131 45 133 47 134 49 133 52 132 56 132 60 135 74 133 88 128 100 126 106 123 109 120 111H40C37 109 34 105 32 100z',
      cast: 'M30 30H130V70L119 72 113 79 109 68 103 77 99 67 92 78 87 67 81 75 76 66 68 78 64 67 56 74 52 66 45 72 43 67 30 76z',
      tuft: 'M70 24C68 15 72 8 80 4 79 9 80.500 12 83 14 86 9 91 6 97 6 94 10 93.500 14 95 19 89 18 83 19 78 22z',
      front: 'M37 94C31 82 29 68 32 55C35 36 52 20 80 19S125 36 128 55C131 68 129 82 123 94 121 86 120.500 79 119 71Q117 75 113 77Q112 71 109 66Q107 71 103 75Q102 70 99 65Q97 71 92 75.500Q91 70 87 65Q85 70 81 73.500Q79 68 76 64Q74 71 68 75.500Q67 70 64 65Q61 69 56 72Q56 68 52 64Q49 68 45 70Q45 67 43 64C41.500 72 40.500 84 37 94z',
      shine: 'M46 44C53 33 64 27 79 27 70 31 62 37 57 46 53.500 43.500 50 43 46 44zM95 28C103 30 109 34 113 40 108 38.500 103.500 38 99 39 99 35 97.500 31 95 28z', sheen: '#3a3446', specs: ''
    }
  };

  function svg(m, who) {
    who = LOOKS[who] ? who : 'pokpong';
    const L = LOOKS[who], S = SETS[who], p = put0(S[m] || S.idle), d = shapes(p, who);
    return `<svg class="pok" viewBox="0 0 160 160" role="img" aria-label="${L.name}"><g class="pk-all" transform="${at.all(p)}">
    <g class="pk-body" transform="${at.body(p)}"><path d="M67 112h26v34c0 10-26 10-26 0z" fill="${L.shade}"/>${L.body}</g>
    <g class="pk-head" transform="${at.head(p)}">
      <g class="pk-far" transform="${at.far(p)}"><path d="${L.back}" fill="${L.hair}"/><path d="M41 80C34 76.5 28.5 80 29 88.5 29.4 97 35 102.5 42 100.500z" fill="${L.skin}"/><path d="M119 80c7-3.5 12.5 0 12 8.5-.4 8.5-6 14-13 12z" fill="${L.low}"/><path d="M37.5 86.500C34.5 86 33.2 88 33.8 91 34.2 93.5 35.6 95.2 37.5 95.500M122.5 86.500c3-.5 4.3 1.5 3.7 4.5-.4 2.5-1.8 4.2-3.7 4.5" fill="none" stroke="${L.shade}" stroke-width="1.9" stroke-linecap="round"/></g>
      <path class="pk-skin" d="${d.skin}" fill="url(#pk-skin-${who})"/>
      <g class="pk-face" transform="${at.face(p)}"><g class="pk-blush" opacity="${f(p.bh * 0.5)}" fill="#f2785c"><ellipse cx="51.5" cy="105" rx="8.2" ry="5.2"/><ellipse cx="108.5" cy="105" rx="8.2" ry="5.2"/></g>
        ${eye('l', d, p)}${eye('r', d, p)}<path class="pk-tear" d="M0-6C3-1.5 4.3.8 4.3 3a4.3 4.3 0 0 1-8.6 0C-4.3.8-3-1.5 0-6z" fill="#a9dcff" opacity="0"/>
        <path d="M76 100.500C76.5 103.8 83.5 103.8 84 100.5" fill="none" stroke="${L.shade}" stroke-width="3" stroke-linecap="round"/>${L.specs}
        <g class="pk-mouth"><path class="pk-lips" d="${d.mouth}" fill="${IN}" stroke="${IN}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><path class="pk-tongue" d="${d.tongue}" fill="#ee7a80"/><path class="pk-teeth" d="${d.teeth}" fill="#fffdf9"/><g class="pk-out" transform="${d.out}"><path d="M-6-.5C-6.8 9-4 14.5 0 14.500S6.8 9 6-.5z" fill="#ff8d94"/><path d="M0 1.500v7" stroke="#e0616c" stroke-width="1.5" stroke-linecap="round"/></g></g></g>
      <g clip-path="url(#pk-face-${who})"><path class="pk-cast" transform="${at.hair(p)} translate(0 5)" d="${L.cast}" fill="${L.shade}" opacity=".55"/></g>
      <g class="pk-fringe" transform="${at.hair(p)}"><path class="pk-tuft" transform="${at.tuft(p)}" d="${L.tuft}" fill="${L.hair}"/>
        <path d="${L.front}" fill="${L.hair}" stroke="${L.hair}" stroke-width="2" stroke-linejoin="round"/><path d="${L.shine}" fill="${L.sheen}"/></g>
      <g class="pk-brows" transform="${at.face(p)}">${['l', 'r'].map(k => `<path class="pk-brow ${k}" d="${d['brow' + k]}" transform="${d['bt' + k]}" fill="none" stroke="${L.hair}" stroke-width="${L.brow}" stroke-linecap="round"/>`).join('')}</g>
      <path class="pk-drop" d="M0-8C4.5-1 6.8 2.5 6.8 6A6.8 6.8 0 0 1-6.8 6C-6.8 2.5-4.5-1 0-8z" fill="#a9dcff" opacity="0"/>
    </g>
    ${who === 'shin' ? hand(L, 'r', { ...p }) : ''}
    ${twinkle(16, 48, 10)}${twinkle(146, 30, 8)}${twinkle(152, 96, 9)}${twinkle(9, 98, 7)}
    <g class="pk-note" fill="#fff" opacity="0"><ellipse rx="5" ry="4" transform="rotate(-18)"/><path d="M3.4-1V-19.500l10-3v5l-7.4 2.300V-1z"/></g><g class="pk-note" fill="#fff" opacity="0"><ellipse rx="4.6" ry="3.6" transform="rotate(-18)"/><path d="M3-1v-16h2.600v16z"/></g>
    ${[1, 0.8, 0.6].map(k => `<path class="pk-z" d="M${-7 * k} ${-7 * k}h${14 * k}l${-14 * k} ${14 * k}h${14 * k}" fill="none" stroke="#fff" stroke-width="${3.6 * k}" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`).join('')}</g></svg>`;
  }

  /* ---------- the rig: one spring for every number ---------- */
  const minds = new WeakMap();
  function mind(el) {
    let s = minds.get(el);
    if (!s) { const t = performance.now(); minds.set(el, s = { blink: t + 900 + Math.random() * 1800, fidget: t + 3200 + Math.random() * 4200, dart: 0, held: 0, did: [] }); }
    return s;
  }
  // How stiff each number is and how quickly it comes to rest. Eyes are quick and never overshoot, brows and hair spring, the head has weight.
  const FEEL = { eye: [820, 56], brow: [300, 24], lip: [360, 33], slow: [120, 21], head: [150, 18.5], turn: [190, 25], body: [120, 18], hop: [900, 52], hand: [165, 21.5], hair: [150, 9] };
  const KIND = k => /^[os][lr]$/.test(k) ? 'eye' : /^([ba][lr]|arch|w)$/.test(k) ? 'brow' : /^(m[xyw]|k[lr]|[uoa]|sk|t[fgox]|jaw)$/.test(k) ? 'lip' : /^h[xyrz]$/.test(k) ? 'head' : k === 'yw' ? 'turn' : /^(by|bn|ck)$/.test(k) ? 'body' : /^(jy|sq)$/.test(k) ? 'hop' : /^([lr][xyq]|g[ls])$/.test(k) ? 'hand' : /^t[us]$/.test(k) ? 'hair' : 'slow';
  const KEYS = Object.keys(BASE), STIFF = KEYS.map(k => FEEL[KIND(k)]), BLINK = 190;
  const rigs = new Set();
  let raf = 0, last = 0;
  function rigOf(el) {
    const s = mind(el), n = el.querySelector('.pok');
    if (!n) return null;
    if (!s.rig || s.rig.n !== n) {
      const g = c => n.querySelector(c), each = c => ({ l: g(c + '.l'), r: g(c + '.r') }), lips = g('.pk-lips').getAttribute('d'), who = SETS[el.dataset.who] ? el.dataset.who : 'pokpong', S = SETS[who], from = Object.keys(S).find(k => shapes(S[k]).mouth === lips) || 'idle', t = performance.now();
      s.rig = { el, n, who, S, m: from, since: t - Math.random() * 4000, p: put0({ ...S[from] }), specs: g('.pk-specs'), flash: g('.pk-flash'), v: KEYS.map(() => 0), act: null, blink: 0, talk: 0, say: 0, look: [0, 0], g: [0, 0, 0, 0], was: new Map(), hands: {}, all: g('.pk-all'), body: g('.pk-body'), head: g('.pk-head'), far: g('.pk-far'), face: g('.pk-face'), brows: g('.pk-brows'), fringe: g('.pk-fringe'), cast: g('.pk-cast'), tuft: g('.pk-tuft'), skin: g('.pk-skin'), eye: each('.pk-eye'), open: each('.pk-open'), glint: each('.pk-glint'), brow: each('.pk-brow'),
        star: n.querySelectorAll('.pk-star'), blush: g('.pk-blush'), tear: g('.pk-tear'), drop: g('.pk-drop'), lips: g('.pk-lips'), teeth: g('.pk-teeth'), tongue: g('.pk-tongue'), out: g('.pk-out'), hand: each('.pk-hand'), pawn: g('.pk-pawn'), spark: n.querySelectorAll('.pk-spark'), note: n.querySelectorAll('.pk-note'), z: n.querySelectorAll('.pk-z') };
    }
    return s.rig;
  }
  /* How far his glasses have slid, but never so far that a rim crosses an eye: the lenses run from 80.75 to 100.25 on the inside, and the eyes move
     inside them as he looks about. */
  const slide = (p, d) => { const y = 90 + p.gy * 0.55, top = Math.min(d.topl, d.topr) + y, low = Math.max(d.lowl, d.lowr) + y; return Math.max(Math.min(p.gl, top - 81.6), Math.min(low - 99.4, top - 81.6)); };
  // Only what has changed is written.
  function draw(r, p, now) {
    const d = shapes(p, r.who), put = (n, a, v) => { let w = r.was.get(n); if (!w) r.was.set(n, w = {}); v = String(v); if (w[a] !== v) { w[a] = v; n.setAttribute(a, v); } };
    put(r.all, 'transform', at.all(p)); put(r.body, 'transform', at.body(p)); put(r.head, 'transform', at.head(p)); put(r.far, 'transform', at.far(p)); put(r.face, 'transform', at.face(p)); put(r.brows, 'transform', at.face(p)); put(r.fringe, 'transform', at.hair(p)); put(r.cast, 'transform', at.hair(p) + ' translate(0 5)'); put(r.tuft, 'transform', at.tuft(p));
    put(r.skin, 'd', d.skin); put(r.lips, 'd', d.mouth); put(r.teeth, 'd', d.teeth); put(r.tongue, 'd', d.tongue); put(r.out, 'transform', d.out); put(r.blush, 'opacity', f(clamp(p.bh) * 0.5));
    for (const k of ['l', 'r']) {
      put(r.eye[k], 'transform', eyeAt(p, k)); put(r.open[k], 'd', d['eye' + k]); put(r.open[k], 'opacity', f(1 - clamp(p.star))); put(r.glint[k], 'opacity', glint(p)); put(r.glint[k], 'transform', d['gl' + k]); put(r.brow[k], 'd', d['brow' + k]); put(r.brow[k], 'transform', d['bt' + k]);
      if (!r.hand[k]) continue;
      put(r.hand[k], 'transform', place(p, k));
      const h = p['f' + k]; if (r.hands[k] !== h) { r.hands[k] = h; for (const n of r.hand[k].children) if (/^hp-/.test(n.getAttribute('class'))) n.style.opacity = n.getAttribute('class') === 'hp-' + h ? 1 : 0; }
    }
    for (const n of r.star) put(n, 'transform', `scale(${f(clamp(p.star, 0, 1.3) * (1.05 + 0.1 * sin(now / 150)))})`);
    if (r.specs) { put(r.specs, 'transform', `translate(0 ${f(slide(p, d))})`); const u = clamp(p.gs); put(r.flash, 'opacity', u > 0.02 && u < 0.98 ? 0.75 : 0); put(r.flash, 'transform', `translate(${f(mix(52, 108, u))} 0)`); }

    // Small things in the air around him. Each runs on its own clock, and is there as much as its number says.
    const bit = (n, v, u, x, y, q, s) => put(n, 'opacity', v > 0.01 ? f(v) : 0) || (v > 0.01 && put(n, 'transform', `translate(${f(x)} ${f(y)}) rotate(${f(q || 0)}) scale(${f(s === undefined ? 1 : s)})`));
    const run = (T, o) => ((now + o) % T) / T;
    const te = run(2100, 0), dr = run(1500, 0); bit(r.tear, clamp(p.te) * (te < 0.12 ? te / 0.12 : 1 - part(te, 0.75, 0.95)), te, 58.5, mix(101, 119, te * te)); bit(r.drop, clamp(p.dr) * span(dr, 0, 0.2, 0.6, 0.9), dr, 126, mix(58, 80, dr * dr));
    r.spark.forEach((n, i) => { const u = run(1900, i * 460), s = clamp(p.sp) * sin(u * PI) ** 2; put(n, 'transform', `translate(${n.dataset.x} ${n.dataset.y}) rotate(${f(u * 70 - 35)}) scale(${f(s)})`); });
    r.note.forEach((n, i) => { const u = run(1500, i * 700); bit(n, clamp(p.nt) * span(u, 0, 0.2, 0.65, 1), u, (i ? 17 : 140) + sin(u * 7) * 4, (i ? 62 : 64) - u * 40, sin(u * 7) * 10); });
    r.z.forEach((n, i) => { const u = run(3000, -i * 720); bit(n, clamp(p.zz) * span(u, 0, 0.2, 0.6, 1), u, 130 + i * 3 + u * 20 + sin(u * 8) * 2, 50 - u * 46, 0, 0.75 + u * 0.4); });
  }
  // What he is saying cannot be heard, so his mouth only has to move like speech: syllables of different sizes, with small rests between the words.
  const voice = t => { const w = sin(t / 310) * 0.5 + sin(t / 173 + 1) * 0.5; return w < -0.55 ? 0 : abs(sin(t / 62)) * (0.62 + 0.38 * sin(t / 97 + 2)); };
  function advance(r, dt, now) {
    const want = Object.assign({ gxx: 0, gyy: 0 }, r.S[r.m]), l = now - r.since, live = LIFE[r.who];
    // He breathes: the chest first, the head a moment later.
    const b = sin(now / 620); want.by -= b * 0.8; want.hy -= sin(now / 620 - 0.7) * 1.1;
    live[r.m] && live[r.m](want, l);
    if (now < r.talk) { want.hr += sin(now / 270) * 2.6; want.hy += sin(now / 190) * 1.2; }
    if (r.act) { const a = now - r.act.t, A = DO[r.act.name]; if (a >= A[0]) r.act = null; else { if (a > 0) { A[2](want, a); Object.assign(want, A[1] || null); } } }
    // Shin's one arm stays out of sight unless he is scratching his head.
    if (r.who === 'shin' && !(r.act && r.act.name === 'scratch')) { want.rx = 142; want.ry = 214; want.rq = 0; }
    const speed = k => r.v[KEYS.indexOf(k)];
    // His hair is always a little late: it swings against whatever his head is doing.
    want.tu += clamp(-speed('hr') * 0.16 - speed('hx') * 0.22, -40, 40) + sin(now / 800) * 2.5; want.ts += clamp((speed('hy') + speed('jy') * 0.6) * 0.0022, -0.3, 0.35);
    for (let left = dt; left > 0; left -= 0.008) {
      const h = Math.min(left, 0.008);
      for (let i = 0; i < KEYS.length; i++) { const k = KEYS[i], [s, c] = STIFF[i]; r.v[i] += ((want[k] - r.p[k]) * s - r.v[i] * c) * h; r.p[k] += r.v[i] * h; }
      for (const i of [0, 1]) { const g = r.g, goal = r.look[i] + (i ? want.gyy : want.gxx); g[i + 2] += ((goal - g[i]) * 420 - g[i + 2] * 38) * h; g[i] += g[i + 2] * h; }
    }
    const p = r.p, q = { ...p, gx: r.g[0], gy: r.g[1], fl: want.fl, fr: want.fr, pawn: want.pawn, py: want.py || 0, pr: want.pr || 0 };
    // A blink: down fast, up a little slower. Eyes that are shut already do not blink.
    const t = (now - r.blink) / BLINK, shut = t < 0 || t > 1 ? 0 : t < 0.36 ? soft(t / 0.36) : t < 0.46 ? 1 : 1 - soft((t - 0.46) / 0.54);
    for (const k of ['l', 'r']) { q['o' + k] = clamp(q['o' + k]) * (1 - shut); if (shut) q['s' + k] = mix(q['s' + k], -0.25, shut * clamp(p['o' + k] * 2)); }
    if (now < r.talk) {
      r.say += (voice(now) - r.say) * Math.min(1, dt * 26);
      const v = r.say, room = Math.max(0, 9 - (q.o - q.u) * 0.45);
      q.o += v * room; q.u -= v * room * 0.16; q.mw -= v * 1.8; q.jaw += v * 0.5; q.tf = Math.max(q.tf, v * 0.3); q.tg = Math.max(q.tg, v * 0.3); q.to *= 1 - v * 0.6;
    } else r.say = 0;
    draw(r, q, now);
  }
  function step() {
    const now = performance.now(), dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    raf = 0; last = now;
    if (!Motion.on) { rigs.clear(); return; }
    for (const r of rigs) if (!r.n.isConnected) rigs.delete(r); else advance(r, dt, now);
    if (rigs.size) raf = requestAnimationFrame(step);
  }
  function kick(r) { if (!r) return; rigs.add(r); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
  function still(r) { rigs.delete(r); r.p = put0({ ...r.S[r.m] }); r.v.fill(0); r.g = [0, 0, 0, 0]; r.act = null; draw(r, r.p, 475); }
  function wear(r, m) { r.m = m; r.act = null; r.since = performance.now(); if (Motion.on && r.n.getClientRects().length) kick(r); else still(r); }
  const blink = r => { if (r && Motion.on) { r.blink = performance.now(); kick(r); } };

  /* ---------- expressions ---------- */
  function mood(el, m) {
    if (!el) return;
    if (!FACES[m]) m = 'idle';
    if (!el.firstElementChild) el.innerHTML = svg(m, el.dataset.who);
    const r = rigOf(el);
    if (el.dataset.m === m) { if (r && r.m !== m) wear(r, m); return; }
    el.classList.remove(...ACTS.map(a => 'fx-' + a));
    el.dataset.m = m;
    if (!r) return;
    wear(r, m);
    // The way people do it: a blink and a small dip of the head just as the new thought arrives.
    if (Motion.on && el.offsetWidth) { blink(r); r.v[KEYS.indexOf('hy')] += 70; r.v[KEYS.indexOf('by')] += 22; }
  }
  // A short act on top of whatever he is doing. The class is there as long as the act lasts, so that others can see it.
  function pulse(el, name, ms) {
    if (!el || !Motion.on || !DO[name]) return;
    const c = 'fx-' + name, s = mind(el), r = rigOf(el);
    clearTimeout(s[c]);
    // He has two hands and one head: a new act takes over from the one before it.
    for (const a in DO) if (a !== name) el.classList.remove('fx-' + a);
    el.classList.add(c);
    s[c] = setTimeout(() => el.classList.remove(c), ms || DO[name][0]);
    if (!r) return;
    r.act = { name, t: performance.now() }; kick(r);
  }
  // He got something. The grin stays until something else happens; what leads up to it plays once each time.
  function smirk(el) { if (!el) return; mood(el, 'smirk'); const w = el.dataset.who; pulse(el, w === 'hobbes' && Math.random() < 0.6 ? 'glasses' : w === 'shin' ? (Math.random() < 0.5 ? 'wink' : 'nod') : 'smirk'); }
  // His mouth moves while there are words to say. `ms` is how long, true means until told otherwise.
  function talk(el, ms) {
    if (!el) return;
    const r = Motion.on && rigOf(el), s = mind(el);
    clearTimeout(s.quiet); el.classList.toggle('talk', !!ms && Motion.on);
    if (!r) return;
    r.talk = ms ? performance.now() + (ms === true ? 6e4 : ms) : 0;
    kick(r);
    if (ms && ms !== true) s.quiet = setTimeout(() => el.classList.remove('talk'), ms);
  }

  /* ---------- eyes ---------- */
  function gaze(el, x, y) { const r = rigOf(el); if (r) r.look = [x, y]; }
  // Look at a point on the screen. `ms` keeps his eyes there even if the pointer moves on.
  function look(el, px, py, ms) {
    if (!el || !Motion.on) return;
    const s = mind(el), t = performance.now(), r = (ms ? null : spots.get(el)) || el.getBoundingClientRect();
    if (!r.width || (!ms && t < s.held)) return;
    if (ms) { s.held = t + ms; s.dart = t + ms + 250; }
    const dx = px - r.left - r.width / 2, dy = py - r.top - r.height * 0.55, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (r.width * 1.6));
    gaze(el, dx / d * k * 7, dy / d * k * 5.5);
  }
  // In an opening video he has a job to do: his eyes go to the piece he is talking about and back to you, never to the pointer.
  const working = n => !!n.closest('.vd, .vt');
  const GLANCES = [[0, 0], [0, 0.6], [0, 0], [-4, 1], [4.3, 0.4], [0, 0], [2.6, -3], [-2.4, 2.3]];

  /* ---------- a life of his own ---------- */
  // Which small acts fit which mood. He goes through all of them before he repeats himself.
  // They sit behind the board with no arms in the picture, so all of it is head, face and shoulders.
  const FIDGETS = {
    idle: ['tilt', 'brows', 'ruffle', 'peek', 'sway', 'wink', 'hum', 'goof', 'nod', 'bounce', 'dance'], think: ['tilt', 'brows', 'nod', 'peek'],
    cheer: ['nod', 'wink', 'bounce'], focus: ['nod', 'brows'], proud: ['nod', 'ruffle'], smirk: ['brows', 'nod', 'sway'], sad: ['shake']
  };
  const FIDGETS2 = {
    idle: ['glasses', 'scan', 'brows', 'tilt', 'bounce', 'glasses', 'sway', 'wink', 'peek', 'dance', 'nod'], think: ['glasses', 'brows', 'scan', 'tilt', 'peek', 'nod'],
    cheer: ['bounce', 'glasses', 'nod'], focus: ['glasses', 'nod', 'brows'], proud: ['glasses', 'nod'], smirk: ['brows', 'glasses', 'sway'], sad: ['shake', 'glasses']
  };
  const FIDGETS3 = {
    idle: ['tilt', 'hum', 'sway', 'peek', 'nod', 'wink', 'hum', 'tilt'], think: ['tilt', 'nod', 'peek'],
    cheer: ['nod', 'wink'], focus: ['nod'], proud: ['nod', 'hum'], smirk: ['nod', 'wink', 'hum'], sad: ['shake']
  };
  // How each of them fidgets, and how often: Hobbes cannot sit still, Shin hardly moves at all.
  const FIDGETING = { pokpong: [FIDGETS, 4200, 5200], hobbes: [FIDGETS2, 1700, 2300], shin: [FIDGETS3, 5600, 5600] };
  const SLEEPY = 55000;
  let touched = performance.now(), pointed = 0;
  // Who can be seen, and where. Asking the page where everybody is costs it a layout, which would slow down a piece being dragged, so the answer is kept
  // for a quarter of a second.
  let seenAt = -1e9, seenList = [];
  const spots = new WeakMap();
  const seen = () => {
    const t = performance.now();
    if (t - seenAt > 250) { seenAt = t; seenList = [...document.querySelectorAll('[data-m]')].filter(n => { if (!n.offsetWidth) return false; const b = n.getBoundingClientRect(); spots.set(n, b); return b.bottom > -60 && b.top < innerHeight + 60; }); }
    return seenList.filter(n => n.isConnected);
  };
  function live() {
    if (!Motion.on || document.hidden) return;
    const t = performance.now(), here = seen(), on = new Set();
    for (const n of here) {
      const s = mind(n), m = n.dataset.m, r = rigOf(n);
      if (!r) continue;
      on.add(r);
      if (r.m !== m && FACES[m]) wear(r, m);
      kick(r);
      if (t > s.blink && m !== 'sleepy') { blink(r); s.blink = t + (Math.random() < 0.2 ? 300 : 2100 + Math.random() * 3300); }
      // While he thinks, his eyes hop from square to square on the board below him. In a video, or when the pointer rests, he glances about now and then.
      if (t > s.held && t > s.dart) {
        if (m === 'think' || m === 'focus') { gaze(n, Math.random() * 10 - 5, 1.5 + Math.random() * 3.5); s.dart = t + 380 + Math.random() * 850; }
        else if (working(n) || t - pointed > 5000) { gaze(n, ...GLANCES[Math.floor(Math.random() * GLANCES.length)]); s.dart = t + 900 + Math.random() * 2600; }
      }
      // Nobody has touched anything for a while: a big yawn, and then he nods off. The lightest touch wakes him.
      if (m === 'idle' && t - touched > SLEEPY && !working(n)) {
        if (!s.yawn) { s.yawn = t; pulse(n, 'yawn'); } else if (t - s.yawn > 2600) mood(n, 'sleepy');
        continue;
      }
      s.yawn = 0;
      const [F, wait, more] = FIDGETING[r.who] || FIDGETING.pokpong;
      if (F[m] && t > s.fidget) {
        if (!n.classList.contains('talk') && !r.act) {
          if (!s.did.length || s.mood !== m) { s.did = F[m].slice().sort(() => Math.random() - 0.5); s.mood = m; }
          pulse(n, s.did.pop());
        }
        s.fidget = t + wait + Math.random() * more;
      }
    }
    // Whoever has left the screen can rest.
    for (const r of rigs) if (!on.has(r)) rigs.delete(r);
  }
  const asleep = () => document.querySelectorAll('[data-m=sleepy]');
  function wake() { touched = performance.now(); for (const n of asleep()) { mood(n, 'idle'); pulse(n, 'perk'); } }
  // Poke him and he giggles. Keep poking and you get his tongue.
  function poke(n) {
    if (!Motion.on || !/^(idle|sleepy|cheer|giggle|silly|proud|smirk)$/.test(n.dataset.m)) return;
    const s = mind(n), t = performance.now();
    s.pokes = t - (s.poked || 0) < 1600 ? (s.pokes || 0) + 1 : 1; s.poked = t;
    mood(n, s.pokes % 3 ? 'giggle' : 'silly'); Sound.play('pop');
    clearTimeout(s.tickle);
    s.tickle = setTimeout(() => { if (/^(giggle|silly)$/.test(n.dataset.m)) mood(n, 'idle'); }, 1600);
  }
  function start() {
    setInterval(live, 120);
    let at = null;
    addEventListener('pointermove', e => {
      if (!Motion.on) return;
      pointed = performance.now();
      if (pointed - touched > 900) wake();
      if (!at) requestAnimationFrame(() => { const [x, y] = at; at = null; for (const n of seen()) if (n.dataset.m !== 'think' && n.dataset.m !== 'focus' && !working(n)) look(n, x, y); });
      at = [e.clientX, e.clientY];
    }, { passive: true });
    for (const ev of ['pointerdown', 'keydown', 'wheel']) addEventListener(ev, wake, { passive: true, capture: true });
    addEventListener('pointerdown', e => { const n = e.target.closest && e.target.closest('[data-m]'); if (n && !n.closest('button, a, .vd, .vt, .mx, #match')) poke(n); }, { passive: true });
    addEventListener('prefs', e => { if ((e.detail === 'motion' || e.detail === 'all') && !Motion.on) for (const n of document.querySelectorAll('[data-m]')) { const r = minds.has(n) && rigOf(n); if (r) still(r); } });
  }

  // `pose` is for the test page: one picture of any moment, without a clock.
  function pose(el, m, name, ms) { mood(el, m); const r = rigOf(el); let now = 1e6; rigs.delete(r); r.since = now; r.blink = 0; r.p = put0({ ...r.S[m] }); r.v.fill(0); r.act = name ? { name, t: now } : null; for (let t = 0; t < ms; t += 10) advance(r, 0.01, now += 10); return r; }
  return { defs, svg, mood, smirk, pulse, look, talk, poke, start, MOODS: Object.keys(FACES), FACES, SETS, ACTS, DO, shapes, pose, peek: el => rigOf(el) };
})();
