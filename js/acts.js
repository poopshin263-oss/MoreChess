/* The pieces as actors. In an opening video, and when a game ends, a piece wakes up: two round hands appear beside it, and it does something with real
   things. It puts on sunglasses, gets chained up, falls asleep under a nightcap or waves a white flag. It never has a face. A piece is turned wood, and
   what it feels is in how it stands, what its hands do and what happens around it.
   An act is a function of the time alone: `PLAY[kind](l, B, o)` says what can be seen `l` milliseconds after it began. It gives back how the body stands
   (`x`, `y` in squares, `y` up; `r` in degrees; `sx`, `sy`) and two drawings, `back` behind the piece and `front` before it. So a video can show any
   moment of it, and the board of a game runs the same thing with a clock. After its beginning every act goes on in a loop for as long as it is needed.
   All measures are those of the pieces in art.js: a square is 100 x 100, and the drawing may reach 60 to 80 beyond it. */
const Acts = (() => {
  const { sin, cos, abs, exp, PI } = Math, TAU = PI * 2;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, n = v => +v.toFixed(2), mix = (a, b, p) => a + (b - a) * p;
  const part = (l, a, b) => clamp((l - a) / (b - a)), soft = p => p * p * (3 - 2 * p), out = p => 1 - (1 - p) ** 3, into = p => p ** 3;
  const spring = (l, slow = 95, fast = 66) => l <= 0 ? 0 : 1 - exp(-l / slow) * cos(l / fast), ring = (l, slow = 110, fast = 42) => l <= 0 ? 0 : exp(-l / slow) * cos(l / fast);
  // Values along a list of [time, ...values], gently from one to the next.
  const key = (l, F) => { if (l <= F[0][0]) return F[0].slice(1); for (let i = 1; i < F.length; i++) if (l < F[i][0]) { const a = F[i - 1], b = F[i], p = soft((l - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => mix(v, b[j + 1], p)); } return F[F.length - 1].slice(1); };
  // Values along a list of [time, ...values] on one smooth curve that goes through all of them: it does not stop at each one, only at the start and the end.
  const glide = (l, F) => {
    const z = F.length - 1; if (l <= F[0][0]) return F[0].slice(1); if (l >= F[z][0]) return F[z].slice(1);
    let i = 0; while (l >= F[i + 1][0]) i++;
    let p = (l - F[i][0]) / (F[i + 1][0] - F[i][0]);
    p = z === 1 ? soft(p) : i === 0 ? p * p * (2 - p) : i === z - 1 ? 1 - (1 - p) * (1 - p) * (1 + p) : p;
    const A = F[Math.max(0, i - 1)], B = F[i], C = F[i + 1], D = F[Math.min(z, i + 2)];
    return B.slice(1).map((b, j) => { const a = A[j + 1], c = C[j + 1], d = D[j + 1]; return 0.5 * (2 * b + (c - a) * p + (2 * a - 5 * b + 4 * c - d) * p * p + (3 * b - a - 3 * c + d) * p * p * p); });
  };
  // The time inside a loop of `T` that starts at `from`, or -1 before that.
  const loop = (l, from, T) => l < from ? -1 : (l - from) % T;

  /* ---------- paint ---------- */
  const fills = {
    gold: ['#fff0a8', '#ffc933', '#f09000'], red: ['#ff9aa8', '#f4385a', '#b80f3c'], blue: ['#b4e6ff', '#3d9dfa', '#1551bd'], violet: ['#cdb4ff', '#8552f5', '#4a1db5'],
    steel: ['#ffffff', '#d4dcf0', '#8d9bc0'], ink: ['#5a4690', '#2b1a52', '#140a2c'], flame: ['#ffb21f', '#ff6a1f', '#e0222b'], butter: ['#fffbe0', '#ffe66b', '#ffb01f'], cloth: ['#ffffff', '#f4f1ff', '#cfc6ec'], wood: ['#e0a873', '#b0703c', '#7b4520']
  };
  const defs = () => `<svg class="ak-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(fills).map(([k, [a, b, c]]) => `<linearGradient id="ak-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')}<radialGradient id="ak-bubble" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#d7f0ff" stop-opacity=".5"/><stop offset="1" stop-color="#8fc6ff" stop-opacity=".75"/></radialGradient></defs></svg>`;
  const col = c => c[0] === '#' ? c : `url(#ak-${c})`;
  const f = (d, fill, more = '') => `<path d="${d}" fill="${col(fill)}" ${more}/>`, line = (d, w, c, more = '') => `<path d="${d}" fill="none" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const shine = (d, w = 2, o = 0.85) => line(d, w, '#ffffff', `opacity="${o}"`);
  const g = (html, t, o) => o !== undefined && o <= 0 ? '' : `<g transform="${t}"${o !== undefined && o < 1 ? ` opacity="${n(o)}"` : ''}>${html}</g>`;
  const at = (x, y, k = 1, r = 0, kx) => `translate(${n(x)} ${n(y)})${r ? ` rotate(${n(r)})` : ''}${k !== 1 || kx !== undefined ? ` scale(${n(kx === undefined ? k : kx)} ${n(k)})` : ''}`;
  const burst = (k, R, r, turn = -PI / 2) => 'M' + Array.from({ length: k * 2 }, (_, i) => { const a = turn + i * PI / k, d = i % 2 ? r : R; return `${n(cos(a) * d)} ${n(sin(a) * d)}`; }).join('L') + 'z';
  const STAR = burst(5, 10, 4.600), HEART = 'M0 9C-7.500 3.200-11-.8-11-5-11-8.700-8.200-11-5.200-11-3-11-1.100-9.800 0-7.800 1.100-9.800 3-11 5.200-11 8.200-11 11-8.700 11-5 11-.8 7.500 3.200 0 9z';
  const gleam = (x, y, s, o = 1) => s <= 0.02 ? '' : `<path transform="${at(x, y, s)}" opacity="${n(o)}" d="M0-9Q.8-.8 9 0 .8.8 0 9-.8.8-9 0-.8-.8 0-9z" fill="#fff"/>`;
  const shadow = html => `<g transform="translate(.8 1.900)" class="ak-low">${html}</g>`;
  // A drop of sweat, its point at 0, 0.
  const DROP = 'M0 0C2.600 3.800 4.300 5.900 4.300 8.400a4.300 4.300 0 0 1-8.600 0C-4.300 5.900-2.600 3.800 0 0z';
  const drop = (x, y, k, r = 0, o = 1) => g(f(DROP, 'blue') + shine('M-1.900 7.600c-.3 1-.2 1.700.1 2.500', 1.300), at(x, y, k, r), o);

  /* ---------- hands ---------- */
  /* A hand is a plain round ball in the colour of its own piece, white or black, with the piece's own edge. No fingers: what it does is said by where it
     goes. Callers still say what kind of hand they mean (`open`, `point`, `thumb`, `fist`); all of them look the same. */
  const hand = (x, y, r = 0, kind = 'fist', k = 1.150, flip = 1, o) => g('<ellipse cx=".8" cy="2.600" rx="7" ry="6.600" class="ak-low"/><circle r="6.400" class="ak-hand"/><path d="M-3.600-2.400a4.600 4.600 0 0 1 3-2.600" class="ak-hand-lit"/>', at(x, y, k, r, k * flip), o);

  /* ---------- measures ---------- */
  /* Where things go on each piece: glasses and a spyglass [x, y, size], the top of its head, the middle and half width of the head, the
     height of headphones, where its hands rest and where a medal goes. The knight is seen from the side. */
  const BODY = {
    1: { sight: [[43.200, 30, 0.95], [56.800, 30, 0.95]], top: 14.500, hx: 50, w: 17, ear: 31, lx: 25, rx: 75, hy: 60, chest: [50, 65] },
    2: { one: true, sight: [[45.500, 30, 1.150]], top: 5, hx: 54, w: 15, ear: 27, lx: 24, rx: 84, hy: 66, chest: [56, 62] },
    3: { sight: [[42.300, 45, 0.95], [56.300, 46.500, 0.95]], top: 7, hx: 50, w: 20, ear: 45, lx: 22, rx: 78, hy: 64, chest: [50, 73] },
    4: { sight: [[42.800, 51, 0.98], [57.200, 51, 0.98]], top: 11, hx: 50, w: 25, ear: 29, lx: 20, rx: 80, hy: 61, chest: [50, 78] },
    5: { sight: [[42.400, 42, 0.95], [57.600, 42, 0.95]], top: 8.500, hx: 50, w: 25, ear: 42, lx: 17, rx: 83, hy: 62, chest: [50, 70] },
    6: { sight: [[42.400, 41.500, 0.98], [57.600, 41.500, 0.98]], top: 1.500, hx: 50, w: 25, ear: 41, lx: 17, rx: 83, hy: 62, chest: [50, 70] },
    0: { sight: [[41, 45, 1.300], [59, 45, 1.300]], top: 10, hx: 50, w: 39, ear: 48, lx: 10, rx: 90, hy: 66, chest: [50, 76] }
  };
  const centre = B => B.one ? B.sight[0] : [(B.sight[0][0] + B.sight[1][0]) / 2, (B.sight[0][1] + B.sight[1][1]) / 2];

  /* ---------- props ---------- */
  // Sunglasses, 0, 0 between the lenses. `open` 0..1 unfolds them. From the side there is one lens, the edge of the other, and the arm that goes to the ear.
  const glasses = (B, spark, open = 1) => {
    if (B.one) return shadow(f('M-9-6.800h15a3 3 0 0 1 3 3C9 4 5.500 8.600 0 8.600S-9 5-9-1z', '#1c0a40')) + line('M8.500-4.800L22-7.500', 3, 'ink') + f('M-13.500-6.200c-3 0-4 3-3.600 6C-16.700 3.500-14.500 5-12 4.600L-11-6.200z', 'ink') + line('M-12-4h4', 2.400, '#2b1a52') + f('M-10-7.500h16.500a3.200 3.200 0 0 1 3.200 3.200C9.700 4 6 9.200-.2 9.200S-10 5.500-10-1.500z', 'ink') + f('M-7.600-5.200H6.200C6.400 2 4 7-.3 7S-7.600 3.500-7.600-1.500z', 'violet') + shine(`M${n(-5.500 + spark * 9)}-3.500l-3 6.500`, 2.400, 0.85);
    const F = 'M-27-10.500c9-2.700 45-2.700 54 0l-.6 5.500C25 7 20.500 14.500 13.500 14.500c-7 0-10-6.500-11.200-15h-4.600c-1.200 8.500-4.200 15-11.200 15C-20.500 14.500-25 7-26.400-5z';
    return `<g transform="scale(${n(B.g * (0.2 + 0.8 * open))} ${n(B.g)})">${shadow(f(F, '#1c0a40'))}${f(F, 'ink')}${f('M-22.500-7c5-1.200 12.500-1.500 17.800-.9-.3 10-3.300 18-8.800 18-5 0-8-6.600-9-17.100zM22.500-7c-5-1.200-12.500-1.500-17.800-.9.3 10 3.300 18 8.800 18 5 0 8-6.600 9-17.100z', 'violet')}<g opacity=".9">${[-13.500, 13.500].map(x => `<path d="M${n(x - 5 + spark * 13 - 3)}-6l5 0-5 14-4 0z" fill="#fff" opacity="${spark > 0 && spark < 1 ? 0.95 : 0.35}"/>`).join('')}</g></g>`;
  };
  for (const k in BODY) { const B = BODY[k]; if (!B.one) B.g = (B.sight[1][0] - B.sight[0][0]) / 27 * 1.180; }
  const SHIELD = 'M0-18.500l16 5.300V-2C16 8.300 9.400 15 0 19.600-9.400 15-16 8.300-16-2v-11.200z';
  const shield = check => shadow(f(SHIELD, '#1c0a40')) + f(SHIELD, 'gold') + f('M0-14l11.800 3.900v8.200C11.800 5.700 7.200 11 0 14.700-7.200 11-11.800 5.700-11.800-1.900v-8.200z', 'violet') + f('M0-14v28.700C-7.200 11-11.800 5.700-11.800-1.900v-8.200z', '#ffffff', 'opacity=".2"') + (check > 0 ? `<path d="M-5.600.2L-1.200 4.600 6.400-4.600" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="${n(1 - check)}"/>` : '');
  // The grip is at 0, 0 and the point is up.
  const sword = () => shadow(f('M0-46l4.200 6v30h-8.400v-30z', '#1c0a40')) + f('M-2.300-5h4.600V7h-4.600z', 'violet') + '<circle cy="8.600" r="3.200" fill="url(#ak-gold)"/>' + f('M0-46l4.200 6v30h-8.400v-30z', 'steel') + f('M0-46l4.200 6v30H0z', '#7585b0', 'opacity=".55"') + f('M-8.500-11h17a2.500 2.500 0 0 1 0 5h-17a2.500 2.500 0 0 1 0-5z', 'gold') + shine('M-7-9.400h7', 1.200);
  const CROWN = 'M-14 9L-17-7.500-8.500-1.500 0-14 8.500-1.500 17-7.500 14 9z';
  const crown = () => shadow(f(CROWN, '#1c0a40')) + f(CROWN, 'gold') + f('M0-14L8.500-1.500 17-7.500 14 9H0z', '#d06c00', 'opacity=".2"') + '<rect x="-15" y="7" width="30" height="6" rx="2.600" fill="url(#ak-gold)"/><circle cx="-17" cy="-9" r="2.900" fill="url(#ak-red)"/><circle cx="17" cy="-9" r="2.900" fill="url(#ak-red)"/><circle cy="-15.500" r="3.300" fill="url(#ak-violet)"/>' + f('M0-.5L3 3.500 0 7.500-3 3.500z', 'red') + shine('M-11 5.500l-1.200-6', 1.700, 0.8);
  const padlock = up => shadow(f('M-9-2h18v15H-9z', '#1c0a40')) + g(line('M-5.600 1v-6.500a5.600 5.600 0 0 1 11.200 0V1', 3.600, 'steel'), `translate(0 ${n(-up)})`) + '<rect x="-9.500" y="-2" width="19" height="16" rx="4" fill="url(#ak-gold)"/>' + shine('M-6 1.200H2', 1.700, 0.9) + f('M0 3a2.600 2.600 0 0 1 1.500 4.700L2.200 11h-4.400l.7-3.300A2.600 2.600 0 0 1 0 3z', 'ink');
  // A chain along a curve: links seen from the front and from the side by turns. `to` is how much of it is there.
  function chain(p0, p1, p2, links, to) {
    let s = '';
    for (let i = 0; i < links; i++) {
      const t = (i + 0.5) / links; if (t > to) break;
      const u = 1 - t, x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1], a = Math.atan2(2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])) * 180 / PI;
      s += g(i % 2 ? line('M-2.600 0H2.600', 3, '#e4e9f7') + line('M-2.600.9H2.600', 0.9, '#6f7ca6') : '<rect x="-4.200" y="-2.900" width="8.400" height="5.800" rx="2.900" fill="none" stroke="#5c6890" stroke-width="3"/><rect x="-4.200" y="-3.200" width="8.400" height="5.800" rx="2.900" fill="none" stroke="url(#ak-steel)" stroke-width="2"/>', at(x, y, 1, a));
    }
    return s;
  }
  const spyglass = p => [[0, 7, 'violet', 11], [p * 11, 8.400, 'ink', 11], [p * 21, 10.400, 'violet', 13]].map(([x, h, c, w], i) => `<rect x="${n(x)}" y="${-h / 2}" width="${w}" height="${h}" rx="1.200" fill="url(#ak-${c})"/><rect x="${n(x + w - 2.200)}" y="${-h / 2 - 0.700}" width="3" height="${h + 1.400}" rx="1" fill="url(#ak-gold)"/>${shine(`M${n(x + 2)} ${-h / 2 + 1.800}h${w - 6}`, 1.100, 0.6)}`).join('') + `<ellipse cx="${n(p * 21 + 13.600)}" rx="2" ry="4.800" fill="#bfe9ff"/>`;
  const NOTE = line('M-4.500 6V-8L7-11V2.500', 2.800, 'violet') + f('M-4.500-10L7-13v4.500L-4.500-5.500z', 'violet') + '<ellipse cx="-7.200" cy="6.600" rx="4" ry="3" transform="rotate(-18 -7.200 6.600)" fill="url(#ak-violet)"/><ellipse cx="4.300" cy="3.100" rx="4" ry="3" transform="rotate(-18 4.300 3.100)" fill="url(#ak-violet)"/>';
  const nightcap = (w, sway) => { const k = w / 17; return `<g transform="scale(${n(k)})">${shadow(f('M-17 3C-15-9-6-19 8-19 22-19 30-9 30 4L24 5C23-3 19-6 15-5 15-1 16 1 17 3z', '#1c0a40'))}${f(`M-16.500 2C-15-9-7-18.500 7-18.500 ${n(20 + sway)}-18.500 ${n(28 + sway)}-9 ${n(28 + sway * 1.500)} 3L${n(23 + sway * 1.500)} 4C22-3.500 18.500-6 15-5.500 15.500-2 16 0 16.500 2z`, 'violet')}${line(`M-9-10.500L-5.500 1M1-17L4 1M${n(13 + sway * 0.5)}-18L14-6`, 2.600, '#d9c6ff', 'opacity=".55"')}<rect x="-19" y="-1.500" width="38" height="8" rx="4" fill="url(#ak-cloth)"/><circle cx="${n(26 + sway * 1.600)}" cy="6.500" r="5" fill="url(#ak-cloth)"/></g>`; };
  const BOX = 'M-13-4h26v15.500a2.500 2.500 0 0 1-2.500 2.500h-21A2.500 2.500 0 0 1-13 11.500z';
  const boxLow = () => shadow(f(BOX, '#1c0a40')) + f(BOX, 'violet') + f('M-3-4h6v18h-6z', 'gold') + f('M-13-3.500h26v3h-26z', '#2a0b4d', 'opacity=".25"'), boxLid = () => f('M0-9C-3-17-13-18-12-12.500-11-9-5-8.500 0-8.500zM0-9C3-17 13-18 12-12.500 11-9 5-8.500 0-8.500z', 'gold') + f('M-1.500-9.500C-4-13-8.500-14.500-9-12.500-9-10.600-5-9.600-1.500-9.500zM1.500-9.500C4-13 8.500-14.500 9-12.500 9-10.600 5-9.600 1.500-9.500z', '#c96a00', 'opacity=".4"') + '<rect x="-15.500" y="-9" width="31" height="7" rx="2.200" fill="url(#ak-violet)"/>' + f('M-3.500-9h7v7h-7z', 'gold') + shine('M-12.500-7h6', 1.400, 0.6);
  const TONGUES = [[-15, 0.8, 0], [15, 0.8, 1.700], [-8, 1.050, 3.100], [8, 1.050, 4.400], [0, 1.350, 5.600]];
  const flame = (k, l, p) => g(f('M0 0C-9 0-13-7-11-15-9.500-21-6-23-6.500-30-1-27 1-23 1-18 3.500-20 4-23 3.500-26 9.500-21 13-13 11-7 9.500-2.500 5 0 0 0z', 'flame') + f('M0-1C-5-1-7.500-5-6-9.500-5-13-2.500-14-2.500-18 1.500-15.500 2-13 2-10.500 3.200-11.500 3.600-13 3.500-14.500 7-11 7.500-7 6-4 4.800-1.800 2.500-1 0-1z', 'butter'), `scale(${n(k * (1 + 0.05 * sin(l / 70 + p)))} ${n(k * (1 + 0.13 * sin(l / 83 + p * 2)))}) skewX(${n(sin(l / 110 + p) * 7)})`);
  const flag = l => { const W = 31, p = []; for (let i = 0; i <= 10; i++) { const x = i / 10 * W, a = i / 10 * 3.600; p.push([x, x * 0.1 * sin(l / 105 - a) + 0.12 * x * cos(l / 210 - a)]); } const top = p.map(([x, y]) => `${n(x)} ${n(y - 43)}`), low = p.map(([x, y]) => `${n(x)} ${n(y - 22 + sin(l / 140 - x / 8) * x * 0.03)}`).reverse(), d = `M${top.join('L')}L${low.join('L')}z`; return shadow(f(d, '#1c0a40')) + f('M-1.400-46h2.800V9a1.400 1.400 0 0 1-2.800 0z', 'wood') + '<circle cy="-47" r="2.700" fill="url(#ak-gold)"/>' + f(d, 'cloth', 'stroke="#9a83e2" stroke-width="1.500" stroke-linejoin="round"') + [0.35, 0.7].map(q => { const x = q * W, y = x * 0.1 * sin(l / 105 - q * 3.600) + 0.12 * x * cos(l / 210 - q * 3.600); return line(`M${n(x)} ${n(y - 41)}q2 9 0 17`, 1.600, '#b7a9e0', 'opacity=".55"'); }).join(''); };
  const clock = (turn, shake) => line('M-8 10l-3.500 5M8 10l3.500 5', 3, 'ink') + shadow('<circle r="14" fill="#1c0a40"/>') + g(f('M-12.500-9.500a6.200 6.200 0 0 1 9.500-6.500zM12.500-9.500a6.200 6.200 0 0 0-9.500-6.500z', 'gold') + line('M0-14v-4', 2.400, '#2b1a52') + '<circle cy="-19" r="2.300" fill="url(#ak-ink)"/>', `rotate(${n(shake * 0.6)})`) + '<circle r="14" fill="url(#ak-violet)"/><circle r="10.800" fill="#fff"/>' + line('M0-9.200v1.600M0 9.200v-1.600M-9.200 0h1.600M9.200 0h-1.600', 1.600, '#2b1a52') + `<path d="M0 1.200V-8" stroke="#2b1a52" stroke-width="1.900" stroke-linecap="round" transform="rotate(${n(turn)})"/><path d="M0 1V-5.200" stroke="#f4385a" stroke-width="2.300" stroke-linecap="round" transform="rotate(${n(turn / 12 - 8)})"/><circle r="1.700" fill="#2b1a52"/>`;
  const paddle = () => f('M-1.700 0h3.400V13a1.700 1.700 0 0 1-3.400 0z', 'wood') + shadow('<circle cy="-11" r="13" fill="#1c0a40"/>') + '<circle cy="-11" r="13" fill="#fff"/><path d="M0-24a13 13 0 0 0 0 26z" fill="#2b2238"/><circle cy="-11" r="12" fill="none" stroke="url(#ak-gold)" stroke-width="2.200"/><path d="M-6.900-15.300l-1.900 1.100v-2.300l2.500-1.600h1.800v8.200h-2.400z" fill="#fff"/><path d="M3.900-18.500L-3.200-3.500" stroke="#8b5cf6" stroke-width="1.800" stroke-linecap="round"/><path d="M1.800-3.700v-1.500l3-2.600c.6-.6.900-.9.900-1.400s-.4-.8-1-.8c-.7 0-1.100.5-1.100 1.200H1.700c0-1.800 1.200-2.900 3.100-2.900s3 1 3 2.400c0 1-.5 1.700-1.600 2.600l-1.300 1.200h3v1.800z" fill="#2b2238"/>';

  // Stars and rings that go round a head: the ones behind it and the ones in front.
  const orbit = (l, B) => {
    const all = Array.from({ length: 5 }, (_, i) => { const a = l / 330 + i * TAU / 5, x = B.hx + cos(a) * (B.w + 12), y = B.top - 1 + sin(a) * 5.500, z = (0.52 + 0.14 * sin(a)) * spring(l - 120 - i * 60, 90, 60); return [sin(a) > 0, i % 2 ? g('<circle r="5" fill="none" stroke="url(#ak-violet)" stroke-width="3"/>', at(x, y, z)) : g(f(STAR, 'gold', 'stroke="#ffc933" stroke-width="1.600" stroke-linejoin="round"'), at(x, y, z * 1.100, l / 6))]; });
    return [false, true].map(v => all.filter(q => q[0] === v).map(q => q[1]).join(''));
  };

  /* ---------- the acts ---------- */
  /* `o.v` counts how often this act was seen before, so the second time may look different; `o.X(x)` mirrors a place when the piece stands at the right edge of
     the board and has more room on its left, `o.s` is 1 or -1 to go with it. */
  const PLAY = {
    // Sunglasses. Out from behind the back, a flick to open them, on. Every other time they fall from the sky and land just right.
    cool(l, B, o) {
      const c = centre(B), [x0, y0] = c, sky = o.v % 2 === 1, on = sky ? 640 : 900, idle = Math.max(0, l - on), k = ring(idle, 120, 46), sp = loop(l, on + 160, 2600), spark = sp >= 0 ? part(sp, 0, 420) : 0, sway = soft(part(idle, 300, 900)) * sin(idle / 520) * 3.500;
      let front, back = '';
      if (l >= on) {
        const [hx, hy, hr] = key(idle, [[0, B.one ? x0 + (o.s > 0 ? 20.5 : -12) : o.X(x0 + 17), y0 + (B.one ? -6 : 2), (B.one ? 0 : -30) * o.s], [320, o.X(B.rx + 2), B.hy - 14, 8 * o.s], [380, o.X(B.rx + 2), B.hy - 14, 8 * o.s]]);
        front = g(glasses(B, spark), at(x0, y0 + 0.6 + (sky ? k * 2.400 : 0), 1, sky ? k * -5 : 0)) + gleam(o.X(x0 + (B.one ? 8 : 17 * B.g)), y0 - 6, sp >= 0 ? sin(clamp(sp / 620) * PI) * 0.9 : 0) + (sky ? '' : hand(hx, hy + sin(idle / 260) * 0.8, hr, idle > 240 ? 'thumb' : 'fist', 1.150, -o.s));
        return { r: sway - k * (sky ? 0 : 4), y: sky ? -k * 0.03 : 0, sy: 1 - (sky ? k * 0.09 : k * 0.03), sx: 1 + (sky ? k * 0.07 : 0), back, front };
      }
      if (sky) {
        const p = into(part(l, 130, on)), y = mix(-95, y0, p);
        front = g(glasses(B, 0), at(x0, y, 1, (1 - p) * -540));
        return { y: 0, sy: 1 + 0.04 * part(l, 100, 300), front, back };
      }
      if (B.one && !sky) {
        /* The knight is seen from the side, so it puts them on the way a person does: it holds them by the arm, lifts them up in front of its eye and slides
           them back onto it, all in one go. It faces left whichever hand it uses, so they always come from in front of its nose. Its head goes back a little
           to meet them. */
        const grip = o.s > 0 ? [20.5, -6.8] : [-12, 0.5], R = a => [grip[0] * cos(a * PI / 180) - grip[1] * sin(a * PI / 180), grip[0] * sin(a * PI / 180) + grip[1] * cos(a * PI / 180)];
        const [hx0, hy0] = [o.X(B.rx), B.hy];
        if (l < 260) { const p = soft(part(l, 0, 260)); return { r: 3 * o.s * p, back: hand(mix(hx0, o.X(B.rx + 10), p), mix(hy0, hy0 + 6, p), 20 * o.s * p, 'fist', 1.150, o.s), front: '' }; }
        const [gx, gy, gr] = glide(l, [[260, o.X(B.rx + 4) - grip[0], B.hy - 4, 24 * o.s], [420, x0 - 13, y0 + 13, -2], [580, x0 - 12, y0 - 9, -12], [750, x0 - 4, y0 - 3, -4], [on, x0, y0 + 0.6, 0]]);
        const [dx, dy] = R(gr), lift = part(l, 260, 420), pic = g(glasses(B, 0), at(gx, gy, 0.75 + 0.25 * soft(lift), gr)) + hand(gx + dx, gy + dy, gr * 0.5, 'fist', 1.150, o.s);
        const lean = glide(l, [[260, 3 * o.s], [560, -2 * o.s], [on, 4 * o.s]])[0];
        return l < 330 ? { r: lean, back: pic, front: '' } : { r: lean, y: 0.012 * part(l, 600, on), back: '', front: pic };
      }
      const [hx, hy, hr, gr] = key(l, [[0, o.X(B.rx), B.hy, 0, 0], [130, o.X(B.rx + 4), B.hy, 20 * o.s, 0], [330, o.X(62), B.hy + 8, -40 * o.s, -80 * o.s], [540, o.X(B.rx + 13), y0 - 2, 14 * o.s, 24 * o.s], [660, o.X(B.rx + 13), y0 - 5, 4 * o.s, -14 * o.s], [on, o.X(x0 + 17), y0 + 2, -30 * o.s, 0]]);
      const held = l > 330, off = [mix(-13 * o.s, x0 - o.X(x0 + 17), soft(part(l, 660, on))), mix(-9, -2, soft(part(l, 660, on)))], pic = hand(hx, hy, hr, 'fist', 1.150, o.s) + (held ? g(glasses(B, 0, soft(part(l, 560, 650))), at(hx + off[0], hy + off[1], 0.8 + 0.2 * part(l, 660, on), gr)) : '');
      const look = part(l, 330, 540); front = '';
      if (l < 400) back = pic; else front += pic;
      return { r: key(l, [[0, 0], [300, 5 * o.s], [540, -3 * o.s], [on, 0]])[0], front, back };
    },

    // Afraid, in three ways: shaking and wiping its head; ducking with both hands on top; trembling fists held close.
    sweat(l, B, o) {
      const c = centre(B), v = o.v % 3, shake = sin(l / 19) * (0.5 + 0.5 * sin(l / 410)) * 0.9, edge = B.one ? 10 : B.sight[1][0] - c[0] + 7;
      const beads = [[1, 0, 1500, 1], [-1, 700, 1700, 0.8]].map(([s, from, T, k]) => { const u = loop(l, 260 + from, T) / T; return u < 0 ? '' : drop(c[0] + s * edge + s * 3 * u, c[1] - 13 + into(u) * 34 + 3 * u, k * 0.86 * spring(u * T, 70, 50), s * -8, 1 - part(u, 0.8, 1)); }).join('');
      if (v === 1) {
        const up = out(part(l, 90, 330)), cover = i => { const side = i ? 1 : -1; return hand(mix(i ? B.rx : B.lx, B.hx + side * B.w * 0.62, up), mix(B.hy, B.top + 7, up) + shake, -62 * side * up, 'open', 1.180, side); };
        return { x: shake * 0.014, sy: 1 - 0.13 * up - 0.02 * abs(sin(l / 420)), sx: 1 + 0.05 * up, back: '', front: beads + cover(0) + cover(1) };
      }
      const wipe = loop(l, 900, 3000);
      let hands = '';
      if (v === 2) { const up = out(part(l, 90, 320)); hands = hand(mix(B.lx, B.chest[0] - 8, up), B.chest[1] - 4 + shake * 1.6, 24 * up) + hand(mix(B.rx, B.chest[0] + 8, up), B.chest[1] - 4 - shake * 1.6, -24 * up, 'fist', 1.150, -1); }
      else { const [x, y, r] = wipe < 0 ? [o.X(B.rx), B.hy, 0] : key(wipe, [[0, o.X(B.rx), B.hy, 0], [260, o.X(c[0] + edge + 2), c[1] - 9, -50 * o.s], [520, o.X(c[0] - edge + 2), c[1] - 10, -70 * o.s], [760, o.X(c[0] + edge + 2), c[1] - 9, -40 * o.s], [960, o.X(B.rx + 15), B.hy - 6, 30 * o.s], [1250, o.X(B.rx), B.hy, 0]]); hands = hand(o.X(B.lx), B.hy + shake, 0, 'fist', 1.150, -o.s) + hand(x, y, r, wipe > 100 && wipe < 1000 ? 'open' : 'fist', 1.150, o.s) + (wipe > 900 && wipe < 1300 ? [0, 1, 2].map(i => { const u = part(wipe, 900, 1300); return drop(o.X(B.rx + 16 + u * (14 + i * 8)), B.hy - 8 - u * 14 + u * u * (34 + i * 9), 0.5, -70 * o.s, 1 - u); }).join('') : ''); }
      return { x: shake * 0.016, sy: 1 - 0.03 * part(l, 0, 250), back: '', front: beads + hands };
    },

    // A shield comes out from behind, is planted with a clang, and from then on little stones bounce off it.
    shield(l, B, o) {
      const on = 520, i = l - on, k = ring(i, 120, 40), t = loop(l, on + 900, 2300), bang = t < 0 ? -1 : t - 420, b = ring(bang, 110, 38), sx = o.X(B.lx - 5), sy = B.hy + 1;
      const [x, y, r, z] = key(l, [[0, 50, 66, 0, 0.5], [160, 50, 62, 0, 0.6], [400, o.X(B.lx - 12), B.hy - 20, 340 * o.s, 1.060], [on, sx, sy, 360 * o.s, 1]]);
      const pic = g(shield(part(i, 140, 420)), at(x + b * 3.500 * o.s, y, z * (1 + k * 0.1), r + (k + b) * 4 * o.s)) + hand(x + 12 * o.s, y + 1, -78 * o.s, 'fist', 1.100, -o.s);
      const clang = [i, bang].map((u, j) => u > 0 && u < 360 ? Array.from({ length: 7 }, (_, q) => { const a = (150 + q * 10 - 30 + (j ? 0 : q * 40)) * PI / 180, d = 21 + out(u / 360) * 13; return line(`M${n(sx + o.s * cos(a) * d)} ${n(sy + sin(a) * d)}l${n(o.s * cos(a) * 5 * (1 - u / 360))} ${n(sin(a) * 5 * (1 - u / 360))}`, 2, '#ffd75e', `opacity="${n(1 - u / 360)}"`); }).join('') : '').join('');
      let stone = ''; if (t >= 0) { const u = part(t, 60, 420), w = part(t, 420, 980); stone = `<circle cx="${n(w ? sx - o.s * (18 + w * 30) : mix(o.X(-58), sx - 18 * o.s, u))}" cy="${n(w ? sy - 4 - 30 * w + 74 * w * w : sy - 4 - sin(u * PI) * 12)}" r="3.600" fill="#8f84ad" opacity="${n(Math.min(1, u * 5) * (1 - part(w, 0.7, 1)))}"/>`; }
      return { r: (l < on ? part(l, 160, 400) * -4 : -4 * exp(-i / 160)) * o.s + b * 1.500, x: b * 0.012 * o.s, sy: 1 - k * 0.04, back: l < 330 ? pic : '', front: stone + (l < 330 ? '' : pic) + clang + hand(o.X(B.rx), B.hy, 0, 'fist', 1.150, o.s) };
    },

    // Draws a sword over its shoulder, swings it once and holds it high.
    sword(l, B, o) {
      const t = l < 900 ? l : 900 + loop(l, 900, 2900), hx = o.X(B.rx + 4), [x, y, r] = key(t, [[0, o.X(B.rx), B.hy, 10 * o.s], [170, o.X(68), 40, -28 * o.s], [430, o.X(B.rx + 8), B.hy - 22, 8 * o.s], [520, o.X(B.rx + 10), B.hy - 25, 30 * o.s], [660, o.X(B.lx + 6), B.hy + 4, -118 * o.s], [900, hx, B.hy - 6, 14 * o.s], [2800, hx, B.hy - 6 + 0.001, 14 * o.s], [2950, o.X(B.rx + 10), B.hy - 25, 34 * o.s], [3090, o.X(B.lx + 6), B.hy + 4, -118 * o.s], [3330, hx, B.hy - 6, 14 * o.s], [3800, hx, B.hy - 6, 14 * o.s]]);
      const sway = t > 900 && t < 2800 ? sin((t - 900) / 300) * 2 : 0, draw = part(t, 170, 430), pic = (slip => g(sword(), at(x, y - 3, 1.050, r + sway)) + slip)(hand(x, y, r, 'fist', 1.150, o.s)), cut = [t - 530, t - 2960].map(u => u > 0 && u < 260 ? `<path d="M${n(o.X(96))} 10C${n(o.X(100))} 44 ${n(o.X(62))} 84 ${n(o.X(6))} 78 ${n(o.X(52))} 72 ${n(o.X(82))} 44 ${n(o.X(96))} 10z" fill="#fff" opacity="${n(0.85 * sin(u / 260 * PI))}"/>` : '').join('');
      const tip = [x + sin((r + sway) * PI / 180) * 47, y - 3 - cos((r + sway) * PI / 180) * 47], sp = loop(l, 960, 1450);
      return { r: key(t, [[0, 0], [430, 4 * o.s], [520, 7 * o.s], [660, -9 * o.s], [900, 0], [2800, 0], [2950, 7 * o.s], [3090, -9 * o.s], [3330, 0]])[0], back: draw < 0.35 ? pic : '', front: cut + hand(o.X(B.lx), B.hy, 0, 'fist', 1.150, -o.s) + (draw < 0.35 ? '' : pic) + (sp >= 0 && t < 2800 ? gleam(tip[0], tip[1] + 2, sin(clamp(sp / 480) * PI) * 1.150) : '') };
    },

    // Hands clasped, swaying from side to side, a heart that beats above, and small ones that float away.
    love(l, B, o) {
      const up = out(part(l, 80, 340)), t = loop(l, 300, 820), beat = t < 0 ? 0 : 0.14 * exp(-t / 90) * cos(t / 60) + (t > 210 ? 0.09 * exp(-(t - 210) / 110) : 0), mx = B.chest[0], my = B.chest[1] - 3;
      const small = [0, 1, 2].map(i => { const u = loop(l, 700 + i * 620, 1860) / 1860; if (u < 0) return ''; const s = i % 2 ? 1 : -1; return g(f(HEART, 'red'), at(B.hx + s * (14 + u * 18) + sin(u * 9 + i) * 4, B.top + 10 - u * 46, 0.34 * spring(u * 1860, 90, 60), s * 14 * sin(u * 7)), 1 - part(u, 0.65, 1)); }).join('');
      return { r: sin(l / 330) * 5, y: abs(sin(l / 330)) * 0.02, back: small, front: g(f(HEART, 'red') + shine('M-7.600-5.600c.2-1.500 1-2.400 2.300-2.600', 2), at(B.hx, B.top - 12, 0.95 * spring(l - 220, 110, 70) * (1 + beat))) + hand(mix(B.lx, mx - 5.500, up), mix(B.hy, my, up), 34 * up) + hand(mix(B.rx, mx + 5.500, up), mix(B.hy, my, up), -34 * up, 'fist', 1.150, -1) };
    },

    // Chains fly round the body, a padlock snaps shut, and no pulling helps.
    lock(l, B) {
      const a = soft(part(l, 60, 330)), b = soft(part(l, 200, 460)), on = 560, k = ring(l - on, 110, 40), t = loop(l, 1150, 2500), pull = t < 0 ? 0 : soft(part(t, 0, 180)) * (1 - part(t, 900, 1020)), jerk = pull * sin(t / 58), sag = t > 1020 ? part(t, 1020, 2000) : -1;
      const y = Math.max(B.hy + 1, B.chest[1]), L = B.one ? 27 : B.lx + 8, R = B.one ? 80 : B.rx - 8, m = (L + R) / 2;
      const front = chain([L, y - 9], [m, y + 5], [R, y + 11], 8, a) + chain([R, y - 9], [m, y + 5], [L, y + 11], 8, b) + (l > 420 ? g(padlock(6 * (1 - part(l, on - 60, on))), at(m, y + 1 + jerk * 0.6, 0.95 * spring(l - 420, 80, 60), jerk * 7 + k * 5)) : '');
      return { x: jerk * 0.028, r: jerk * 4, sx: 1 - k * 0.07 - (l > on ? 0.02 : 0), sy: 1 + k * 0.04 - (sag >= 0 ? sin(sag * PI) * 0.06 : 0), back: '', front };
    },

    // A spyglass, pulled out to its full length in three clicks. It looks around with it.
    spy(l, B, o) {
      const s = B.one ? -1 : o.s, e = B.one ? B.sight[0] : B.sight[s > 0 ? 1 : 0], open = (spring(l - 420, 60, 45) + spring(l - 560, 60, 45)) / 2, scan = l > 800 ? sin((l - 800) / 620) * 13 : 0;
      const [x, y, r] = key(l, [[0, s > 0 ? B.rx : B.lx, B.hy, 30 * s], [150, 50 + 14 * s, B.hy + 4, 40 * s], [400, e[0] + s * 5, e[1], -8 * s]]), tube = g(g(spyglass(open), `scale(${s} 1)`), at(x - 2 * s, y, 1, r + scan)), a = (r + scan) * PI / 180, gx = x + s * (18 + open * 16) * cos(a), gy = y + s * (18 + open * 16) * sin(a), sp = loop(l, 900, 1500);
      const pic = tube + hand(x + s * 12 * cos(a), y + 6 + s * 12 * sin(a), 6 * s, 'fist', 1.080, s);
      return { r: l > 400 ? s * 3 + scan * 0.12 : 0, back: l < 190 ? pic : '', front: hand(s > 0 ? B.lx : B.rx, B.hy, 0, 'fist', 1.150, -s) + (l < 190 ? '' : pic) + (sp >= 0 ? gleam(gx, gy, sin(clamp(sp / 560) * PI) * 1.200) : '') };
    },

    // Tosses a star into the air, and it comes down as a medal.
    star(l, B, o) {
      const up = part(l, 220, 1060), on = 1060, i = l - on, k = ring(i, 120, 46), [cx, cy] = B.chest, x = mix(o.X(B.rx), cx, up), y = up < 1 ? mix(B.hy - 10, cy, up) - sin(up * PI) * 74 : cy, sp = loop(l, on + 120, 1700);
      const [hx, hy, hr] = key(l, [[0, o.X(B.rx), B.hy, 0], [170, o.X(B.rx), B.hy + 7, 0], [280, o.X(B.rx + 3), B.hy - 22, 10 * o.s], [700, o.X(B.rx + 3), B.hy - 14, 8 * o.s], [on, o.X(B.rx), B.hy, 0]]), puff = i > 0 ? 0.035 + 0.02 * sin(i / 300) : 0;
      const pic = g(f(STAR, 'gold', 'stroke="#ffc933" stroke-width="1.800" stroke-linejoin="round"') + f('M0 0V-10L2.700-3.700zM0 0l9.500-3.100-5.100 4.500zM0 0l5.900 8.100L0 4.600zM0 0l-5.900 8.100 1.500-6.700zM0 0l-9.500-3.100 6.800-.6z', '#d06c00', 'opacity=".3"') + shine('M-3.500-3.400l-2.800.3', 1.500), at(x, y, l < 220 ? spring(l - 60, 70, 50) : i > 0 ? 0.92 + k * 0.35 : 1.150 - 0.2 * up, up < 1 ? up * 720 : sin(i / 420) * 5));
      return { sx: 1 + puff + k * 0.03, sy: 1 + puff - k * 0.05, r: i > 0 ? sin(i / 420) * 2.500 : 0, back: '', front: pic + hand(hx, hy, hr, l > 240 && i < 0 ? 'open' : 'fist', 1.150, o.s) + hand(o.X(B.lx), B.hy - (i > 0 ? 3 * abs(sin(i / 260)) : 0), 0, 'fist', 1.150, -o.s) + (sp >= 0 ? gleam(cx + 8, cy - 8, sin(clamp(sp / 560) * PI)) : '') };
    },

    // Headphones on, and off it goes.
    note(l, B) {
      const on = 360, i = l - on, t = i / 190, bop = i > 0 ? part(i, 0, 300) : 0, dx = B.w + 2.500, p = out(part(l, 60, on)), y = mix(-46, B.ear, p) + ring(i, 90, 40) * 2, top = B.top - 3 - (B.ear - y) * 0;
      const cup = s => g('<rect x="-4.500" y="-8" width="9" height="16" rx="4.200" fill="url(#ak-violet)"/><rect x="-5.500" y="-6.500" width="4" height="13" rx="2" fill="url(#ak-ink)"/>' + shine('M2-4.500v5', 1.500, 0.7), at(B.hx + s * dx, y, 1, 0, -s)), one = B.one, band = line(`M${n(B.hx - dx)} ${n(y - 5)}C${n(B.hx - dx)} ${n(y - (B.ear - top) * 1.320)} ${n(B.hx + dx)} ${n(y - (B.ear - top) * 1.320)} ${n(B.hx + dx)} ${n(y - 5)}`, 4.400, 'ink');
      const notes = [0, 1, 2].map(k => { const u = loop(l, 620 + k * 560, 1680) / 1680, s = k % 2 ? 1 : -1; return u < 0 ? '' : g(NOTE, at(B.hx + s * (B.w + 12 + u * 20), B.ear - 4 - u * 44, 0.62 * spring(u * 1680, 90, 60), sin(u * 10 + k) * 16), 1 - part(u, 0.65, 1)); }).join('');
      return { r: sin(t) * 8 * bop, y: abs(sin(t)) * 0.07 * bop, sy: 1 - (1 - abs(sin(t))) * 0.06 * bop, back: one ? notes : band + notes, front: (one ? g(line('M0-4C-1-17-9-22-17-20', 4.200, 'ink'), at(B.hx + 3, y + 2)) + g('<circle r="8" fill="url(#ak-ink)"/><circle r="5.600" fill="url(#ak-violet)"/>' + shine('M-2.800-2c.6-1.200 1.500-1.800 2.600-2', 1.300), at(B.hx + 3, y + 2)) : cup(-1) + cup(1)) + hand(B.lx - 3, B.hy - 8 * bop + sin(t) * 5 * bop, -18 * bop) + hand(B.rx + 3, B.hy - 8 * bop - sin(t) * 5 * bop, 18 * bop, 'fist', 1.150, -1) };
    },

    // A nightcap drops on its head. It nods off, and rises and sinks with every breath.
    sleep(l, B, o) {
      const on = 300, i = l - on, k = ring(i, 110, 48), T = 2600, u = (l % T) / T, breath = (1 - cos(u * TAU)) / 2, nod = soft(part(l, 500, 1100)), y = mix(-60, B.top + (B.one ? 6 : 4.500), into(part(l, 40, on)));
      const zs = [0, 1, 2].map(q => { const w = loop(l, 1100 + q * 900, 2700) / 2700; return w < 0 ? '' : g(line('M-4-5h8L-4 5h8', 3.200, 'violet'), at(B.hx + o.s * (B.w + 3 + w * 22) + sin(w * 8) * 3, B.top + 4 - w * 40, (0.5 + w * 0.75) * spring(w * 2700, 90, 60), o.s * 10 * sin(w * 6)), 1 - part(w, 0.7, 1)); }).join('');
      return { r: nod * (5 + breath * 2) * -o.s, sy: 1 + (breath - 0.5) * 0.05 * nod - k * 0.06, sx: 1 - (breath - 0.5) * 0.03 * nod + k * 0.05, back: '', front: g(nightcap(B.one ? 15 : B.sight[0][2] * Math.min(B.w, 18), 2 * sin(l / 700)), at(B.hx, y, 1 - k * 0.12, 0, o.s)) + zs };
    },

    // Startled: straight up into the air, gloves out, as stiff as a board.
    bang(l, B) {
      const j = part(l, 60, 460), up = sin(j * PI) * 0.36, i = l - 460, k = ring(i, 110, 44), t = loop(l, 500, 1900), twitch = t < 0 ? 0 : sin(t / 22) * exp(-t / 260), x = B.hx, y = B.top - 15;
      const rays = l < 560 ? Array.from({ length: 9 }, (_, q) => { const a = (200 + q * 17.500) * PI / 180, u = out(part(l, 70, 520)), d = 46 + u * 20; return line(`M${n(50 + cos(a) * d)} ${n(52 + sin(a) * d)}l${n(cos(a) * 10 * (1 - u))} ${n(sin(a) * 10 * (1 - u))}`, 3, '#ffb21f'); }).join('') : '', z = spring(l - 90, 100, 55), pulse = t < 0 ? 0 : 0.14 * exp(-t / 120) * cos(t / 50);
      const sign = g(shadow(f('M-4-13h8L2.200 3h-4.400z', '#1c0a40')) + f('M-4.400-13.500h8.800L2.500 3h-5z', 'flame', 'stroke="#fff" stroke-width="2" paint-order="stroke" stroke-linejoin="round"') + '<circle cy="8" r="3.300" fill="url(#ak-flame)" stroke="#fff" stroke-width="2" paint-order="stroke"/>', at(x, y, z * (1 + pulse), twitch * 8)), w = Math.max(sin(j * PI), 0.55 + twitch * 0.2);
      return { y: up, sy: 1 + up * 0.25 - k * 0.1, sx: 1 - up * 0.12 + k * 0.08, x: twitch * 0.012, back: rays, front: hand(B.lx - 7 * w, B.hy - 16 * w, -32 * w, 'open', 1.150, -1) + hand(B.rx + 7 * w, B.hy - 16 * w, 32 * w, 'open') + sign };
    },

    // Everything turns. Stars and small rings go round its head, behind it and in front of it.
    dizzy(l, B) {
      const on = part(l, 120, 420), round = orbit(l, B), s = sin(l / 290) * on;
      return { r: s * 9, x: s * 0.03, y: 0, sy: 1 - abs(s) * 0.03, back: round[0], front: round[1] + hand(B.lx - 2, B.hy + s * 4, -10 + s * 14, 'open', 1.100, -1) + hand(B.rx + 2, B.hy - s * 4, 10 + s * 14, 'open', 1.100) };
    },

    // A crown comes down, it lands a little crooked, and one hand puts it right.
    crown(l, B, o) {
      const on = 560, i = l - on, k = ring(i, 120, 46), p = into(part(l, 80, on)), z = B.one ? 0.8 : clamp(B.w / 21, 0.8, 0.95), top = B.top + (B.one ? 3 : 2) - 11 * z, y = mix(-100, top, p), fix = soft(part(i, 620, 800)), tilt = i < 0 ? (1 - p) * 320 : 13 * o.s * (1 - fix), sp = loop(l, on + 900, 1700);
      const [hx, hy, hr] = key(i, [[200, o.X(B.rx), B.hy, 0], [520, o.X(B.hx + 17 * z), top + 2, -24 * o.s], [800, o.X(B.hx + 15 * z), top, -34 * o.s], [980, o.X(B.hx + 15 * z), top, -34 * o.s], [1260, o.X(B.rx), B.hy - 2, 0]]);
      return { sy: 1 - k * 0.08, sx: 1 + k * 0.06, r: i > 1300 ? sin((i - 1300) / 520) * 3 : 0, y: 0, back: '', front: g(crown(), at(B.hx, y - k * 1.500, z, tilt)) + hand(o.X(B.lx), B.hy, 0, 'fist', 1.150, -o.s) + hand(hx, hy, hr, 'fist', 1.150, o.s) + (sp >= 0 ? gleam(B.hx + 17 * z, top - 8 * z, sin(clamp(sp / 560) * PI) * 1.200) : '') };
    },

    // On fire: flames behind it, fists up, sparks rising.
    fire(l, B) {
      const on = spring(l - 160, 140, 90), grow = part(l, 0, 200), shake = sin(l / 24) * 0.5 * part(l, 100, 300);
      const back = TONGUES.map(([x, k, p], i) => g(flame(k * 2.050 * Math.max(0, on), l, p), `translate(${n(50 + x * 1.650)} ${n(91 - i * 0.5)})`)).join('') + Array.from({ length: 6 }, (_, i) => { const u = loop(l, 300 + i * 170, 1020) / 1020; return u < 0 ? '' : `<circle cx="${n(50 + (i % 2 ? 1 : -1) * (12 + i * 5) + sin(u * 9 + i) * 3)}" cy="${n(50 - u * 78)}" r="${n(2.400 * (1 - u))}" fill="#ffc933"/>`; }).join('');
      return { x: shake * 0.008, sy: 1 + 0.03 * sin(l / 160), y: 0, sx: 1 + 0.03 * grow, back, front: hand(B.lx - 2, B.hy - 9 + shake * 2, -12) + hand(B.rx + 2, B.hy - 9 - shake * 2, 12, 'fist', 1.150, -1) };
    },

    // Holds out a present. The lid hops, flies open, and hearts and stars come out.
    gift(l, B) {
      const up = out(part(l, 60, 320)), t = loop(l, 1000, 3200), lid = t < 0 ? abs(sin(l / 110)) * 2.200 * part(l, 420, 900) : t < 1700 ? out(part(t, 0, 260)) * 30 * (1 - into(part(t, 1350, 1700))) : 0, turn = t >= 0 && t < 1700 ? out(part(t, 0, 260)) * 26 * (1 - into(part(t, 1350, 1700))) : 0, y = mix(100, 77, up), off = t >= 0 ? soft(part(t, 0, 300)) * (1 - soft(part(t, 1900, 2300))) : 0;
      const fly = t < 0 || t > 1500 ? '' : Array.from({ length: 9 }, (_, i) => { const u = part(t, i * 22, 900 + i * 60), a = (200 + i * 17.500) * PI / 180, d = out(u) * (34 + i % 3 * 12); return u <= 0 ? '' : g(i % 3 === 0 ? f(HEART, 'red') : i % 3 === 1 ? f(STAR, 'gold') : '<circle r="5" fill="url(#ak-violet)"/>', at(50 + cos(a) * d * 1.150, y - 8 + sin(a) * d + u * u * 26, 0.42, u * 300), 1 - part(u, 0.7, 1)); }).join('');
      return { r: sin(l / 420) * 2.500, sy: 1 + off * 0.03, back: '', front: fly + g(boxLow(), at(50, y, 0.98)) + g(boxLid(), at(50 + turn * 1.600, y - lid * 0.8, 0.94, turn)) + hand(50 - 15.500, y + 5, 62, 'fist', 1.100) + hand(50 + 15.500, y + 5, -62, 'fist', 1.100, -1) };
    },

    // A red dot wanders over the piece, a sight closes around it, and up go the hands.
    target(l, B) {
      const on = 900, i = l - on, c = centre(B), [tx, ty] = B.chest, p = soft(part(l, 620, on)), x = mix(50 + sin(l / 170) * 20, tx, p), y = mix(52 + sin(l / 230 + 1) * 17, ty, p), up = spring(i, 90, 60), k = ring(i, 120, 40), z = 1.900 - 0.9 * out(part(l, 420, on)) + 0.04 * sin(l / 160), shake = i > 0 ? sin(l / 21) * 0.6 : 0;
      const back = `<g transform="${at(50, 50, z, l / 60 * (i < 0 ? 1 : 0.35))}" opacity="${n(part(l, 300, 560))}"><circle r="46" fill="none" stroke="#f4385a" stroke-width="3.600"/><circle r="39" fill="none" stroke="#f4385a" stroke-width="1.400" opacity=".7" stroke-dasharray="9 6"/>${[0, 90, 180, 270].map(a => `<path d="M0-54V-41" stroke="#f4385a" stroke-width="4.600" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g>`;
      return { x: shake * 0.012, sy: 1 - k * 0.06, y: 0, back, front: `<circle cx="${n(x)}" cy="${n(y)}" r="${n(5 + sin(l / 90))}" fill="#ff2b4e" opacity=".35"/><circle cx="${n(x)}" cy="${n(y)}" r="2.600" fill="#ff2b4e"/><circle cx="${n(x - 0.7)}" cy="${n(y - 0.8)}" r=".9" fill="#fff"/>` + hand(B.lx - 5 * up, B.hy - 26 * up + shake, -14 * up, i > 0 ? 'open' : 'fist', 1.150, -1) + hand(B.rx + 5 * up, B.hy - 26 * up - shake, 14 * up, i > 0 ? 'open' : 'fist') };
    },

    // Runs on the spot: two small feet that turn like wheels, dust behind it, and lines of wind.
    bolt(l, B, o) {
      const s = B.one ? -1 : o.s, go = soft(part(l, 320, 700)), low = sin(part(l, 0, 320) * PI), a = l / 42, feet = [0, PI].map(p => { const x = 50 + cos(a * s + p) * 13 * go * 1, y = 91 + Math.min(0, sin(a * s + p) * 8) * go; return g('<ellipse cx="1" cy="1.500" rx="9" ry="5.500" class="ak-low"/><path d="M-8.500 1.500C-8.500-3-5-5.500-1-5.500S9-2.500 9.500 1.800C9.700 4 8 4.600 6 4.600H-5.500C-7.500 4.600-8.500 3.500-8.500 1.500z" fill="url(#ak-violet)"/><path d="M-8 3h17" stroke="#fff" stroke-width="2" stroke-linecap="round"/>', at(x, y, 1, 0, s), go); });
      const dust = [0, 1, 2, 3].map(i => { const u = loop(l, 420 + i * 130, 520) / 520; return u < 0 ? '' : `<circle cx="${n(50 - s * (22 + u * 34))}" cy="${n(91 - u * (10 + i * 4))}" r="${n((3 + u * 6) * go)}" fill="#d9cdf7" opacity="${n((1 - u) * 0.9)}"/>`; }).join(''), wind = [18, 44, 66].map((y, i) => { const u = loop(l, 520 + i * 160, 620) / 620; return u < 0 ? '' : line(`M${n(50 - s * (34 + u * 20))} ${y}h${n(-s * (16 * sin(u * PI)))}`, 2.600, '#ffffff', `opacity="${n(sin(u * PI))}"`); }).join('');
      return { r: s * (9 * go - 6 * low), y: 0.05 * go + abs(sin(a)) * 0.03 * go, sy: 1 - low * 0.1, sx: 1 + low * 0.06, x: -s * 0.03 * low, back: dust + wind + feet[0], front: feet[1] + hand(B.lx, B.hy - 4 + sin(a) * 7 * go, 20 * s) + hand(B.rx, B.hy - 4 - sin(a) * 7 * go, 20 * s, 'fist', 1.150, -1) };
    },

    // A secret: it tiptoes, turns left, turns right, holds one hand up and whispers.
    hush(l, B, o) {
      const up = out(part(l, 120, 380)), t = loop(l, 500, 3000), gx = t < 0 ? 0 : soft(part(t, 0, 220)) * -1 + soft(part(t, 700, 940)) * 2 - soft(part(t, 1500, 1740)), tip = t < 0 ? 0 : abs(sin(l / 240)), z = spring(l - 420, 110, 70), bx = o.X(B.hx - B.w - 18), by = B.top + 1 - 2 * sin(l / 420), wag = sin(l / 150) * 8 * (t > 1500 && t < 2300 ? 1 : 0);
      const tail = `<path d="M${n(o.s * 5)} 5L${n(o.s * 13)} 13 ${n(o.s * -2)} 8z" fill="#fff"/>`, words = z <= 0.02 ? '' : g(shadow('<rect x="-17" y="-9" width="34" height="18" rx="9" fill="#1c0a40"/>') + tail + '<rect x="-17" y="-9" width="34" height="18" rx="9" fill="#fff"/><text y="4.400" text-anchor="middle" class="ak-word">shh...</text>', at(bx, by, z));
      return { r: gx * 6, x: gx * 0.03, y: tip * 0.03, sy: 1 + 0.03 * up, back: '', front: words + hand(o.X(B.lx), B.hy, 0, 'fist', 1.150, -o.s) + hand(o.X(mix(B.rx, B.rx - 2, up)), mix(B.hy, B.hy - 22, up), wag, 'point', 1.180, 1) };
    },

    // Says hello: a glove goes up and waves, and the whole piece sways along.
    hi(l, B, o) {
      const up = clamp(spring(l - 240, 110, 80), 0, 1.200), t = loop(l, 420, 3200), w = t >= 0 && t < 1500 ? sin(t / 92) * part(t, 0, 160) * (1 - part(t, 1300, 1500)) : 0, rest = t > 1500 ? soft(part(t, 1500, 1800)) * (1 - soft(part(t, 2900, 3200))) : 0, u = up * (1 - rest);
      return { r: sin(l / 480) * 3 + w * 1.500, y: abs(sin(l / 480)) * 0.015, back: '', front: hand(o.X(B.lx), B.hy, 0, 'fist', 1.150, -o.s) + hand(o.X(B.rx + 5 * u), B.hy - 28 * u, (8 * u + w * 24) * o.s, u > 0.3 ? 'open' : 'fist', 1.200, o.s) };
    },

    /* ---------- the end of a game ---------- */
    // Gives up: a deep breath, then a white flag from behind the back, waved from side to side.
    flag(l, B, o) {
      const i = l - 620, wave = i > 0 ? sin(i / 250) * 17 * part(i, 0, 300) : 0, sag = soft(part(l, 60, 300)), [x, y, r] = key(l, [[0, o.X(B.rx), B.hy, 0], [260, o.X(66), B.hy + 10, 0], [600, o.X(B.rx + 5), B.hy - 10, 6 * o.s]]), pic = g(g(flag(l), `scale(${o.s} 1)`), at(x, y, 1.080 * part(l, 200, 420), r + wave * 0.9)) + hand(x, y, r + wave * 0.6, 'fist', 1.150, o.s);
      return { r: -wave * 0.22, sy: 1 - 0.05 * sag + 0.015 * sin(l / 420), sx: 1 + 0.03 * sag, back: l < 420 ? pic : '', front: hand(o.X(B.lx), B.hy + 2, 0, 'fist', 1.150, -o.s) + (l < 420 ? '' : pic) };
    },
    // Out of time: an alarm clock comes out, its hands race, it rings, and the piece sags. The clock rocks a little as it rings; the piece does not shake.
    late(l, B, o) {
      const bell = l - 820, rings = bell > 0 ? (loop(l, 820, 1900) < 900 ? 1 : 0) : 0, sh = rings * sin(l / 38) * 4, [x, y] = key(l, [[0, o.X(66), B.hy + 10], [160, o.X(66), B.hy + 10], [430, o.X(B.rx + 10), B.hy - 12]]), z = spring(l - 150, 90, 60), fall = soft(part(bell, 500, 900));
      const pic = g(clock(bell > 0 ? 0 : into(part(l, 300, 820)) * 1440, sh), at(x, y, 1.120 * z, sh * 0.8)) + hand(x - 11 * o.s, y + 10, -34 * o.s, 'fist', 1.050, -o.s), noise = rings ? [-1, 1].flatMap(s => [0, 1].map(i => line(`M${n(x + s * (19 + i * 6))} ${n(y - 13 - i * 4)}q${n(s * 4)} 6 0 ${n(11 + i * 5)}`, 2.300, '#8552f5', `opacity="${n(0.4 + 0.4 * abs(sin(l / 140 + i)))}"`))).join('') : '';
      return { sy: 1 - 0.06 * fall, sx: 1 + 0.03 * fall, r: -4 * fall * o.s, back: l < 260 ? pic : '', front: (bell > 300 ? drop(o.X(B.sight[0][0] - 7), B.sight[0][1] - 10 + into(part(loop(l, 1120, 1500), 0, 1500)) * 26, 0.8, 0, 1 - part(loop(l, 1120, 1500), 1200, 1500)) : '') + hand(o.X(mix(B.lx, B.hx - B.w * 0.7, spring(bell, 110, 70))), mix(B.hy, B.top + 8, clamp(spring(bell, 110, 70))), 58 * part(bell, 0, 200) * o.s, bell > 0 ? 'open' : 'fist', 1.120, -o.s) + noise + (l < 260 ? '' : pic) };
    },
    // Won: one happy hop, both fists go up and stay there, it sways gently from side to side, and gold drifts down around it.
    win(l, B) {
      const crouch = sin(part(l, 40, 220) * PI), hop = sin(part(l, 200, 660) * PI), land = l > 660 ? exp(-(l - 660) / 100) * sin(part(l, 660, 860) * PI) : 0, arms = soft(part(l, 160, 440)), sway = sin(l / 560) * 3.5 * part(l, 700, 1200), w = sin(l / 300) * 2 * arms;
      const gold = Array.from({ length: 9 }, (_, i) => { const T2 = 2400, u = loop(l, 320 + i * 240, T2) / T2; if (u < 0) return ''; const a = (200 + (i * 137.500) % 140) * PI / 180, d = out(u) * (40 + i % 3 * 8), o = 1 - part(u, 0.6, 1), x = 50 + cos(a) * d, y = 36 + sin(a) * d + u * u * 30; return i % 3 === 2 ? gleam(x, y, 0.7 * sin(u * PI)) : g(i % 3 ? `<rect x="-3" y="-2" width="6" height="4" rx="1" fill="${['#8552f5', '#ff6f9c', '#3dc7a0', '#3d9dfa'][i % 4]}"/>` : f(STAR, 'gold'), at(x, y, i % 3 ? 1.050 : 0.5, u * 160 + i * 40, (i % 3 ? 1.050 : 0.5) * (i % 3 ? cos(u * 7 + i) : 1)), o); }).join('');
      return { y: 0.15 * hop, r: sway, sy: 1 - crouch * 0.08 - land * 0.05 + hop * 0.03, sx: 1 + crouch * 0.05 + land * 0.03, back: gold, front: hand(mix(B.lx, B.lx - 7, arms), mix(B.hy, B.hy - 30, arms) + w, -20 * arms) + hand(mix(B.rx, B.rx + 7, arms), mix(B.hy, B.hy - 30, arms) - w, 20 * arms, 'fist', 1.150, -1) };
    },
    // A draw: each king holds up a small sign with a half on it and nods to the other.
    even(l, B, o) {
      const [x, y, r] = key(l, [[0, o.X(64), B.hy + 10, 0], [160, o.X(64), B.hy + 10, 0], [460, o.X(B.rx + 8), B.hy - 12, 8 * o.s]]), t = loop(l, 900, 2400), nod = t < 0 ? 0 : sin(part(t, 0, 420) * PI), pic = g(paddle(), at(x, y - 6, 1.120 * spring(l - 150, 90, 60), r + sin(l / 420) * 5)) + hand(x, y, r, 'fist', 1.150, o.s), wave = t > 600 && t < 1800 ? part(t, 600, 780) * (1 - part(t, 1620, 1800)) : 0;
      return { r: sin(l / 520) * 1.500, sy: 1 - nod * 0.06, y: 0, back: l < 240 ? pic : '', front: (l < 240 ? '' : pic) + hand(o.X(mix(B.lx, B.lx - 6, wave)), B.hy - 20 * wave, (-12 + 18 * sin(l / 95)) * wave * o.s, wave > 0.2 ? 'open' : 'fist', 1.150, -o.s) };
    },
    // Checkmate: it leans back once, tips over slowly, settles, and lies there with stars going round.
    fall(l, B, o) {
      const p = into(part(l, 360, 860)), b = l > 860 ? exp(-(l - 860) / 120) * sin(part(l, 860, 1100) * PI) : 0, a = (86 * p - 7 * b) * o.s, w = -5 * sin(part(l, 0, 360) * PI) * o.s, stars = l > 960 ? orbit(l - 840, B) : ['', ''];
      return { r: a + w, x: -0.2 * p * o.s, y: 0.06 * p + 0.01 * b, back: stars[0], front: stars[1] };
    }
  };
  // The moment that stands for the whole act where nothing is supposed to move, and the sound that goes with it.
  const STILL = { cool: 1500, sweat: 700, shield: 1100, sword: 1500, love: 1900, lock: 900, spy: 1200, star: 1700, note: 2100, sleep: 2900, bang: 1400, dizzy: 900, crown: 2100, fire: 1200, gift: 1500, target: 1500, bolt: 1300, hush: 900, hi: 900, flag: 1500, late: 1300, win: 1400, even: 1300, fall: 2400 };
  const CUES = { cool: [[330, 'pull'], [600, 'snap'], [900, 'unlock']], sweat: [[120, 'worry']], shield: [[300, 'pull'], [520, 'clang']], sword: [[240, 'unsheathe'], [560, 'swish']], love: [[220, 'sweet']], lock: [[80, 'chains'], [560, 'lock']], spy: [[420, 'snap'], [560, 'snap'], [640, 'tick']], star: [[230, 'swish'], [1060, 'twinkle']], note: [[360, 'tap'], [620, 'hum']], sleep: [[300, 'tap'], [1100, 'snore']], bang: [[70, 'boing']], dizzy: [[120, 'whirl']], crown: [[560, 'twinkle']], fire: [[160, 'whoosh']], gift: [[420, 'tick'], [1000, 'twinkle']], target: [[420, 'tick'], [620, 'tick'], [900, 'hurry']], bolt: [[340, 'patter']], hush: [[500, 'hush']], hi: [[260, 'tap']], flag: [[420, 'flutter'], [1000, 'flutter']], late: [[170, 'pull'], [300, 'ticking'], [820, 'ring']], win: [[260, 'cheer']], even: [[200, 'pull'], [460, 'tap']], fall: [[800, 'tumble']] };

  /* ---------- putting it on a piece ---------- */
  const actor = p => Prefs.pieces === 'letters' ? 0 : p & 7, names = Object.keys(PLAY);
  const ways = (v, left) => ({ v: v || 0, s: left ? -1 : 1, X: x => left ? 100 - x : x });
  function pose(kind, l, p, o) { const w = PLAY[kind](Math.max(0, l), BODY[actor(p)], o); return { x: w.x || 0, y: w.y || 0, r: w.r || 0, sx: w.sx || 1, sy: w.sy || 1, flip: w.flip || 0, back: w.back, front: w.front }; }
  /* Two drawings for one piece, one before and one after the piece itself inside `box`. `paint(w)` shows a pose; `off()` takes everything away again and the
     piece has its own plain look back. */
  function dress(box, p) {
    const side = p & 8 ? 'blk' : 'wht', make = c => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '-70 -90 240 240'); s.setAttribute('class', `ak ${c} ${side}`); return s; }, back = make('ak-back'), front = make('ak-front');
    box.prepend(back); box.append(front); box.classList.add('ak-on');
    let a = '', b = '';
    return { paint(w, o = 1) { if (w.back !== a) back.innerHTML = a = w.back; if (w.front !== b) front.innerHTML = b = w.front; const s = String(o); if (front._o !== s) { front._o = s; front.style.opacity = back.style.opacity = s; } }, off() { back.remove(); front.remove(); box.classList.remove('ak-on'); } };
  }
  return { PLAY, STILL, CUES, names, defs, pose, dress, ways, BODY };
})();
