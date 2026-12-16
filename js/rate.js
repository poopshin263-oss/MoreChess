/* Move ratings: the four badges and the way each one arrives.
   `Rate.make` builds a rating over a board and gives back `draw(ms)`, which paints the moment `ms` after it began. The board runs that with a clock
   of its own and the opening videos call it with the time of the video, so both show exactly the same thing. Nothing in here rolls dice while it is
   running: every spark has its place from the start, and any moment can be painted on its own.
     brilliant    as quick as a great move and colder: two clean rings of pure cyan and a few fine rays leave the square, a small cyan chip with the whole word
                  pops up on the piece at once and closes into the badge
     great        two comets race around the square and meet, and a small blue chip with the whole word pops up on the piece
     mistake      just the mark
     blunder      just the mark
   Only the two good ones have a word. The four badges are coins of one kind: a face in the colour of the rating, a darker edge under it, a thin light rim at the top left and a white sign drawn with its own shadow. Whatever is large lies UNDER
   the pieces, so a rating never hides one: only the badge, the small word and a few glints are in front.          */
const Rate = (() => {
  // `land` is when the badge arrives on the piece, `ms` when everything has come to rest, `tap` the sound of the landing.
  const KINDS = {
    brilliant: { name: 'Brilliant', word: 'Brilliant!!', mark: '!!', land: 900, ms: 1500, size: 3.5, tap: 'gem' },
    great: { name: 'Great', word: 'Great!', mark: '!', land: 900, ms: 1500, size: 3.9, tap: 'badge' },
    mistake: { name: 'Mistake', mark: '?', land: 40, ms: 300 },
    blunder: { name: 'Blunder', mark: '??', land: 40, ms: 300 }
  };
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, p) => a + (b - a) * p, part = (l, a, b) => clamp((l - a) / (b - a));
  const out = p => 1 - Math.pow(1 - clamp(p), 3), hard = p => 1 - Math.pow(1 - clamp(p), 5), into = p => Math.pow(clamp(p), 3), ease = p => { p = clamp(p); return p * p * (3 - 2 * p); };
  const spring = (ms, soft) => ms <= 0 ? 0 : 1 - Math.exp(-ms / (soft || 95)) * Math.cos(ms / 66);
  const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* The signs of the four ratings, drawn on a grid of 40 rather than set in a font, so they are the same everywhere. An exclamation mark is a bar that narrows
     towards its foot, with soft corners, and a square dot; a question mark is a thick hook cut flat at both ends, and the same dot. Two of them stand closer
     and are a little narrower. */
  const n2 = v => +v.toFixed(2);
  const dot = (x, w, h, y) => `<rect x="${n2(x - w / 2)}" y="${y}" width="${w}" height="${h}" rx="${n2(Math.min(w, h) * 0.26)}"/>`;
  const bang = (x, a, b, w, h) => { const y0 = 7.4, y1 = 24.2, k = 1.45; return `<path d="M${n2(x - a + k)} ${y0}H${n2(x + a - k)}Q${n2(x + a)} ${y0} ${n2(x + a - 0.06)} ${n2(y0 + k)}L${n2(x + b)} ${n2(y1 - k)}Q${n2(x + b)} ${y1} ${n2(x + b - k)} ${y1}H${n2(x - b + k)}Q${n2(x - b)} ${y1} ${n2(x - b)} ${n2(y1 - k)}L${n2(x - a + 0.06)} ${n2(y0 + k)}Q${n2(x - a)} ${y0} ${n2(x - a + k)} ${y0}z"/>${dot(x, w, h, 26.6)}`; };
  const ask = (x, r, sw, w, h) => { const cy = 13.9, at = d => [n2(x + r * Math.cos(d * Math.PI / 180)), n2(cy + r * Math.sin(d * Math.PI / 180))], [sx, sy] = at(188), [ex, ey] = at(38); return `<path class="k" style="stroke-width:${sw}" d="M${sx} ${sy}A${r} ${r} 0 1 1 ${ex} ${ey}Q${x} ${n2(ey + 1.7)} ${x} ${n2(ey + 4.3)}V24.6"/>${dot(x, w, h, 26.8)}`; };
  const GLYPH = { brilliant: bang(15.1, 3.05, 2.3, 5.2, 4.9) + bang(24.9, 3.05, 2.3, 5.2, 4.9), great: bang(20, 3.35, 2.5, 5.8, 5.2), mistake: ask(20, 5, 5.3, 5.6, 5), blunder: ask(13.5, 4.15, 4.5, 4.8, 4.5) + ask(26.5, 4.15, 4.5, 4.8, 4.5) };
  // The coin: the edge under it, the face, the light rim at the top left, a faint sheen over the lower right, then the sign, first its shadow and then in white.
  const COIN = '<circle class="ce" cx="20" cy="21.4" r="18.6"/><circle class="cf" cx="20" cy="19.6" r="18.6"/><path class="cl" d="M8.1 33.9A18.6 18.6 0 1 1 32.8 6.1A18.6 18.6 0 0 0 8.1 33.9z"/><path class="cs" d="M34.25 7.64A18.6 18.6 0 0 1 12.14 36.46A30 30 0 0 0 34.25 7.64z"/>';
  // The marks at the end of a game, see ends.js, are drawn: a crown, a flag, a half, a clock and a fallen king.
  const SIGN = {
    win: '<path d="M9.5 27.2 7.6 13.400l7.3 5.400L20 9.800l5.1 9 7.3-5.4-1.9 13.800z"/><rect x="9.5" y="28.9" width="21" height="3.5" rx="1.4"/>',
    resign: '<path d="M12.8 8.400a1.9 1.9 0 0 1 3.8 0v.5c4.4-2 7.5 2.3 13.4.4v11.900c-5.9 1.9-9-2.4-13.4-.4v11.500a1.9 1.9 0 0 1-3.8 0z"/>',
    time: '<circle cx="20" cy="21" r="11.2"/><rect x="17.8" y="5.6" width="4.4" height="4.4" rx="1"/><path d="M28.2 10.200l2.6 2.6" class="q" style="stroke-width:3"/><path d="M20 14v7l4.6 3" class="hand"/>',
    draw: '<path d="M20 0a20 20 0 0 0 0 40z" class="half"/><path d="M12.9 12.600l-3.7 2.200v-3.500l4.3-2.700h3v14h-3.600z" class="on"/><path d="M25.6 6.800h3.100L14.4 33.200h-3.100z" class="bar"/><path d="M22.4 31.600v-2.400l5-4.500c1.2-1.1 1.6-1.7 1.6-2.5 0-.9-.7-1.5-1.7-1.5-1.2 0-1.9.8-1.9 2.100h-3.200c0-3 2-4.9 5.2-4.9 3.1 0 5 1.6 5 4.1 0 1.7-.8 2.9-2.7 4.500l-2.4 2.100h5.200v3z" class="off"/>',
    mate: '<g transform="rotate(90 20 20) translate(0 -1)"><path d="M18.4 5.800h3.200v2.600h2.600v3.200h-2.600v2.600c5 .3 8.4 3.1 8.4 7 0 2.7-1.6 5-3.8 7.300H13.800c-2.2-2.3-3.8-4.6-3.8-7.3 0-3.9 3.4-6.7 8.4-7v-2.600h-2.600V8.400h2.600z"/><rect x="12.6" y="30.3" width="14.8" height="4" rx="1.4"/></g>'
  };
  const badge = (kind, cls) => KINDS[kind] ? `<i class="rb coin ${cls || ''}" data-rate="${kind}"><svg viewBox="0 0 40 40" aria-hidden="true">${COIN}<g class="cd" transform="translate(0 1.5)">${GLYPH[kind]}</g><g class="cw">${GLYPH[kind]}</g></svg></i>`
    : `<i class="rb ${cls || ''}" data-rate="${kind}"><svg viewBox="0 0 40 40" aria-hidden="true">${SIGN[kind]}</svg></i>`;

  function put(n, k, v) { const m = n._v || (n._v = {}); if (m[k] !== v) { m[k] = v; n.style[k] = v; } }

  /* ---------- what flies ---------- */
  // All lengths below are in squares, measured from the middle of the piece.
  const set = (n, seed, f) => { const r = dice(seed); return Array.from({ length: n }, (_, i) => f(r, i)); };
  // The colour of a brilliant move, pure cyan, a paler cyan for the light around it, and white. The stylesheet uses the same cyan.
  const WHITE = '#ffffff', CYAN = '#00c8e6', PALE = '#8ff0ff';
  const GLINTS = set(7, 5, (r, i) => ({ a: i * 2.399 + 0.4, d: 0.85 + r() * 1.3, s: 0.12 + r() * 0.14, t: 140 + i * 90 + r() * 50, c: [WHITE, CYAN, PALE][i % 3] }));

  function spark(g, x, y, s, a) {
    g.globalAlpha = a; g.beginPath(); g.moveTo(x, y - s);
    for (const [X, Y] of [[s, 0], [0, s], [-s, 0], [0, -s]]) g.quadraticCurveTo(x, y, x + X, y + Y);
    g.fill();
  }
  function glow(g, x, y, r, a, c) {
    if (a <= 0 || r <= 0) return;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    for (const [o, col] of c) f.addColorStop(o, col);
    g.globalAlpha = a; g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function ring(g, x, y, r, w, a, style) { if (a <= 0 || w <= 0 || r <= 0) return; g.globalAlpha = a; g.lineWidth = w; g.strokeStyle = style; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
  // A streak of light that is thick at the front and nothing at the end.
  function streak(g, x, y, a, len, w, al) { g.globalAlpha = al; const c = Math.cos(a), s = Math.sin(a); g.beginPath(); g.moveTo(x - s * w, y + c * w); g.quadraticCurveTo(x + c * w * 1.6, y + s * w * 1.6, x + s * w, y - c * w); g.lineTo(x - c * len, y - s * len); g.closePath(); g.fill(); }

  /* Each painter gets the canvas, the time, the size of a square, the middle of the piece and the width of the board, all in pixels.
     LOW paints under the pieces, TOP over them. */
  const TOP = {
    brilliant(g, l, u, cx, cy, W, K) {
      // A few glints around the piece, never on it.
      for (const q of GLINTS) { const p = part(l, q.t, q.t + 420); if (p > 0 && p < 1) { const s = Math.sin(p * Math.PI); g.fillStyle = q.c; spark(g, cx + Math.cos(q.a) * q.d * u, cy + Math.sin(q.a) * q.d * u, q.s * u * 1.8 * s, s); } }
      // The badge arrives: two thin rings, cyan and white.
      const bx = cx + 0.46 * u, by = cy - 0.46 * u, h = l - K.land;
      if (h < 0) return;
      const p = clamp(h / 480);
      for (const [c, r, w] of [[CYAN, 0.95, 0.07], [WHITE, 0.7, 0.05]]) ring(g, bx, by, u * (0.24 + r * hard(p)), u * w * (1 - p), 1 - p, c);
    }
  };
  const LOW = {
    brilliant(g, l, u, cx, cy, W, K) {
      g.lineCap = 'round';
      // A short, cool dusk around the square, as for a great move, so the light has something to shine in.
      const dusk = ease(part(l, 0, 200)) * (1 - ease(part(l, K.land - 260, K.land + 200)));
      if (dusk > 0) { const f = g.createRadialGradient(cx, cy, u * 0.5, cx, cy, u * 6); f.addColorStop(0, '#03363c00'); f.addColorStop(0.18, '#03363c80'); f.addColorStop(0.55, '#022e3388'); f.addColorStop(1, '#02242860'); g.globalAlpha = dusk; g.fillStyle = f; g.fillRect(0, 0, W, W); }
      g.globalCompositeOperation = 'lighter';
      // The landing: a soft light, then two clean rings, cyan and then pale cyan, each with a thin white edge.
      const t = clamp(l / 700);
      glow(g, cx, cy, u * mix(0.7, 1.9, out(t)), 0.8 * Math.pow(1 - t, 2), [[0, WHITE], [0.35, '#a8f4ffaa'], [1, '#00c8e600']]);
      for (const [d, col, r, w] of [[0, CYAN, 2.4, 0.22], [90, PALE, 1.8, 0.16]]) {
        const q = clamp((l - d) / 640);
        if (q > 0 && q < 1) { ring(g, cx, cy, u * (0.6 + r * hard(q)), u * w * (1 - q), 1 - q, col); ring(g, cx, cy, u * (0.6 + r * hard(q)), u * 0.05 * (1 - q), 1 - q, WHITE); }
      }
      // Twelve fine rays.
      const q = clamp((l - 40) / 560);
      if (q > 0 && q < 1) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.26, d = 0.7 + (i % 2 ? 1.5 : 1.1) * hard(q); g.fillStyle = [WHITE, CYAN, PALE][i % 3]; streak(g, cx + Math.cos(a) * d * u, cy + Math.sin(a) * d * u, a, u * 0.7 * (1 - q), u * 0.04 * (1 - q * 0.6), Math.min(1, (1 - q) * 1.8)); }
    },

    great(g, l, u, cx, cy, W, K) {
      g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
      const meet = 400, p = part(l, 0, meet), dusk = ease(part(l, 0, 220)) * (1 - ease(part(l, K.land - 200, K.land + 260)));
      // A short dusk around the square, so the light has something to shine in.
      if (dusk > 0) { const f = g.createRadialGradient(cx, cy, u * 0.5, cx, cy, u * 6.5); f.addColorStop(0, '#0a226000'); f.addColorStop(0.16, '#0a226088'); f.addColorStop(0.5, '#0a1c5699'); f.addColorStop(1, '#0a143f66'); g.globalAlpha = dusk; g.fillStyle = f; g.fillRect(0, 0, W, W); }
      g.globalCompositeOperation = 'lighter';
      // Two comets, half a turn apart, closing in as they go.
      if (l < meet + 160) for (const s of [0, Math.PI]) {
        const fade = 1 - part(l, meet, meet + 160), head = s - TAU / 4 + ease(p) * TAU * 0.9, long = Math.min(1.9, ease(p) * TAU * 0.9), r = u * mix(1.02, 0.74, ease(p));
        for (let i = 0; i < 44; i++) { const q = i / 44, a = head - long * q; g.globalAlpha = fade * Math.pow(1 - q, 1.5) * 0.8; g.fillStyle = i < 3 ? '#ffffff' : i < 16 ? '#6db6ff' : '#2f7df0'; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, u * 0.105 * (1 - q * 0.85), 0, TAU); g.fill(); }
        glow(g, cx + Math.cos(head) * r, cy + Math.sin(head) * r, u * 0.5, fade, [[0, '#ffffff'], [0.25, '#a9d6ffcc'], [1, '#2f86f000']]);
      }
      const b = l - meet;
      if (b >= 0) {
        const t = clamp(b / 620);
        glow(g, cx, cy, u * mix(0.8, 2.1, out(t)), 0.75 * Math.pow(1 - t, 2), [[0, '#ffffff'], [0.35, '#8ccaffaa'], [1, '#2f86f000']]);
        ring(g, cx, cy, u * (0.62 + 2.1 * hard(t)), u * 0.26 * (1 - t), 1 - t, '#2f86f0'); ring(g, cx, cy, u * (0.62 + 2.1 * hard(t)), u * 0.09 * (1 - t), 1 - t, '#ffffff'); ring(g, cx, cy, u * (0.62 + 1.1 * hard(t)), u * 0.05 * (1 - t), 0.8 * (1 - t), '#a9d6ff');
        for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + 0.1, far = i % 2 ? 2.15 : 1.55, d = 0.75 + far * hard(t) * 0.8; g.fillStyle = i % 2 ? '#ffffff' : '#63b1ff'; streak(g, cx + Math.cos(a) * d * u, cy + Math.sin(a) * d * u, a, u * (0.9 * (1 - t)), u * 0.045 * (1 - t * 0.6), Math.min(1, (1 - t) * 1.8)); }
      }
    },
  };

  /* `host` lies exactly over the board and above the pieces, `low` in the same place under them. `x` and `y` are the column and row of the square as they are
     on the screen. `big` may be another box for the word, and `spot()` then says where the square is inside it, as two shares and the size of a square: the
     camera of a video may have moved closer. */
  function make(host, x, y, kind, { low, big, spot }) {
    const K = KINDS[kind], el = document.createElement('div'), floor = document.createElement('div'), top = big ? document.createElement('div') : el, loud = !!K.word;
    for (const n of [el, floor]) { n.className = 'rt'; n.dataset.rate = kind; n.style.cssText = `--x:${x};--y:${y}`; }
    // A small chip with the whole word in it.
    const word = loud ? `<b class="rt-word" style="--fs:${K.size}cqw"><i class="rt-ink">${K.word}</i></b>` : '';
    floor.innerHTML = `${LOW[kind] ? '<canvas class="rt-fx"></canvas>' : ''}<i class="rt-sq"></i>`;
    el.innerHTML = `${TOP[kind] ? '<canvas class="rt-fx"></canvas>' : ''}${big ? '' : word}${badge(kind)}`;
    if (big) { top.className = 'rt'; top.dataset.rate = kind; top.innerHTML = word; big.append(top); }
    low.append(floor); host.append(el);
    const $1 = (r, s) => r.querySelector(s), sq = $1(floor, '.rt-sq'), fx = [[$1(floor, '.rt-fx'), LOW], [$1(el, '.rt-fx'), TOP]].filter(x => x[0]), cans = fx.map(x => x[0]), b = $1(el, '.rb'), w = $1(top, '.rt-word');
    const place = () => spot ? spot() : [(x + 0.5) / 8, (y + 0.5) / 8, 0.125];
    const pens = [];
    // Half the width of the word as a share of the board, with a little air, so that it never runs over the edge.
    let half = 0;
    const reach = l => { const box = w.parentNode && w.parentNode.clientWidth; if (box && (!half || l < 400)) half = Math.min(0.5, w.offsetWidth / 2 / box + 0.03); return half || K.word.length * K.size * 0.0031; };

    function paint(l) {
      fx.forEach(([n, how], i) => {
        let pen = pens[i];
        if (!pen) {
          const box = el.clientWidth;
          if (!box) return;
          const W = n.width = n.height = Math.round(Math.min(how === TOP ? 900 : 1100, box * Math.min(2, devicePixelRatio || 1)));
          pen = pens[i] = { g: n.getContext('2d'), W };
        }
        const { g, W } = pen, u = W / 8;
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, W);
        how[kind](g, l, u, (x + 0.5) * u, (y + 0.5) * u, W, K);
      });
    }

    function draw(l, calm) {
      const [cx, cy, size] = place(), from = l - K.land;
      if (calm) {
        // No flash at all: the badge and the colour of the square simply appear.
        for (const n of [w, ...cans]) if (n) put(n, 'opacity', 0);
        put(b, 'opacity', clamp(l / 200).toFixed(2)); put(b, 'transform', 'none'); put(sq, 'opacity', clamp(l / 200).toFixed(2)); put(sq, 'transform', 'none');
        return;
      }
      for (const n of cans) put(n, 'opacity', l < K.ms ? 1 : 0);
      if (l < K.ms && cans.length) paint(l);
      put(sq, 'opacity', clamp(l / (loud ? 160 : 90)).toFixed(2)); put(sq, 'transform', 'none');

      // The word. Its chip pops up right on the piece in one go, a little below its middle, and only moves aside as far as it must to stay on the board.
      // It holds, and is then pulled into the badge.
      if (w) {
        const leave = K.land - 230, p = into(clamp((l - leave) / 240)), begin = 140, wy = clamp(cy + size * 0.2, 0.04, 0.96), wide = reach(l), wx = clamp(cx, wide, 1 - wide), pop = spring(l - begin, 80);
        put(w, 'left', (mix(wx, cx + size * 0.46, p) * 100).toFixed(2) + '%'); put(w, 'top', (mix(wy, cy - size * 0.46, p) * 100).toFixed(2) + '%');
        put(w, 'transform', `translate(-50%,-50%) scale(${(Math.max(0, pop) * mix(1, 0.08, p)).toFixed(4)})`); put(w, 'opacity', (l < begin ? 0 : clamp((l - begin) / 60) * (1 - p)).toFixed(2));
      }

      // The badge drops onto the corner of the piece. A mistake or a blunder simply appears there.
      const v = spring(from, 105);
      put(b, 'opacity', clamp(from / (loud ? 50 : 140)).toFixed(2));
      put(b, 'transform', from <= 0 ? 'scale(0)' : loud ? `rotate(${((1 - v) * 30).toFixed(1)}deg) scale(${Math.max(0, v).toFixed(3)})` : `scale(${(0.8 + 0.2 * out(from / 160)).toFixed(3)})`);
    }
    return {
      el, floor, top, kind, ms: K.ms, draw,
      // Once everything has settled only the badge and the square are left.
      rest() { for (const n of [w, ...cans]) if (n) n.remove(); el.classList.add('rt-rest'); floor.classList.add('rt-rest'); },
      fade(o) { for (const n of [el, floor, top]) put(n, 'opacity', o); },
      remove() { el.remove(); floor.remove(); top.remove(); }
    };
  }

  // Run one with a clock of its own. `quick` leaves out the entrance.
  function play(r, quick) {
    if (quick || !Motion.on) { r.draw(9999, true); r.rest(); return; }
    const t0 = performance.now();
    const step = () => { if (!r.el.isConnected) return; const l = performance.now() - t0; r.draw(Math.min(l, r.ms)); if (l < r.ms) requestAnimationFrame(step); else r.rest(); };
    step();
    const K = KINDS[r.kind];
    Sound.play(r.kind); if (K.tap) Sound.play(K.tap, K.land);
  }

  return { KINDS, badge, make, play };
})();
