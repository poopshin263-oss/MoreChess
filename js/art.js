/* The artwork: chess pieces, position diagrams, perspective views of a board, story scenes and icons. Drawn for MoreChess as SVG.
   Pokpong has a file of his own, pokpong.js. */
const Art = (() => {
  const NAMES = ['', 'P', 'N', 'B', 'R', 'Q', 'K'];
  const WORDS = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];

  /* ---------- the pieces ---------- */
  /* The MoreChess set, fourth edition: matte, soft and solid, like turned and sanded wood under one lamp. There is no drawn outline.
     A piece is a stack of parts, bottom to top. Each part is shaded on its own from the lit left to the dark right, and drops a small
     shadow on the part below it, so the shape shows through light alone. All on a 100 x 100 grid. */
  const bar = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  const ball = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;
  const BASE = [bar(21, 80, 58, 12.5, 5.8), 'M30 81.500c.6-5.500 3.500-8 8-9.800h24c4.500 1.800 7.400 4.300 8 9.800z'];
  const FOOT = bar(21, 80, 58, 12.5, 5.8), BAND = bar(26.5, 71.5, 47, 9.6, 4.8);
  const FLARE = 'M40.500 60c.3 6.500-2.500 10-8 14.500h35c-5.500-4.500-8.300-8-8-14.500z';
  const TIER = bar(26, 71.500, 48, 11, 5.400), GOWN = 'M37.500 56C38 64 34.500 69 30 74.500H70C65.500 69 62 64 62.500 56z';
  const CROSS = 'M47 1.200h6c1.600 0 2.700 1.100 2.700 2.700v2.900h3.300c1.600 0 2.700 1.100 2.700 2.700v3.800c0 1.600-1.100 2.700-2.700 2.700h-3.300V22H44.300v-6H41c-1.600 0-2.700-1.100-2.700-2.700V9.500c0-1.600 1.100-2.700 2.700-2.700h3.300V3.900c0-1.600 1.100-2.700 2.700-2.700z';
  // `p` the parts, `b` which of them are balls, `c` which are cushions, a shade deeper, `l` marks in the detail colour.
  const SET = {
    1: { p: [bar(25, 80, 50, 12.5, 5.8), 'M42 50c1 13.500-5 18-9.500 31.500h35C63 68 57 63.500 58 50z', bar(34.5, 45.5, 31, 8.4, 4.2), ball(50, 31, 16.8)], b: [3], l: '' },
    // The knight is a horse's head: a big soft muzzle, two ears, a mane in plaits down the back of the neck, one calm round eye and the hint of a smile.
    2: {
      p: [bar(21, 80, 58, 12.5, 5.8), bar(25.5, 69.5, 49, 13, 6.4),
        ball(61.5, 13.5, 6.4), ball(70, 20.500, 6.8), ball(75, 30, 7), ball(76.200, 40.500, 6.8), ball(75, 50.500, 6.5), ball(73, 59.500, 5.8),
        'M33.500 66.500C34 57.500 42.500 54.500 45.500 45L58 12C69.500 17 74.500 31 72.800 45 72 53 69.800 59.500 69.500 66.500z', bar(30, 63.500, 41, 7.600, 3.800),
        'M40.500 15.500C36.800 8.800 38.200 2.600 42.600 2.600 47.200 2.600 50.200 8.200 50 14.500z',
        'M47.500 11C38.500 11.800 32.800 18 29 25.200 26.200 30.300 17.800 31.500 14.700 38.500 11.500 46.200 15.400 55.200 24.500 56.900 32.500 58.300 37.500 54.500 44 53.800 57 52.500 67.200 43.500 67.600 30 68 17.500 58.500 10 47.500 11z',
        'M51.500 16.500C49 8.500 51.800 1.800 57.300 1.800 63.300 1.800 66.600 9.200 64.600 18 61 21.500 54.500 20.800 51.500 16.500z'],
      b: [2, 3, 4, 5, 6, 7], l: '<path d="M55.300 15.800C54.200 10.200 55.500 6.300 58 6.300 60.800 6.300 62.300 10.500 61.300 15.600z" class="pn"/><path d="M42.400 10.500C41.900 7.800 42.300 6 43.500 6 45 6 46.200 8 46.500 10.300z" class="pn"/><g><ellipse cx="46.200" cy="30.500" rx="4.700" ry="6.200" class="pe"/><ellipse cx="45.600" cy="31" rx="3" ry="4.300" class="pg"/><circle cx="44.700" cy="28.200" r="1.700" class="pw"/></g><ellipse cx="21.800" cy="41" rx="2.300" ry="2.700" transform="rotate(20 21.800 41)" class="pe"/><path d="M19.500 49.800C25 53.200 33.500 51.800 37.800 46.200" class="pl sm"/>'
    },
    3: { p: [...BASE, FLARE, bar(31, 57, 38, 8.6, 4.3), 'M50 17.500c12 8.500 20 18.600 20 28.500 0 6.500-3.800 10.700-9.500 13h-21C33.800 56.700 30 52.500 30 46c0-9.900 8-20 20-28.500z', ball(50, 13, 6.2)], b: [5], l: '<path d="M62.500 29.500L50.500 43.500" class="pl cut"/>' },
    4: { p: [...BASE, 'M35.500 38l-2.600 36.500h34.200L64.500 38z', bar(28.5, 34.5, 43, 8.6, 4), 'M28 11h6.800a3 3 0 0 1 3 3v6.500h6.400V14a3 3 0 0 1 3-3h5.600a3 3 0 0 1 3 3v6.500h6.400V14a3 3 0 0 1 3-3H72a3 3 0 0 1 3 3v14c0 5.500-3.500 9-9 9H34c-5.500 0-9-3.500-9-9V14a3 3 0 0 1 3-3z'], b: [], l: '<path d="M50 51v9" class="pl slot"/>' },
    // Queen and king share one figure: a round skirt, a collar and a big crown. Hers opens into five points with pearls; his is a full cap under a cross.
    // Neither wears anything on its collar: the crowns say enough.
    5: { p: [FOOT, TIER, GOWN, 'M37 57C35.500 48.500 27 41.500 19.800 31.200 18.500 29.300 20.800 27.200 22.700 28.600L32.600 36.200C34 37.300 35.700 36.300 35.300 34.600L32.800 22.800C32.300 20.500 35.300 19.500 36.300 21.600L42.600 33.600C43.500 35.200 45.600 34.800 45.800 33L47.900 18.200C48.300 15.800 51.700 15.800 52.100 18.200L54.200 33C54.400 34.800 56.500 35.200 57.400 33.600L63.700 21.600C64.700 19.500 67.700 20.500 67.200 22.800L64.700 34.600C64.300 36.300 66 37.300 67.400 36.200L77.300 28.600C79.200 27.200 81.500 29.300 80.200 31.200 73 41.500 64.500 48.500 63 57z', bar(31.500, 52, 37, 8, 4), ball(20.200, 27.200, 5.500), ball(34, 18.800, 5.500), ball(50, 14.200, 6.200), ball(66, 18.800, 5.500), ball(79.800, 27.200, 5.500)], b: [5, 6, 7, 8, 9], l: '' },
    6: { p: [FOOT, TIER, GOWN, CROSS, 'M30 31C31 21.500 39 16.500 50 16.500S69 21.500 70 31z', 'M37 57C35.800 48.500 28 43.500 24.400 34.300 22.800 30 25.400 26.500 29.800 26.500 33.200 26.500 35.400 28.300 36.900 31.300 38.600 28.200 41.200 26.500 44 26.500 46.800 26.500 48.800 28 50 30.800 51.200 28 53.200 26.500 56 26.500 58.800 26.500 61.400 28.200 63.100 31.300 64.600 28.300 66.800 26.500 70.200 26.500 74.600 26.500 77.200 30 75.600 34.300 72 43.500 64.200 48.500 63 57z', bar(31.500, 52, 37, 8, 4)], b: [], c: [4], l: '' }
  };
  const SHAPE = {};
  const outline = q => q.p.map(d => `<path d="${d}"/>`).join('');
  for (const t in SET) SHAPE[t] = { s: outline(SET[t]) };

  const GRAIN = '<path d="M29 0c8 30-6 62 1 100M40 0c-6 34 8 62 0 100M51 0c7 30-6 60 2 100M62 0c6 32-7 66 1 100M73 0c5 34-5 60 0 100"/>';
  // Light and shade are the same for every colour: white fading to nothing fading to near-black. The finish decides how strong they are.
  const stops = list => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
  const model = ({ p, b, l, c }, id, foot) => `<ellipse cx="51" cy="91.500" rx="${foot}" ry="5.600" fill="url(#pool)"/><g class="po">${outline({ p })}</g>` +
    p.map((d, i) => (i ? `<g clip-path="url(#clip${id})"><path d="${d}" transform="translate(1.200 2.800)" class="pk"/></g>` : '') + `<path d="${d}" class="pf"/>${c && c.includes(i) ? `<path d="${d}" class="pt"/>` : ''}<path d="${d}" fill="url(#${b.includes(i) ? 'orb' : 'lit'})" class="ph"/>`).join('') +
    `<g clip-path="url(#clip${id})" class="gr">${GRAIN}</g>${l}`;
  function defs() {
    let out = `<linearGradient id="lit" x1="0" y1=".1" x2="1" y2=".26">${stops([[0, '#fff', 0.75], [0.16, '#fff', 0.5], [0.4, '#fff', 0], [0.5, '#150a28', 0], [0.78, '#150a28', 0.62], [1, '#150a28', 1]])}</linearGradient>` +
      `<radialGradient id="orb" cx=".34" cy=".28" r=".82">${stops([[0, '#fff', 0.95], [0.22, '#fff', 0.5], [0.46, '#fff', 0], [0.54, '#150a28', 0], [0.82, '#150a28', 0.66], [1, '#150a28', 1]])}</radialGradient>` +
      `<radialGradient id="pool">${stops([[0, '#0d0520', 0.5], [0.55, '#0d0520', 0.28], [1, '#0d0520', 0]])}</radialGradient>`;
    for (let t = 1; t <= 6; t++) {
      out += `<clipPath id="clip${t}">${SHAPE[t].s}</clipPath><symbol id="sil${t}" viewBox="0 0 100 100">${SHAPE[t].s}</symbol><symbol id="pc${t}" viewBox="0 0 100 100">${model(SET[t], t, t === 1 ? 33 : 37)}</symbol>` +
        `<symbol id="lt${t}" viewBox="0 0 100 100"><ellipse cx="51" cy="89" rx="38" ry="6" fill="url(#pool)"/><circle cx="50" cy="50" r="40" class="po"/><circle cx="50" cy="50" r="40" class="pf"/><circle cx="50" cy="50" r="40" fill="url(#orb)" class="ph"/><circle cx="50" cy="50" r="32.500" class="pr"/>` +
        `<text x="50" y="68" text-anchor="middle" class="ptext">${NAMES[t]}</text></symbol>`;
    }
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${out}${backdrops()}${INK}</svg>`;
  }

  /* The hand of the illustrator. The story pictures and the picture of Bots: Play are drawn as if by hand: `ink` lets every line and edge wander a
     little, the way a pen never runs quite straight; `wash` lays a colour on like watercolour, with soft, uneven edges that dry a little darker;
     `hatch` is pencil shading, a few quick strokes on a slant. A fine grain of paper lies over all of it (in the style sheet). */
  const INK = '<filter id="ink" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>' +
    '<filter id="wash" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="20" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1" result="s"/><feGaussianBlur in="d" stdDeviation="5" result="w"/><feComposite in="s" in2="w" operator="arithmetic" k2="1.45" k3="-.5"/></filter>' +
    '<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0 1.5h7M0 5h7" stroke="#2a1838" stroke-width=".9" stroke-opacity=".55" stroke-linecap="round"/></pattern>' +
    '<pattern id="hatch2" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(52)"><path d="M0 2.5h5" stroke="#2a1838" stroke-width=".7" stroke-opacity=".4"/></pattern>';

  const ref = (p, letters) => `href="#${letters ? 'lt' : 'pc'}${p & 7}"`;
  const piece = (p, letters) => `<svg class="pc-art ${p & 8 ? 'blk' : 'wht'}" viewBox="0 0 100 100" aria-hidden="true"><use ${ref(p, letters)}/></svg>`;

  /* A still picture of a position from straight above, drawn from the position itself with the pieces and colours in use. `b` is a 0x88 board. */
  const DARK = Array.from({ length: 32 }, (_, i) => { const y = i >> 2, x = (i % 4) * 2 + (y % 2 ? 0 : 1); return `M${x * 100} ${y * 100}h100v100h-100z`; }).join('');
  function diagram(b, letters, label) {
    let men = '';
    for (let s = 0; s < 128; s++) if (!(s & 0x88) && b[s]) men += `<use ${ref(b[s], letters)} class="${b[s] & 8 ? 'blk' : 'wht'}" x="${(s & 7) * 100}" y="${(7 - (s >> 4)) * 100}" width="100" height="100"/>`;
    return `<svg class="diagram" viewBox="0 0 800 800" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path d="M0 0h800v800H0z" class="dl"/><path d="${DARK}" class="dd"/>${men}</svg>`;
  }

  /* ---------- five places, five kinds of light ---------- */
  /* `sky` from the top down to the horizon, `haze` the colour distance fades to, `floor` light and dark squares, `sun` the light behind
     everything, `white` and `black` how the two armies look in that light, `lean` which way the shadows fall. */
  const MOOD = [
    { sky: ['#4a3a6b', '#a8658a', '#f2a07e', '#ffd8a0'], haze: '#ffcf9c', floor: ['#f3d3b4', '#8d5a68'], sun: '#ffe9b8', white: '#fff1df', black: '#4b3144', deep: '#3a2030', lean: 0.5 },
    { sky: ['#12352f', '#2f6a55', '#8fb98a', '#e3efc0'], haze: '#d5e6b2', floor: ['#dfe6bb', '#456b4c'], sun: '#fbffd8', white: '#fbfbe8', black: '#263a33', deep: '#12251f', lean: -0.55 },
    { sky: ['#2f6f9e', '#69a9cc', '#b9dbe4', '#f6ecd2'], haze: '#e8ecdf', floor: ['#f0e6d0', '#7b8c98'], sun: '#fff8e0', white: '#fffaf0', black: '#33424f', deep: '#1b2832', lean: 0.65 },
    { sky: ['#0d141f', '#1f2f40', '#3f5868', '#7d98a0'], haze: '#6f8b95', floor: ['#8fa4ab', '#2b3c49'], sun: '#d9f0ff', white: '#dfeaf0', black: '#1a242e', deep: '#080e15', lean: -0.3 },
    { sky: ['#070a1c', '#141b3d', '#33406e', '#c98a3e'], haze: '#d99a45', floor: ['#c7a468', '#232a4a'], sun: '#ffd98a', white: '#f3e6cf', black: '#1a1d35', deep: '#05060f', lean: 0.25 },
    // The frozen lake: a cold, clear morning, all blue and silver.
    { sky: ['#27305e', '#5a72b0', '#a6c0e4', '#eaf2fa'], haze: '#dce8f5', floor: ['#eef4fb', '#7c90b4'], sun: '#ffffff', white: '#f8fbff', black: '#2a3452', deep: '#131a32', lean: -0.4 },
    // Home again: a warm late afternoon over the violet castle.
    { sky: ['#3a296c', '#7b5cb6', '#e3a6bf', '#ffe2ae'], haze: '#ffd8ae', floor: ['#fbe8d0', '#7a5aa8'], sun: '#fff1c2', white: '#fff7ea', black: '#3a2a55', deep: '#21173a', lean: 0.4 }
  ];
  const tint = m => `--wf:${m.white};--ws:${m.white};--wd:.6;--wk:.3;--wl:${m.deep};--wc:${m.black};--bf:${m.black};--bs:${m.deep};--bd:.72;--bk:.45;--bl:${m.haze};--bc:${m.deep};--pw:1;--gr:transparent`;
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // The pen line round a hill, a tree or a wall: thin, dark and not quite even.
  const PEN = 'stroke="#2a1838" stroke-opacity=".42" stroke-width="1.15" stroke-linejoin="round"';
  // Far scenery, once for the whole page. Each is 640 x 260 with the horizon at 128.
  function backdrops() {
    const grad = (i, m) => `<linearGradient id="sky${i}" x2="0" y2="1">${stops([[0, m.sky[0], 1], [0.22, m.sky[1], 1], [0.42, m.sky[2], 1], [0.5, m.sky[3], 1], [1, m.sky[3], 1]])}</linearGradient><radialGradient id="sun${i}">${stops([[0, m.sun, 1], [0.12, m.sun, 0.85], [0.4, m.haze, 0.35], [1, m.haze, 0]])}</radialGradient><linearGradient id="fog${i}" x2="0" y2="1">${stops([[0, m.haze, 0], [0.45, m.haze, 0.9], [1, m.haze, 0]])}</linearGradient><linearGradient id="far${i}" x2="0" y2="1">${stops([[0, m.haze, 1], [0.3, m.haze, 0.3], [0.62, m.haze, 0], [0.72, m.deep, 0], [1, m.deep, 0.6]])}</linearGradient>`;
    const hills = (y, amp, seed, fill, o) => { const r = rnd(seed); let d = `M-20 ${y}`; for (let x = -20; x < 660; x += 40) d += `Q${x + 20} ${(y - amp * r()).toFixed(1)} ${x + 40} ${(y - amp * r() * 0.7).toFixed(1)}`; return `<path d="${d}V140H-20z" fill="${fill}" opacity="${o}" ${PEN}/>`; };
    const peaks = (y, amp, seed, fill, o) => { const r = rnd(seed); let d = `M-20 ${y}`; for (let x = -20; x < 660;) { const w = 34 + r() * 46; d += `L${(x + w * 0.5).toFixed(1)} ${(y - amp * (0.5 + r() * 0.5)).toFixed(1)}L${(x + w * 0.72).toFixed(1)} ${(y - amp * (0.3 + r() * 0.2)).toFixed(1)}L${(x + w).toFixed(1)} ${(y - amp * r() * 0.3).toFixed(1)}`; x += w; } return `<path d="${d}V140H-20z" fill="${fill}" opacity="${o}" ${PEN}/>`; };
    const tower = (x, y, w, h) => `M${x} ${y}v${-h}h${w * 0.2}v${w * 0.16}h${w * 0.2}v${-w * 0.16}h${w * 0.2}v${w * 0.16}h${w * 0.2}v${-w * 0.16}h${w * 0.2}v${h}z`;
    const spire = (x, y, w, h) => `M${x} ${y}v${-h}l${w / 2} ${-w * 1.3}l${w / 2} ${w * 1.3}v${h}z`;
    const keep = (x, y, k) => [tower(x, y, 26 * k, 46 * k), tower(x + 40 * k, y, 34 * k, 74 * k), spire(x + 80 * k, y, 18 * k, 78 * k), tower(x + 106 * k, y, 24 * k, 52 * k), spire(x + 24 * k, y, 12 * k, 56 * k), `M${x} ${y}v${-26 * k}h${132 * k}v${26 * k}z`].join('');
    const lights = (list, fill) => list.map(([x, y]) => `<path d="M${x} ${y}v-4a1.600 1.600 0 0 1 3.200 0v4z" fill="${fill}"/>`).join('');
    const trunks = (n, seed, w, fill, o) => { const r = rnd(seed); return Array.from({ length: n }, (_, i) => { const x = (i + r()) / n * 660 - 10, k = w * (0.7 + r() * 0.7); return `<path d="M${(x - k / 2).toFixed(1)} 138Q${x.toFixed(1)} 60 ${(x - k * 0.3).toFixed(1)}-4h${(k * 0.7).toFixed(1)}Q${(x + k * 0.2).toFixed(1)} 70 ${(x + k * 0.7).toFixed(1)} 138z" fill="${fill}" opacity="${o}" ${PEN}/>`; }).join(''); };
    const leaves = (seed, fill, o) => { const r = rnd(seed); return Array.from({ length: 26 }, () => `<ellipse cx="${(r() * 660 - 10).toFixed(0)}" cy="${(r() * 26 - 10).toFixed(0)}" rx="${(26 + r() * 34).toFixed(0)}" ry="${(12 + r() * 14).toFixed(0)}" fill="${fill}" opacity="${o}"/>`).join(''); };
    const cloud = (seed, y, fill, o) => { const r = rnd(seed); return Array.from({ length: 22 }, () => `<ellipse cx="${(r() * 680 - 20).toFixed(0)}" cy="${(y + r() * 22).toFixed(0)}" rx="${(40 + r() * 60).toFixed(0)}" ry="${(10 + r() * 16).toFixed(0)}" fill="${fill}" opacity="${o}"/>`).join(''); };
    const r = rnd(77), stars = Array.from({ length: 60 }, () => `<circle cx="${(r() * 640).toFixed(0)}" cy="${(r() * 88).toFixed(0)}" r="${(0.5 + r() * 0.9).toFixed(1)}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`).join('');
    const far = [
      // A castle that has not woken up yet, in the first light
      `${cloud(5, 30, '#c77f8c', 0.14)}<ellipse cx="430" cy="118" rx="250" ry="110" fill="url(#sun0)"/><circle cx="430" cy="112" r="20" fill="#fff6dc"/>${hills(122, 34, 9, '#d98f82', 0.6)}<path d="${keep(388, 130, 0.82)}" fill="#b56f78" opacity=".82" ${PEN}/>${lights([[436, 88], [448, 102], [462, 76]], '#fff0bd')}${hills(134, 22, 31, '#a5616f', 0.75)}<path d="${keep(96, 136, 1.05)}" fill="#7a4560" opacity=".9"/>${lights([[112, 108], [152, 92], [166, 78], [192, 70]], '#ffd98a')}`,
      // A wood with the sun somewhere behind it
      `<ellipse cx="330" cy="96" rx="260" ry="130" fill="url(#sun1)"/>${trunks(24, 3, 7, '#a9c99a', 0.65)}${trunks(16, 8, 12, '#6f9f7c', 0.8)}${leaves(4, '#3f7a5c', 0.5)}${trunks(9, 21, 22, '#2c5a48', 0.95)}${leaves(12, '#1b4437', 0.75)}`,
      // Arches across a gorge
      `<ellipse cx="190" cy="80" rx="230" ry="110" fill="url(#sun2)"/>${cloud(9, 22, '#ffffff', 0.16)}${peaks(128, 88, 5, '#a9c9d4', 0.8)}${peaks(132, 62, 14, '#84aabb', 0.85)}<path d="M-10 92h660v9H-10z" fill="#6d8794"/><path d="M-10 101h660v39H-10z${Array.from({ length: 9 }, (_, i) => `M${i * 76 + 6} 141v-14a28 28 0 0 1 56 0v14z`).join('')}" fill="#7d97a2" fill-rule="evenodd"/><path d="M-10 92h660v2.500H-10z" fill="#c9dadb"/>`,
      // Lightning over a pass
      `${cloud(7, 4, '#2b3d4e', 0.55)}<ellipse cx="440" cy="66" rx="210" ry="110" fill="url(#sun3)" class="flash"/><path d="M452 22l-20 40h15l-14 34 34-46h-16l17-28z" fill="#f4fbff" class="flash"/>${cloud(13, 0, '#16212d', 0.5)}${peaks(130, 104, 23, '#41586a', 0.9)}${peaks(136, 74, 6, '#263746', 0.96)}`,
      // Night, and the gold of the last rank
      `<g fill="#fff">${stars}</g><circle cx="536" cy="46" r="21" fill="#fdf1d4"/><circle cx="529" cy="41" r="4.500" fill="#e2d0a8"/><circle cx="543" cy="53" r="3" fill="#e2d0a8"/><circle cx="541" cy="38" r="2" fill="#e2d0a8"/>${peaks(126, 58, 11, '#1a2148', 0.9)}<ellipse cx="320" cy="130" rx="330" ry="70" fill="url(#sun4)"/><path d="${[40, 122, 204, 286].map(x => tower(x - 10, 136, 22, 62) + tower(640 - x - 12, 136, 22, 62)).join('')}" fill="#171a38"/><path d="M-10 136v-30h660v30z" fill="#1d2145"/>${lights([[46, 96], [128, 96], [210, 96], [292, 96], [344, 96], [426, 96], [508, 96], [590, 96]], '#ffcf6b')}`,
      // A frozen lake under snowy mountains, with dark little pines along the far shore and light lying on the ice
      `<ellipse cx="250" cy="90" rx="260" ry="120" fill="url(#sun5)"/>${cloud(21, 18, '#ffffff', 0.22)}${peaks(118, 92, 41, '#c3d3ec', 0.9)}${peaks(124, 64, 17, '#93a9cf', 0.92)}` +
        `<path d="${Array.from({ length: 9 }, (_, i) => { const x = 18 + i * 34 + (i % 3) * 7; return `M${x} 107l-6 14h3l-5 9h16l-5-9h3z`; }).join('')}" fill="#3d4f74" ${PEN}/>` +
        `<path d="${Array.from({ length: 7 }, (_, i) => { const x = 400 + i * 36 + (i % 2) * 9; return `M${x} 110l-5 12h3l-4 8h13l-4-8h3z`; }).join('')}" fill="#4a5c82" ${PEN}/>` +
        `<path d="M-10 128h660v14H-10z" fill="#dfeaf7"/><path d="M40 133h120M210 131h90M360 134h150M540 132h70" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,
      // Home: the violet castle on its hill in the warm light of the afternoon, flags out, every window lit
      `<ellipse cx="320" cy="104" rx="280" ry="126" fill="url(#sun6)"/>${cloud(27, 24, '#fff4e0', 0.2)}${hills(126, 30, 13, '#c99ab8', 0.65)}` +
        `<path d="${keep(250, 122, 1.05)}" fill="#8a6bc0" opacity=".92" ${PEN}/>${lights([[300, 78], [314, 92], [330, 70], [352, 96], [282, 100]], '#fff0bd')}` +
        `${[[263, 74], [306, 44], [347, 42], [372, 68]].map(([x, y]) => `<path d="M${x} ${y}v-15" stroke="#3a2a55" stroke-width="1.4"/><path d="M${x} ${y - 15}l13 4-13 4z" fill="#ffcf6b" ${PEN}/>`).join('')}` +
        `${hills(134, 20, 37, '#a0789f', 0.75)}`
    ];
    return MOOD.map((m, i) => grad(i, m) + `<symbol id="bd${i}" viewBox="0 0 640 260" preserveAspectRatio="xMidYMin slice"><path d="M0 0h640v260H0z" fill="url(#sky${i})"/>${far[i]}</symbol>`).join('') +
      `<linearGradient id="dusk" x2="0" y2="1">${stops([[0, '#06030f', 0], [0.55, '#06030f', 0], [1, '#06030f', 0.55]])}</linearGradient><radialGradient id="frame" cx=".5" cy=".42" r=".78">${stops([[0, '#06030f', 0], [0.62, '#06030f', 0], [1, '#06030f', 0.5]])}</radialGradient>`;
  }

  /* ---------- a board in perspective ---------- */
  /* A camera low over the board. `X` counts files from the middle of the picture, `Z` is how far away something is, both in squares.
     `f` is the zoom and `h` how high the camera hangs. Returns the point on the screen and the size of one square there. */
  const camera = (cx, hor, f, h) => (X, Z) => { const k = f / Z; return [cx + X * k, hor + h * k, k]; };
  function floor(cam, x0, x1, z0, z1, m, odd) {
    const at = (x, z) => { const p = cam(x, z); return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }, tile = (x, z, X, Z) => `M${at(x, z)}L${at(X, z)}L${at(X, Z)}L${at(x, Z)}z`;
    let d = '';
    for (let z = z0, j = 0; z < z1; z++, j++) for (let x = x0, i = 0; x < x1; x++, i++) if ((i + j + (odd ? 1 : 0)) % 2) d += tile(x, z, x + 1, z + 1);
    return `<path d="${tile(x0, z0, x1, z1)}" fill="${m.floor[0]}"/><path d="${d}" fill="${m.floor[1]}" stroke="#2a1838" stroke-opacity=".2" stroke-width=".7"/>`;
  }
  // A piece on that board: the shadow it throws, then the piece. Men further away are drawn first.
  function men(cam, list, m, tall) {
    return list.slice().sort((a, b) => b[2] - a[2]).map(([p, X, Z]) => {
      const [x, y, k] = cam(X, Z), w = k * (tall || 1.3), u = w / 100, c = m.lean * u, d = 0.42 * u;
      const lay = `width="100" height="100" transform="matrix(${u.toFixed(4)} 0 ${(-c).toFixed(4)} ${(-d).toFixed(4)} ${(x - 50 * u + 90 * c).toFixed(1)} ${(y + 90 * d).toFixed(1)})"`;
      // The shadow is a light wash with pencil strokes in it; the piece has a pen line round it.
      const cast = `<use href="#sil${p & 7}" ${lay} fill="${m.deep}" opacity=".24"/><use href="#sil${p & 7}" ${lay} fill="url(#hatch)" opacity=".7"/>`, at = `x="${(x - w / 2).toFixed(1)}" y="${(y - w * 0.89).toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}"`;
      return [cast, `<use href="#pc${p & 7}" class="${p & 8 ? 'blk' : 'wht'}" ${at}/><use href="#sil${p & 7}" ${at} fill="none" stroke="#24142f" stroke-width="2.4" stroke-opacity=".7" stroke-linejoin="round"/>`];
    }).reduce((a, [c, n]) => [a[0] + c, a[1] + n], ['', '']).join('');
  }

  /* The picture on a puzzle card: the real position, seen from White's side of the table, in the light of its chapter. `keys` are the
     squares the puzzle is about. The camera goes as close as it can with all of them, and the black king, still in the picture. */
  function view(b, i, keys) {
    const m = MOOD[i], list = [];
    let king = 0x74, sum = 0, n = 0;
    for (let s = 0; s < 128; s++) if (!(s & 0x88) && b[s]) { if (b[s] === 14) king = s; sum += s & 7; n++; }
    const must = [king, ...(keys || [])], low = Math.min(3, ...must.map(s => s >> 4)), near = 9, Z = r => near + r - low;
    // Where to look: near the middle of things, but never so that one of those squares falls outside. If they lie too far apart, step back.
    let f = 640, mid = ((king & 7) * 0.55 + sum / n * 0.45) * 0.8 + 0.7, lo, hi;
    do { lo = Math.max(...must.map(s => (s & 7) - 158 * Z(s >> 4) / f)); hi = Math.min(...must.map(s => (s & 7) + 158 * Z(s >> 4) / f)); } while (lo > hi && (f *= 0.97));
    mid = Math.max(lo, Math.min(hi, mid));
    const cam = camera(200, -214, f, 4864 / f), X = q => q - mid;
    for (let s = 0; s < 128; s++) if (!(s & 0x88) && b[s] && cam(0, Z(s >> 4))[1] < 366) list.push([b[s], X(s & 7), Z(s >> 4)]);
    const top = cam(0, Z(7) + 0.5)[1], tall = 1.36 * Math.min(1.15, 640 / f), z0 = Z(0) - 0.5, far = Math.max(0.8, top / 124);
    // Rows nearer than the lens are left out; the squares keep their colours.
    const cut = Math.max(0, Math.ceil(6.2 - z0));
    return `<svg class="persp" viewBox="0 0 400 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="${tint(m)}"><use href="#bd${i}" x="${(200 - 320 * far).toFixed(1)}" y="${(top - 128 * far).toFixed(1)}" width="${(640 * far).toFixed(1)}" height="${(260 * far).toFixed(1)}"/><rect y="${(top - 2).toFixed(1)}" width="400" height="${(362 - top).toFixed(1)}" fill="${m.deep}"/><path d="${[[X(0) - 0.82, Z(7) + 0.8], [X(7) + 0.82, Z(7) + 0.8], [X(7) + 0.82, z0 + cut], [X(0) - 0.82, z0 + cut]].map((q, n) => (n ? 'L' : 'M') + cam(...q).slice(0, 2).map(v => v.toFixed(1)).join(' ')).join('')}z" fill="${m.black}"/>` +
      `${floor(cam, X(0) - 0.5, X(7) + 0.5, z0 + cut, Z(7) + 0.5, m, cut % 2 === 0)}<rect y="${(top - 44).toFixed(1)}" width="400" height="120" fill="url(#fog${i})" opacity=".7"/><rect y="${top.toFixed(1)}" width="400" height="${(360 - top).toFixed(1)}" fill="url(#far${i})" opacity=".8"/>${men(cam, list, m, tall)}<rect width="400" height="360" fill="url(#frame)"/></svg>`;
  }

  /* The picture on a puzzle card: the part of the real position that matters, as a little block of board floating in the sky of its chapter, seen
     from White's corner. `keys` are the squares the puzzle is about; the block is cut wide enough to hold them and the black king, and never gives
     the answer away by marking any of them. A badge in the corner says what is to be won: a mate in so many moves, or the piece to take. */
  function tile(b, i, keys, goal) {
    const m = MOOD[i], must = [];
    for (let s = 0; s < 128; s++) if (!(s & 0x88) && b[s] === 14) must.push(s);
    for (const s of keys || []) must.push(s);
    if (!must.length) must.push(0x33, 0x44);
    const fs = must.map(s => s & 7), rs = must.map(s => s >> 4), fit = (lo, hi, n) => Math.max(0, Math.min(8 - n, Math.round((lo + hi - n + 1) / 2)));
    const N = Math.min(8, Math.max(4, Math.max(...fs) - Math.min(...fs) + 1, Math.max(...rs) - Math.min(...rs) + 1));
    const f0 = fit(Math.min(...fs), Math.max(...fs), N), r0 = fit(Math.min(...rs), Math.max(...rs), N);
    const W = Math.min(82, 384 / N), H = W / 2, T = 9 + W * 0.18, cx = 200, B = 236 + N * H / 2;
    const P = (x, y) => [cx + (x - y) * W / 2, B - (x + y) * H / 2], pt = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1), poly = list => 'M' + list.map(pt).join('L') + 'z';
    let light = '', men = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const f = f0 + x, r = r0 + y, d = poly([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)]);
      if ((f + r) % 2) light += d;
      const p = b[r << 4 | f];
      if (p) men.push([x + y, p, P(x + 0.5, y + 0.5)]);
    }
    const S = W * 1.04, shade = list => list.map(q => [q[0], q[1] + T]);
    const left = [P(0, N), P(0, 0)], right = [P(0, 0), P(N, 0)];
    const pieces = men.sort((a, c) => c[0] - a[0]).map(([, p, [x, y]]) => `<ellipse cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" rx="${(W * 0.27).toFixed(1)}" ry="${(H * 0.3).toFixed(1)}" fill="${m.deep}" opacity=".22"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" rx="${(W * 0.27).toFixed(1)}" ry="${(H * 0.3).toFixed(1)}" fill="url(#hatch2)"/>${['pc', 'sil'].map(k => `<use href="#${k}${p & 7}" ${k === 'pc' ? `class="${p & 8 ? 'blk' : 'wht'}"` : 'fill="none" stroke="#24142f" stroke-width="2.4" stroke-opacity=".7" stroke-linejoin="round"'} x="${(x - S / 2).toFixed(1)}" y="${(y - S * 0.88).toFixed(1)}" width="${S.toFixed(1)}" height="${S.toFixed(1)}"/>`).join('')}`).join('');
    // What the puzzle asks for.
    const g = goal || '', mate = /checkmate in (one|two|three)/i.exec(g), win = /queen/i.test(g) ? 5 : /rook/i.test(g) ? 4 : /knight/i.test(g) ? 2 : /bishop|piece/i.test(g) ? 3 : /promote/i.test(g) ? 1 : 0;
    const badge = mate ? `<text x="50" y="61" text-anchor="middle" font-family="Gabarito, Outfit, sans-serif" font-weight="800" font-size="28" fill="#5b3fd6">#${{ one: 1, two: 2, three: 3 }[mate[1].toLowerCase()]}</text>`
      : win ? `<use href="#pc${win}" class="blk" x="28" y="27" width="44" height="44"/>` : `<path d="M54 30l-14 21h10l-5 18 17-24h-10l6-15z" fill="#5b3fd6"/>`;
    const rn = rnd(70 + i * 13), dots = Array.from({ length: 9 }, () => `<circle cx="${(rn() * 400).toFixed(0)}" cy="${(rn() * 150).toFixed(0)}" r="${(1 + rn() * 2.2).toFixed(1)}" fill="${m.sun}" opacity="${(0.25 + rn() * 0.45).toFixed(2)}"/>`).join('');
    return `<svg class="persp tile" viewBox="0 0 400 350" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="${tint(m)}"><rect width="400" height="350" fill="url(#sky${i})"/><circle cx="${300 - i * 40}" cy="70" r="120" fill="url(#sun${i})" opacity=".85"/>${dots}` +
      `<ellipse cx="${cx}" cy="${(B + T + 20).toFixed(1)}" rx="${(N * W * 0.44).toFixed(1)}" ry="16" fill="${m.deep}" opacity=".28"/>` +
      `<g filter="url(#ink)"><path d="${poly([...left, ...shade(left).reverse()])}" fill="${m.black}"/><path d="${poly([...left, ...shade(left).reverse()])}" fill="url(#hatch2)"/><path d="${poly([...right, ...shade(right).reverse()])}" fill="${m.deep}"/><path d="${poly([...right, ...shade(right).reverse()])}" fill="url(#hatch)"/>` +
      `<path d="${poly([P(0, 0), P(N, 0), P(N, N), P(0, N)])}" fill="${m.floor[1]}"/><path d="${light}" fill="${m.floor[0]}"/><path d="${poly([P(0, 0), P(N, 0)])}" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" fill="none"/><path d="${poly([P(0, 0), P(N, 0), P(N, N), P(0, N)])}" fill="none" stroke="#24142f" stroke-opacity=".55" stroke-width="1.6" stroke-linejoin="round"/>${pieces}</g>` +
      `<g class="goal"><circle cx="50" cy="50" r="32" fill="#fff" opacity=".96"/><circle cx="50" cy="50" r="32" fill="none" stroke="#5b3fd6" stroke-opacity=".18" stroke-width="3.5"/>${badge}</g></svg>`;
  }

  /* The five scenes of the story, and the cover. Men are [piece, file, distance]; black pieces are the white ones plus 8. */
  /* Rain, in four sheets one behind the other. Each is a tile of drops that falls by exactly its own height and starts over, so the end of the loop
     is the beginning of it; a drop that is cut off by the lower edge goes on at the upper one. The sheets fall at their own speeds and the wind leans
     on all of them together, so the same picture never comes back. Near drops are long, quick and clear, far ones short, slower and pale. */
  const SHEETS = [
    { w: 210, h: 620, n: 64, len: 15, wide: 0.9, o: 0.34, s: 1.06 }, { w: 290, h: 760, n: 48, len: 27, wide: 1.2, o: 0.4, s: 0.93 },
    { w: 370, h: 940, n: 34, len: 42, wide: 1.6, o: 0.46, s: 0.85 }, { w: 530, h: 1180, n: 17, len: 66, wide: 2.3, o: 0.42, s: 0.79 }
  ];
  const rain = () => `<div class="rainfall" aria-hidden="true"><div class="wind">${SHEETS.map((q, k) => {
    const r = rnd(401 + k * 97), row = q.h / q.n;
    // One drop in every band of the tile, so none of them bunch up and no gap opens.
    const drops = Array.from({ length: q.n }, (_, i) => {
      const l = q.len * (0.65 + r() * 0.7), x = (4 + r() * (q.w - 8)).toFixed(1), y = i * row + r() * row, o = (0.45 + r() * 0.55).toFixed(2);
      return [y, y - q.h].filter(v => v + l > 0 && v < q.h).map(v => `<rect x="${x}" y="${v.toFixed(1)}" width="${q.wide}" height="${l.toFixed(1)}" rx="${q.wide / 2}" fill="url(#a)" opacity="${o}"/>`).join('');
    }).join('');
    const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="${q.w}" height="${q.h}"><linearGradient id="a" x2="0" y2="1"><stop stop-color="#cfe6f5" stop-opacity="0"/><stop offset=".7" stop-color="#dcedf8" stop-opacity=".75"/><stop offset="1" stop-color="#fff"/></linearGradient>${drops}</svg>`;
    return `<i style="--h:${q.h}px;--s:${q.s}s;opacity:${q.o};background-image:url('data:image/svg+xml,${encodeURIComponent(tile).replace(/'/g, '%27')}')"></i>`;
  }).join('')}</div><u class="bolt"></u></div>`;
  // Where the drops land: a ring that opens on the stone and is gone, each in its own time. Further away they are smaller and flatter.
  const r5 = rnd(41), splashes = Array.from({ length: 34 }, () => {
    const d = r5(), y = 148 + d * d * 108, k = (y - 112) / 100, s = 2.3 + r5() * 2.6, x = (r5() * 660 - 10).toFixed(0);
    return `<g class="splash" style="--d:${(s).toFixed(2)}s;animation-delay:${(-r5() * s).toFixed(2)}s;transform-origin:${x}px ${y.toFixed(1)}px"><ellipse cx="${x}" cy="${y.toFixed(1)}" rx="${(9 * k).toFixed(1)}" ry="${(2.9 * k).toFixed(1)}" stroke-width="${(1.1 * k).toFixed(2)}"/><path d="M${x - 2.4 * k} ${(y - 2 * k).toFixed(1)}l${(-1.6 * k).toFixed(1)} ${(-3.6 * k).toFixed(1)}M${x} ${(y - 2.4 * k).toFixed(1)}v${(-5 * k).toFixed(1)}M${+x + 2.4 * k} ${(y - 2 * k).toFixed(1)}l${(1.6 * k).toFixed(1)} ${(-3.6 * k).toFixed(1)}" stroke-width="${(0.9 * k).toFixed(2)}"/></g>`;
  }).join('');
  const motes = (seed, fill) => { const r = rnd(seed); return `<g fill="${fill}">${Array.from({ length: 16 }, (_, i) => `<circle class="mote" style="animation-delay:${(-r() * 9).toFixed(1)}s" cx="${(r() * 640).toFixed(0)}" cy="${(90 + r() * 130).toFixed(0)}" r="${(0.8 + r() * 1.5).toFixed(1)}" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`).join('')}</g>`; };
  const rays = (x, fill, o) => `<g fill="${fill}" opacity="${o}" class="rays">${[-64, -34, -10, 12, 36, 70].map((a, i) => `<path d="M${x} -40L${x + a * 5 - 26} 262h${30 + i % 3 * 16}z" opacity="${0.35 + i % 2 * 0.3}"/>`).join('')}</g>`;
  const SCENES = [
    { men: [[1, -1.05, 3.1], [4, 1.55, 3.7], [12, -3.6, 7.2], [14, 0.5, 8.6], [9, -1.7, 7.6], [9, 2.6, 7.8], [9, 4.4, 8.2], [10, 5.6, 9]], over: rays(430, '#ffe9b8', 0.2) + motes(5, '#fff3cf') },
    { men: [[1, -1.7, 3.3], [2, 0.75, 3.2], [14, 4, 7], [13, -4.2, 7.4], [12, -2.4, 8.6], [9, 2, 8.4], [9, 5.6, 8], [9, -0.4, 9]], over: rays(330, '#f7ffd0', 0.26) + motes(9, '#faffd6') },
    { men: [[3, 0.35, 3.1], [1, -1.55, 3.9], [10, 2.3, 5], [13, 3.75, 6.6], [14, 5.3, 8.4], [9, -3.8, 7.6], [9, -2.2, 8.4]], over: rays(190, '#fffbe6', 0.16) + motes(13, '#ffffff') },
    { men: [[5, 0.4, 3.05], [1, -1.35, 3.6], [2, 2.25, 4.1], [14, 4.3, 7], [12, 5.8, 7.6], [12, 2.8, 8.2], [11, -3.8, 7.4], [9, -2.2, 8], [9, 1.2, 8.8], [9, -5.4, 8.2]], over: `<g fill="none" stroke="#dff0fa" stroke-linecap="round">${splashes}</g>`, wet: true },
    { men: [[1, 0.1, 2.9], [14, 2.9, 5.6], [12, 4.5, 6.6], [13, -3.2, 6.2], [12, -4.9, 7.2], [11, 1.4, 7.4], [6, -1.7, 4], [9, -1.9, 8.2], [9, 3.3, 8]], over: rays(320, '#ffd98a', 0.14) + motes(17, '#ffdf9a') },
    // Queen Pip crosses the ice with the crown, Sir Hop beside her; the gray guards wait on the far side.
    { men: [[5, -0.6, 3], [2, 1.5, 3.6], [4, -2.9, 4.6], [13, 3.4, 6.8], [10, -3.6, 7.4], [12, 0.9, 8.2], [9, 5.2, 7.6], [9, -1.2, 8.8]], over: motes(33, '#ffffff') + motes(35, '#eef6ff') },
    // Home: the little pawns come out to meet her at the castle gate.
    { men: [[5, 0.2, 3.1], [1, -2, 3.8], [1, 2.4, 3.9], [1, -3.9, 4.6], [1, 4.2, 4.7], [6, 0.6, 6.4], [4, -2.4, 6.2], [4, 3, 6.3], [3, 1.9, 5.4], [2, -1.6, 5.3]], over: rays(320, '#fff0c4', 0.18) + motes(39, '#fff3cf') }
  ];
  const COVER = { men: [[1, -0.2, 2.45], [2, -1.95, 3.5], [4, -3.4, 4.5], [3, 1.5, 3.7], [6, 3, 4.4], [5, 4.7, 5.2], [14, 0.2, 7.6], [13, 1.5, 7.8], [12, 3.1, 8.2], [10, -1.4, 7.8], [11, -2.8, 8.2], [12, -4.4, 8.6], [9, 0.9, 6.7], [9, -0.7, 6.8], [9, 2.4, 7], [9, -2.3, 7]], over: rays(430, '#ffe9b8', 0.22) + motes(29, '#fff3cf') };
  function stage(i, s, label) {
    const m = MOOD[i], cam = camera(320, 112, 360, 0.82), w = 11;
    return `<svg class="scene" viewBox="0 0 640 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label || ''}" style="${tint(m)}"><rect width="640" height="260" fill="${m.haze}"/><g class="deep"><use href="#bd${i}" x="-20" y="-20" width="680" height="276" filter="url(#ink)"/></g>` +
      `<g filter="url(#ink)">${floor(cam, -w, w, 1.9, 13, m, i % 2)}</g><rect y="134" width="640" height="126" fill="url(#far${i})"/><g class="mist"><rect x="-60" y="84" width="760" height="78" fill="url(#fog${i})"/></g><g filter="url(#ink)">${men(cam, s.men, m, 1.18)}</g>${s.over}<rect width="640" height="260" fill="url(#dusk)" opacity=".8"/></svg>`;
  }
  const scene = (i, label) => stage(i, SCENES[i], label) + (SCENES[i].wet ? rain() : '');
  const cover = label => stage(0, COVER, label);
  // A round window onto a chapter, with the piece that stands for it.
  const medal = (t, i) => `<svg viewBox="0 0 100 100" aria-hidden="true" style="${tint(MOOD[i])}"><use href="#bd${i}" x="-70" y="-14" width="260" height="106"/>${floor(camera(50, 34, 92, 1.25), -5, 5, 2, 9, MOOD[i], i % 2)}<rect y="30" width="100" height="70" fill="url(#far${i})" opacity=".7"/>${men(camera(50, 34, 92, 1.25), [[t, 0, 2.15]], MOOD[i], 1.66)}</svg>`;

  // One icon family: 24px grid, two-pixel rounded strokes. A shape marked `du` is a soft fill under the lines, one marked `fl` is solid.
  const I = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    play: '<path d="M8 20h8M9 20c0-5 1-7 1-9h4c0 2 1 4 1 9M8.500 11h7"/><circle cx="12" cy="7" r="3.500"/>',
    board: '<path class="du" d="M12 4h5a3 3 0 0 1 3 3v5h-8zM12 12v8H7a3 3 0 0 1-3-3v-5z"/><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 4v16M4 12h16"/>',
    // Setting up a position: a pawn being put on the edge of a board.
    setup: '<path class="du" d="M3.500 17.500h4.250v3H5.500a2 2 0 0 1-2-2zM7.750 14.500H12v3H7.750zM12 17.500h4.250v3H12zM16.250 14.500h2.250a2 2 0 0 1 2 2v1h-4.250z"/><rect x="3.500" y="14.500" width="17" height="6" rx="2"/><circle class="fl" cx="12" cy="5.200" r="2.400"/><path class="fl" d="M8.800 13.200h6.400c.500 0 .800-.500.500-.900l-1.200-1.800c-.400-.600-.600-1.400-.600-2.100V8.300h-3.800v.100c0 .700-.200 1.500-.600 2.100l-1.200 1.800c-.300.400 0 .900.500.900z"/>',
    hand: '<path d="M8 12V6.500a1.500 1.500 0 0 1 3 0V11M11 10.500V5a1.500 1.500 0 0 1 3 0v5.500M14 11V6.500a1.500 1.500 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5a5 5 0 0 1-4-2l-3.200-4.300a1.500 1.500 0 0 1 2.300-1.900L8 13.800"/>',
    erase: '<path d="M9 19l-4.600-4.600a1.500 1.500 0 0 1 0-2.100l7.900-7.900a1.500 1.500 0 0 1 2.100 0l5.200 5.200a1.500 1.500 0 0 1 0 2.100L12 19M9 19h11M8.500 8.500l7 7"/>',
    puzzle: '<path d="M10 4a2 2 0 0 1 4 0v2h4v4h-1.500a2 2 0 0 0 0 4H18v5h-5v-1.500a2 2 0 0 0-4 0V19H5v-5H3.800M5 14v-4h1.500a2 2 0 0 0 0-4H10z"/>',
    book: '<path class="du" d="M12 7.500C9.500 5.800 6.500 5.300 3.500 5.300v12.200c3 0 6 .5 8.500 2.200 2.500-1.700 5.500-2.200 8.500-2.200V5.300c-3 0-6 .5-8.500 2.200z"/><path d="M12 7.500C9.500 5.800 6.500 5.300 3.500 5.300v12.200c3 0 6 .5 8.500 2.200 2.500-1.700 5.500-2.200 8.500-2.200V5.300c-3 0-6 .5-8.500 2.200zM12 7.500v12"/>',
    gear: '<path d="M5 6h8M17 6h2M5 12h2M11 12h8M5 18h6M15 18h4"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="18" r="2"/>',
    first: '<path d="M6.5 6.5v11"/><path class="fl" d="M17 7v10l-7-5z"/>', prev: '<path d="M14.5 5.5 8 12l6.5 6.5"/>', next: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>', last: '<path d="M17.5 6.5v11"/><path class="fl" d="M7 7v10l7-5z"/>',
    flip: '<path d="M8 19V5M4.5 8.5 8 5l3.5 3.5M16 5v14M12.5 15.5 16 19l3.5-3.5"/>', undo: '<path d="M9 13.5 4.5 9 9 4.5"/><path d="M5 9h9.5a5.5 5.5 0 0 1 0 11H11"/>',
    hint: '<path class="du" d="M12 3.5a6 6 0 0 0-3.5 10.900c.6.450 1 1.150 1 1.900v.7h5v-.7c0-.750.4-1.450 1-1.900A6 6 0 0 0 12 3.500z"/><path d="M12 3.500a6 6 0 0 0-3.500 10.900c.6.450 1 1.150 1 1.900v.7h5v-.7c0-.750.4-1.450 1-1.900A6 6 0 0 0 12 3.500zM9.500 20h5"/>',
    flag: '<path class="du" d="M6 5c4-2 8 2 12.500 0v9c-4.500 2-8.500-2-12.500 0z"/><path d="M6 21V5m0 0c4-2 8 2 12.500 0v9c-4.500 2-8.500-2-12.500 0"/>', plus: '<path d="M12 5v14M5 12h14"/>', copy: '<rect class="du" x="8.500" y="8.500" width="11.500" height="12" rx="2.500"/><rect x="8.500" y="8.500" width="11.500" height="12" rx="2.500"/><path d="M15.500 8.500V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8.500a2 2 0 0 0 2 2h2.500"/>',
    sound: '<path d="M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 10v4h3l5 4V6L7 10zM16 9.500l5 5M21 9.500l-5 5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>', star: '<path d="M12 4l2.400 5.200 5.600.700-4.100 3.900 1 5.600L12 16.700 7.100 19.400l1-5.600L4 9.900l5.600-.7z"/>',
    gift: '<path class="du" d="M4.500 11h15v7.500a1.500 1.500 0 0 1-1.500 1.500H6a1.500 1.500 0 0 1-1.500-1.500z"/><path d="M4.500 11h15v7.500a1.500 1.500 0 0 1-1.500 1.500H6a1.500 1.500 0 0 1-1.500-1.500zM3.500 7.500h17V11h-17zM12 7.500V20M12 7.500C10.500 4.200 7 3.800 7 5.900S10 7.500 12 7.500zM12 7.500c1.500-3.300 5-3.700 5-1.600S14 7.500 12 7.500z"/>',
    stepb: '<path class="fl" d="M15 6.500v11L7.500 12z"/>', stepf: '<path class="fl" d="M9 6.500v11l7.500-5.500z"/>', bars: '<path class="fl" d="M5 15h3v4.500H5zM10.500 10.500h3v9h-3zM16 6h3v13.500h-3z"/>',
    lock: '<rect class="du" x="5.500" y="10.500" width="13" height="10" rx="2.500"/><rect x="5.500" y="10.500" width="13" height="10" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500M12 14.500v2"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', retry: '<path d="M4.500 12a7.500 7.500 0 1 0 2.200-5.300L4.500 9"/><path d="M4.500 4.500V9H9"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>', moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>', auto: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M9 20h6M12 16v4"/>',
    pause: '<path d="M9 6v12M15 6v12"/>', lens: '<circle class="du" cx="10.500" cy="10.500" r="6.500"/><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.300 15.300 20 20"/>', branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10M18 10c0 5-12 2-12 7"/>', shrink: '<path d="M9 4v4a1 1 0 0 1-1 1H4M20 9h-4a1 1 0 0 1-1-1V4M15 20v-4a1 1 0 0 1 1-1h4M4 15h4a1 1 0 0 1 1 1v4"/>', full: '<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/>', run: '<path class="fl" d="M8.500 6v12l9.500-6z"/>', map: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14"/>', crown: '<path d="M4 18.500h16M4.500 15.500L3.500 7.500l4.700 3.700L12 5l3.800 6.200 4.700-3.700-1 8z"/>', layers: '<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>'
  };
  // A bot's rating, the same everywhere and as plain as it gets: the number, and the word after it in small grey letters.
  const elo = n => `<span class="elo"><span class="en">${n}</span><i class="et">Elo</i></span>`;
  const icon = (n, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  /* The signs of the menu: every page has a piece of its own, and it is the same one everywhere on the site. Home is a house and Settings a wheel. The
     cuts (`.cut`) take the colour of whatever lies behind the sign. */
  const eye = '<g class="cut"><ellipse cx="46" cy="30.500" rx="4.800" ry="6.300"/><circle cx="22" cy="41" r="2.600"/></g>', man = t => SHAPE[t].s;
  const cog = Array.from({ length: 8 }, (_, i) => [[-0.2, 33], [-0.135, 44], [0.135, 44], [0.2, 33]].map(([a, r]) => { const t = i * Math.PI / 4 + a; return `${(50 + Math.cos(t) * r).toFixed(1)} ${(50 + Math.sin(t) * r).toFixed(1)}`; }).join('L')).join('L');
  const PAGE = { play: 2, howto: 1, puzzles: 3, openings: 4, analysis: 5, preferences: 6 };
  const SIGN = {
    home: '<path d="M45.500 12.500a7 7 0 0 1 9 0L88 40.500c4 3.400 1.600 10-3.600 10H82V80a9 9 0 0 1-9 9H27a9 9 0 0 1-9-9V50.500h-2.400c-5.200 0-7.600-6.600-3.600-10z"/><path d="M40 89V68a10 10 0 0 1 20 0v21z" class="cut"/>',
    play: man(2) + eye, howto: man(1),
    // Two knights, face to face.
    bots: `<g transform="translate(-4 22) scale(.6)">${man(2)}</g><g transform="matrix(-.6 0 0 .6 104 22)">${man(2)}</g><path d="M50 8l3.500 9 9 3.500-9 3.500-3.500 9-3.500-9-9-3.500 9-3.500z"/>`, puzzles: man(3), openings: man(4), analysis: man(5),
    preferences: `<path d="M${cog}z" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><circle cx="50" cy="50" r="14.500" class="cut"/>`
  };
  const menu = n => `<i class="mn" aria-hidden="true"><svg viewBox="0 0 100 100">${SIGN[n]}</svg></i>`;
  const logo = `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="var(--logo, var(--main))"/><g transform="translate(5.200 4.600) scale(.385)" fill="var(--logo2, #fff)">${man(2)}<g fill="var(--logo, var(--main))"><ellipse cx="46" cy="30.500" rx="5" ry="6.600"/><circle cx="22" cy="41" r="2.800"/></g></g></svg>`;

  return { defs, piece, diagram, view, tile, icon, elo, menu, logo, PAGE, scene, cover, medal, MOOD, SHAPE, WORDS, NAMES };
})();
