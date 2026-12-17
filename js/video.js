/* The opening videos. A script from lessons.js or special.js is turned into a timeline, and the picture at any moment is worked out from the time alone:
   `frame(t)` draws second 40 the same way whether the video played up to it or somebody dragged the bar there. Nothing in a video is an
   animation of its own, so pausing, jumping and playing at another speed all just work. The pieces, the board and the host are the site's
   own, in the colours and the piece style the viewer has chosen. */
const Video = (() => {
  const INTRO = 5200, BAND = 1750, OUTRO = 8600, LEAD = 620, WORD = 265, HEAR = 190, STAMP = 2000;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, p) => a + (b - a) * p;
  const ease = p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, out = p => 1 - Math.pow(1 - clamp(p), 3);
  // A weight on a spring, `ms` after it was let go: 0, a little over 1, then 1.
  const spring = ms => ms <= 0 ? 0 : 1 - Math.exp(-ms / 95) * Math.cos(ms / 68);
  const count = s => s ? s.replace(/\*/g, '').trim().split(/\s+/).length : 0;
  const time = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const spoken = ms => { const s = Math.round(ms / 1000), m = Math.floor(s / 60); return `${m} minute${m === 1 ? '' : 's'} ${s % 60} seconds`; };

  /* Who presents a video. Pokpong takes the classic openings and Hobbes the systems; the gambits are shared between the two of them. */
  const HOBBES = new Set(['london', 'london/jobava-london', 'kings-gambit', 'benko', 'stafford', 'italian/evans-gambit', 'ruy-lopez/marshall-attack', 'scandinavian/hobbes-gambit']);
  const host = id => HOBBES.has(id) ? 'hobbes' : 'pokpong';

  /* ---------- small performances ---------- */
  // Each takes 0..1 and gives a move [right, up], a turn in degrees, a stretch [wide, high] and a flip, all measured in squares.
  const BLANK = { back: '', front: '' };
  const ACTS = {
    hop: [820, u => { const h = Math.abs(Math.sin(u * 6.283)), k = 1 - u * 0.45, low = (1 - h) * (u < 0.96 ? 1 : 0); return { y: h * 0.4 * k, sx: 1 + low * 0.1 - h * 0.05, sy: 1 - low * 0.14 + h * 0.07 }; }],
    tremble: [1100, u => ({ x: Math.sin(u * 82) * 0.05 * (1 - u * u), r: Math.sin(u * 66) * 3.500 * (1 - u) })],
    spin: [900, u => ({ flip: 360 * ease(u), y: Math.sin(u * 3.1416) * 0.34, sy: 1 + Math.sin(u * 3.1416) * 0.06 })],
    dance: [1500, u => ({ r: Math.sin(u * 18.85) * 13 * Math.sin(u * 3.1416), y: Math.abs(Math.sin(u * 18.85)) * 0.16 * Math.sin(u * 3.1416) })],
    grow: [950, u => { const s = 1 + 0.4 * Math.sin(u * 3.1416); return { sx: s, sy: s }; }],
    lunge: [760, u => { const k = u < 0.34 ? Math.pow(u / 0.34, 2) : 1 - out((u - 0.34) / 0.66); return { go: k * 0.6, y: 0, sx: 1 + k * 0.05, sy: 1 - k * 0.04 }; }]
  };

  /* ---------- from script to timeline ---------- */
  const made = {};
  function compile(id) {
    if (made[id]) return made[id];
    const L = LESSONS[id], op = opening(id), g = new CC.Game(), who = [], first = [];
    for (const s of CC.SQUARES) if (g.pos.b[s]) { who.push(g.pos.b[s]); first.push(s); }
    const states = [{ at: first, last: null, sans: [], check: null }], trail = [0], trans = [], cams = [{ t: -9999, x: 0.5, y: 0.5, z: 1 }], segs = [], cues = [], marks = [];
    const here = () => trail[trail.length - 1], flipped = op.side === 'b';
    const xy = s => flipped ? [7 - (s & 7), s >> 4] : [s & 7, 7 - (s >> 4)];
    let t = 0, ch = -1, asked = false, c = 0;
    const seen = {};   // how often each act was played, so that it looks different the next time
    const cue = (at, name, how) => cues.push({ t: at, name, how });
    const fail = what => { throw new Error(`${id}: ${what}`); };
    const sq = n => /^[a-h][1-8]$/.test(n) ? CC.square(n) : fail(`no square ${n}`);
    // One move. Every piece takes the time of its own gait, see Board.STEP; `fast` is the pace of a fast forward.
    function go(san, fast) {
      const from = here(), rec = g.playSan(san);
      if (!rec) fail(`${san} cannot be played`);
      const A = states[from], at = A.at.slice(), hit = rec.captured ? at.indexOf(rec.ep ? rec.to + (rec.colour ? 16 : -16) : rec.to) : -1, man = at.indexOf(rec.from);
      if (hit >= 0) at[hit] = -1;
      at[man] = rec.to;
      if (rec.castled) { const row = rec.to & 112, far = (rec.to & 7) === 6; at[at.indexOf(row + (far ? 7 : 0))] = row + (far ? 5 : 3); }
      states.push({ at, last: [rec.from, rec.to], sans: A.sans.concat(rec.san), check: rec.check ? g.pos.kings[g.pos.turn >> 3] : null });
      trail.push(states.length - 1);
      const ms = fast ? 125 : Math.round(420 * Board.STEP[rec.piece & 7].pace); trans.push({ t: c, ms, a: from, b: here(), kind: 'move', rec, man, hit });
      if (fast) cue(c + 90, 'pick'); else cue(c + ms * 0.74, Sound.forMove(rec) || 'move', { piece: rec.piece, x: (xy(rec.to)[0] - 3.5) / 3.5 });
      cues[cues.length - 1].look = rec.to; c += fast ? 165 : ms + 340;
    }
    const seg = (kind, ms, more) => { const s = Object.assign({ kind, t0: t, t1: t + ms, ch, items: [] }, more); segs.push(s); t += ms; return s; };

    marks.push({ t: 0, name: 'Hello' }); seg('intro', INTRO);
    cue(520, 'launch'); cue(1010, 'castle'); cue(INTRO - 560, 'page');
    for (const b of L.beats) {
      if (typeof b === 'string') {
        ch++; marks.push({ t, name: b });
        cue(t + 60, 'page'); cue(t + 330, 'snap'); seg('band', BAND, { text: b });
        continue;
      }
      const [text, dirs, say, mood] = b, s = { kind: 'beat', t0: t, ch, text, say, mood: mood || 'idle', items: [], move: null }, words = count(text);
      let quiz = false, until = 0; c = t + LEAD;
      if (asked) { cue(t + 120, 'right'); asked = false; }
      const todo = (dirs || '').trim().split(/\s+/).filter(Boolean);
      for (const [n, d] of todo.entries()) {
        const [k, a, v] = d.split(':');
        if (d[0] === '+') c += parseFloat(d.slice(1)) * 1000;
        else if (k === 'back') {
          cue(c, 'glide');
          const t0 = c, each = Math.min(235, 2600 / a);
          for (let i = 0; i < +a; i++) { if (!g.undo()) fail('nothing to take back'); const from = trail.pop(); trans.push({ t: c, ms: each - 25, a: from, b: here(), kind: 'back' }); cue(c + each * 0.75, 'pick'); c += each; }
          s.items.push({ k: 'rewind', t: t0, end: c + 120 }); c += 380;
        } else if (k === 'run') {
          const t0 = c; for (const san of a.split(',')) go(san, true);
          s.items.push({ k: 'rewind', on: true, t: t0, end: c + 100 }); c += 320;
        } else if (k === 'arr' || k === 'beam') {
          const [f, to] = a.split('-').map(sq);
          s.items.push({ k, t: c, f, to, tone: v || fail(`${d} has no colour`) }); cue(c + 60, k === 'arr' ? 'arrow' : 'glide'); c += k === 'arr' ? 430 : 560;
        } else if (k === 'sq') { s.items.push({ k, t: c, list: a.split(',').map(sq), tone: v || 'gold' }); cue(c + 60, 'notch'); c += 320; }
        else if (k === 'ghost' || k === 'there') {
          const [f, to] = a.split('-').map(sq), old = s.items.find(i => i.k === 'ghost' && i.path[i.path.length - 1] === f);
          if (old) { old.path.push(to); old.when.push(c); }
          else { const i = states[here()].at.indexOf(f); if (i < 0) fail(`no piece on ${a}`); s.items.push(k === 'there' ? { k: 'ghost', t: t + 100, who: i, path: [to, to], when: [t + 100], still: true } : { k, t: c, who: i, path: [f, to], when: [c] }); }
          if (k === 'ghost') { cue(c + 380, 'premove'); c += 760; }
        } else if (k === 'emo') {
          const i = states[here()].at.indexOf(sq(a)); if (!Acts.PLAY[v] || i < 0) fail(`${d} cannot be played`);
          // The big letters of a stamp would hide the actor, so one waits for the other.
          for (const x of s.items) if (x.k === 'stamp') c = Math.max(c, x.t + STAMP);
          seen[v] = (seen[v] || 0) + 1; s.items.push({ k, t: c, s: sq(a), who: i, kind: v, v: seen[v] - 1 }); for (const [ms, name] of Acts.CUES[v]) cue(c + ms, name);
          until = Math.max(until, c + 2300); c += 420;
        }
        else if (k === 'rate') {
          const K = Rate.KINDS[v], i = states[here()].at.indexOf(sq(a));
          if (!K || i < 0 || states[here()].last[1] !== sq(a)) fail(`${d} does not rate the last move`);
          s.items.push({ k, t: c, s: sq(a), kind: v, who: i }); cue(c, v); if (K.tap) cue(c + K.land, K.tap);
          c += K.word ? K.ms : 700;
        }
        else if (k === 'act') {
          const [kind, aim] = v.split('-'), i = states[here()].at.indexOf(sq(a));
          if (!ACTS[kind] || i < 0) fail(`${d} cannot be acted`);
          s.items.push({ k, t: c, who: i, kind, dir: aim ? [xy(sq(aim))[0] - xy(sq(a))[0], xy(sq(aim))[1] - xy(sq(a))[1]] : null });
          if (kind !== 'tremble') cue(c + (kind === 'lunge' ? 240 : 400), kind === 'lunge' ? 'move' : 'pick'); c += 280;
        } else if (k === 'cam') {
          if (a === '0') cams.push({ t: c, x: 0.5, y: 0.5, z: 1 });
          else { const p = a.split(',').map(n => xy(sq(n))); cams.push({ t: c, x: p.reduce((n, q) => n + q[0] + 0.5, 0) / p.length / 8, y: p.reduce((n, q) => n + q[1] + 0.5, 0) / p.length / 8, z: +v }); }
          c += 620;
        } else if (k === 'stamp') { for (const x of s.items) if (x.k === 'emo') c = Math.max(c, x.t + STAMP); s.items.push({ k, t: c, text: a.replace(/_/g, ' ') }); cue(c + 190, 'clash'); c += 420; }
        else if (k === 'quiz') {
          c = Math.max(c, t + words * 190); quiz = asked = true;
          s.items.push({ k, t: c, n: +a }); for (let i = 0; i < +a; i++) cue(c + i * 1000, 'hurry'); c += a * 1000 + 250;
        } else go(d, false);
      }
      const read = LEAD + 700 + words * WORD + (say ? 500 + count(say) * HEAR : 0);
      s.t1 = quiz ? c : Math.max(t + read, c + 1100, until);
      s.sayAt = say ? (quiz ? t + 900 : Math.min(t + 400 + words * WORD * 0.6, Math.max(t + 900, c + 250))) : null;
      if (say) cue(s.sayAt, 'pop');
      segs.push(s); t = s.t1;
    }
    ch++; marks.push({ t, name: 'Remember this' });
    cue(t + 40, 'page'); L.ideas.forEach((x, i) => cue(t + 900 + i * 1700, 'unlock')); seg('outro', OUTRO); cue(t - 1500, 'solved');
    cues.sort((a, b) => a.t - b.t);
    return made[id] = { id, op, L, who, host: host(id), states, trans, cams, segs, cues, marks, total: t, flipped, xy };
  }

  /* ---------- the player ---------- */
  let V = null, el = null, box = null, list = null, t = 0, playing = false, speed = 1, raf = 0, last = 0, cur = null, live = [], men = [], opts = {}, ids = 0, shown = -1, wasTime = '', eye = { x: 0, y: 0, z: 1 }, heroSuit = null, wide = false, real = false, rest = 0;
  const q = s => el.querySelector(s);
  const node = (tag, cls, html) => { const n = document.createElement(tag); n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
  // Styles are only written when they change, so a still picture costs nothing.
  function put(n, k, v) { const m = n._v || (n._v = {}); if (m[k] !== v) { m[k] = v; n.style[k] = v; } }
  const glyph = p => Art.piece(p, Prefs.pieces === 'letters');
  const title = L => L.split(' ').map(w => `<span class="vd-word">${[...w].map(c => `<i>${c}</i>`).join('')}</span>`).join(' ');

  function html() {
    const o = V.op, L = V.L, H = V.host, man = c => `<div class="${c}" data-m="idle" data-who="${H}">${Pok.svg('idle', H)}</div>`;
    return `<p class="sr" aria-live="polite" data-x="read"></p>
      <div class="vd-stage" style="--t1:${L.tone[0]};--t2:${L.tone[1]}" aria-hidden="true">
        <i class="vd-rays"></i><i class="vd-checks"></i>
        <div class="vd-board"><div class="vd-cam"><div class="vd-squares"></div><i class="vd-last"></i><i class="vd-last"></i><i class="vd-check"></i><div class="vd-under"></div><div class="vd-men"></div><svg class="vd-arrows" viewBox="0 0 800 800"></svg><div class="vd-over"></div></div><div class="vd-top"></div></div>
        <div class="vd-side"><p class="vd-ch"><b></b><span></span></p><div class="vd-cap"><div class="vd-pip">${Art.piece(o.side === 'b' ? 9 : 1)}</div><p></p><div class="vd-quiz"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16.500"/><circle cx="20" cy="20" r="16.500" pathLength="1"/></svg><b></b><span>Your turn to think. Pause if you like.</span></div></div>
          <p class="vd-moves"></p><div class="vd-talk">${man('vd-man')}<p class="vd-say"></p></div></div>
        <div class="vd-band"><b></b><span></span></div>
        <div class="vd-title"><i class="vd-rays"></i><i class="vd-checks"></i><div class="vd-hero"><i class="vd-actor">${Art.piece(L.hero | (o.side === 'b' ? 8 : 0))}</i></div><div class="vd-name"><h3>${title(L.name || o.name)}</h3><p>${L.hook}</p><em>You play ${o.side === 'w' ? 'White' : 'Black'}</em></div>${man('vd-hi')}</div>
        <div class="vd-out"><i class="vd-rays"></i><i class="vd-checks"></i><div class="vd-keep"><h3>Three things to remember</h3><ol>${L.ideas.map((x, i) => `<li><b>${i + 1}</b><span>${x}</span></li>`).join('')}</ol></div>${man('vd-hi')}</div>
        <i class="vd-blink"></i></div>
      <div class="vd-end" hidden><button type="button" class="btn sun" data-x="learn">${Art.icon('play')}Try it on the board</button><button type="button" class="btn light" data-x="again">${Art.icon('retry')}Watch again</button><button type="button" class="btn light" data-x="next">${Art.icon('next')}Next video</button></div>
      <div class="vd-ctl"><div class="vd-track"><div class="vd-fills">${V.marks.map((m, i) => `<i style="flex:${(V.marks[i + 1] ? V.marks[i + 1].t : V.total) - m.t}"><s></s></i>`).join('')}</div><b class="vd-knob"></b><span class="vd-peek" hidden></span><input type="range" min="0" max="${Math.round(V.total / 1000)}" step="1" value="0" aria-label="Place in the video"></div>
        <div class="vd-row"><button type="button" class="vd-play" data-x="play"></button><button type="button" data-x="back" aria-label="Previous step" data-tip="Previous step">${Art.icon('prev')}</button><button type="button" data-x="on" aria-label="Next step" data-tip="Next step">${Art.icon('next')}</button>
          <span class="vd-time"></span><button type="button" class="vd-speed" data-x="speed" aria-label="Speed"></button><button type="button" class="vd-full" data-x="full"></button></div></div>`;
  }

  function open(host, id, o) {
    close();
    V = compile(id); opts = o || {}; box = host; list = opts.list || null;
    el = node('div', 'vd', ''); el.setAttribute('role', 'group'); el.setAttribute('aria-label', `Video: ${V.L.name || V.op.name}`);
    el.innerHTML = html(); host.append(el);
    let d = ''; for (let i = 0; i < 64; i++) if (((i >> 3) + i) & 1) d += `M${(i & 7) * 100} ${(i >> 3) * 100}h100v100h-100z`;
    q('.vd-squares').innerHTML = `<svg viewBox="0 0 800 800"><path d="${d}"/></svg>`;
    cast(); t = 0; shown = -1; cur = null; wasTime = '';
    listen(); speedLabel(); playLabel(); fullLabel(); frame(0);
    if (opts.play) play();
  }
  function cast() {
    const m = q('.vd-men'); m.innerHTML = '';
    men = V.who.map(p => { const n = node('div', 'vd-pc', `<i>${glyph(p)}</i>`); m.append(n); return { p, n, in: n.firstChild, acts: [], plays: [], dim: null }; });
    if (cur) build(cur);
  }
  function close() {
    cancelAnimationFrame(raf); raf = 0; playing = false;
    if (wide) leave();
    if (el) { el.remove(); el = null; }
    V = cur = list = null; live = []; men = [];
  }

  /* ---------- one picture ---------- */
  function frame(now) {
    t = clamp(now, 0, V.total);
    let s = V.segs.length - 1; while (s > 0 && V.segs[s].t0 > t) s--;
    if (V.segs[s] !== cur) build(V.segs[s]);
    board(); camera();
    for (const f of live) f(t);
    bar();
  }

  function board() {
    let i = V.trans.length - 1; while (i >= 0 && V.trans[i].t > t) i--;
    const tr = V.trans[i], from = V.states[tr ? tr.a : 0], to = V.states[tr ? tr.b : 0], gone = tr ? t - tr.t : 0, p = tr ? clamp(gone / tr.ms) : 1, e = ease(p), calm = !Motion.on;
    men.forEach((m, j) => {
      const a = tr ? from.at[j] : to.at[j], b = to.at[j];
      let x, y, o = 1, sx = 1, sy = 1, r = 0, z = 1, flip = 0, kx = 0;
      if (a < 0 && b < 0) { put(m.n, 'visibility', 'hidden'); return; }
      if (b < 0) {
        // Taken: it fades under the piece that lands on it, like on every other board of the site.
        [x, y] = V.xy(a); o = 1 - clamp((gone - tr.ms * 0.6) / 130); z = 1;
        if (!o) { put(m.n, 'visibility', 'hidden'); return; }
      } else if (a < 0) { [x, y] = V.xy(b); o = p; sx = sy = 0.5 + 0.5 * e; }
      else if (a === b) [x, y] = V.xy(b);
      else {
        const [ax, ay] = V.xy(a), [bx, by] = V.xy(b);
        z = p < 1 ? 5 : 2;
        if (calm || tr.kind === 'back') { x = mix(ax, bx, e); y = mix(ay, by, e); }
        else {
          const w = Board.pose(m.p & 7, tr.ms, gone, Math.sign(bx - ax), Math.sign(by - ay));
          x = mix(ax, bx, w.go) + w.x; y = mix(ay, by, w.go) + w.y; r = w.r; sx = w.sx; sy = w.sy; kx = w.kx;
        }
      }
      for (const w of m.acts) {
        const u = (t - w.t) / ACTS[w.kind][0];
        if (u <= 0 || u >= 1) continue;
        const v = ACTS[w.kind][1](u), k = calm ? 0.25 : 1;
        x += ((v.x || 0) + (v.go ? v.go * w.dir[0] : 0)) * k; y -= ((v.y || 0) - (v.go ? v.go * w.dir[1] : 0)) * k; r += (v.r || 0) * k;
        sx *= 1 + ((v.sx || 1) - 1) * k; sy *= 1 + ((v.sy || 1) - 1) * k; if (!calm) flip = v.flip || 0; z = 4;
      }
      // An act of its own, see acts.js. Its time is the time of the video, and near the right edge everything is held out to the left.
      for (const w of m.plays) {
        const l = t - w.t, k = l <= 0 ? 0 : clamp((cur.t1 - t) / 200);
        if (k <= 0) { w.suit.paint(BLANK, 0); continue; }
        const v = Acts.pose(w.kind, calm ? Acts.STILL[w.kind] : l, m.p, Acts.ways(w.v, V.xy(w.s)[0] > 5));
        w.suit.paint(v, k); z = 6;
        if (!calm) { x += v.x * k; y -= v.y * k; r += v.r * k; sx *= 1 + (v.sx - 1) * k; sy *= 1 + (v.sy - 1) * k; flip += v.flip; }
      }
      if (m.dim !== null && t > m.dim) o *= 1 - 0.74 * clamp((t - m.dim) / 200);
      put(m.n, 'visibility', 'visible'); put(m.n, 'opacity', o.toFixed(3)); put(m.n, 'zIndex', z);
      put(m.n, 'transform', `translate(${(x * 100).toFixed(2)}%,${(y * 100).toFixed(2)}%)`);
      put(m.in, 'transform', r || flip || kx || sx !== 1 || sy !== 1 ? `rotate(${r.toFixed(2)}deg) rotateY(${flip.toFixed(1)}deg)${kx ? ` skewX(${kx.toFixed(2)}deg)` : ''} scale(${sx.toFixed(4)},${sy.toFixed(4)})` : 'none');
    });
    // The last move, the king in check, and the moves so far.
    const [A, B] = el.querySelectorAll('.vd-last'), chk = q('.vd-check'), L = to.last;
    [A, B].forEach((n, k) => {
      if (!L || (k && p < 0.6)) { put(n, 'opacity', 0); return; }
      const [x, y] = V.xy(L[k]); put(n, 'opacity', 1); put(n, 'transform', `translate(${x * 100}%,${y * 100}%)`); put(n, 'background', (x + y) & 1 ? 'var(--ld)' : 'var(--ll)');
    });
    if (to.check !== null && p > 0.8) { const [x, y] = V.xy(to.check); put(chk, 'opacity', (0.75 + 0.25 * Math.sin(t / 130)).toFixed(2)); put(chk, 'transform', `translate(${x * 100}%,${y * 100}%)`); } else put(chk, 'opacity', 0);
    const n = tr && p > 0.5 ? tr.b : tr ? tr.a : 0;
    if (n !== shown) {
      shown = n; const S = V.states[n].sans, from = Math.max(0, S.length - 4 - (S.length % 2));
      q('.vd-moves').innerHTML = S.slice(from).map((m, i) => { const k = from + i; return `${k % 2 ? '' : `<i>${k / 2 + 1}.</i>`}<span class="${k === S.length - 1 ? 'on' : ''}">${m}</span>`; }).join('');
    }
  }

  function camera() {
    let i = V.cams.length - 1; while (i && V.cams[i].t > t) i--;
    const b = V.cams[i], a = V.cams[i - 1] || b, e = ease(clamp((t - b.t) / 900)), c = q('.vd-cam');
    let z = mix(a.z, b.z, e), x = clamp(0.5 - mix(a.x, b.x, e) * z, 1 - z, 0), y = clamp(0.5 - mix(a.y, b.y, e) * z, 1 - z, 0);
    if (!Motion.on) { z = 1; x = y = 0; }
    else for (const s of cur.items) if (s.k === 'stamp' && t > s.t + 190 && t < s.t + 520) { const u = (t - s.t - 190) / 330, k = (1 - u) * 0.011; x += Math.sin(u * 38) * k; y += Math.cos(u * 31) * k; }
    put(c, 'transform', `translate(${(x * 100).toFixed(2)}%,${(y * 100).toFixed(2)}%) scale(${z.toFixed(4)})`);
    eye = { x, y, z };
  }

  /* ---------- the parts of one step ---------- */
  function build(s) {
    const was = cur; cur = s; live = [];
    for (const m of men) { for (const w of m.plays) w.suit.off(); m.acts = []; m.plays = []; m.dim = null; }
    if (heroSuit) { heroSuit.off(); heroSuit = null; }
    const under = q('.vd-under'), over = q('.vd-over'), top = q('.vd-top'), arrows = q('.vd-arrows'), cap = q('.vd-cap'), man = q('.vd-man');
    under.innerHTML = over.innerHTML = top.innerHTML = arrows.innerHTML = '';
    const mode = s.kind;
    el.dataset.part = mode;
    put(q('.vd-title'), 'display', mode === 'intro' ? 'grid' : 'none'); put(q('.vd-out'), 'display', mode === 'outro' ? 'grid' : 'none'); put(q('.vd-band'), 'display', mode === 'band' ? 'flex' : 'none');
    live.push(now => { for (const n of el.querySelectorAll('.vd-rays')) put(n, 'transform', `rotate(${Motion.on ? (now / 190 % 360).toFixed(2) : 8}deg)`); });
    if (mode === 'intro') intro(s); else if (mode === 'outro') outro(s); else if (mode === 'band') band(s);
    if (s.ch >= 0 && s.ch < V.marks.length - 2) { q('.vd-ch b').textContent = s.ch + 1; q('.vd-ch span').textContent = V.marks[s.ch + 1].name; }
    cap.style.visibility = mode === 'beat' ? 'visible' : 'hidden'; q('.vd-quiz').hidden = true;
    const now = V.marks.findIndex((m, i) => t < (V.marks[i + 1] ? V.marks[i + 1].t : 1e12));
    if (list) list.querySelectorAll('[data-at]').forEach((n, i) => i === now ? n.setAttribute('aria-current', 'step') : n.removeAttribute('aria-current'));
    if (mode !== 'beat') { if (mode === 'band') Pok.mood(man, 'idle'); say(null); return; }

    // The words come in one after another, and Pip hops beside them.
    const p = cap.querySelector('p'), plain = s.text.replace(/\*\*/g, '');
    let bold = false;
    p.innerHTML = s.text.split(/(\*\*)/).map(x => { if (x === '**') { bold = !bold; return ''; } return x.split(/(\s+)/).map(w => w.trim() ? `<span class="${bold ? 'key' : ''}">${w}</span>` : w).join(''); }).join('');
    el.querySelector('[data-x=read]').textContent = playing || (was && was.kind !== 'intro') ? plain : '';
    const spans = [...p.children], pip = cap.querySelector('.vd-pip svg');
    live.push(now => {
      const l = now - s.t0;
      spans.forEach((n, i) => { const u = Motion.on ? clamp((l - 60 - i * 52) / 220) : clamp(l / 200); put(n, 'opacity', u.toFixed(2)); put(n, 'transform', u < 1 && Motion.on ? `translateY(${((1 - out(u)) * 60).toFixed(1)}%)` : 'none'); });
      const span = spans.length * 52, u = l / 330, h = Motion.on && l < span ? Math.abs(Math.sin(u * 3.1416)) : 0;
      put(pip, 'transform', `translateY(${(-h * 24).toFixed(1)}%) scale(${(1 + (1 - h) * (h ? 0.06 : 0)).toFixed(3)},${(1 - (1 - h) * (h ? 0.08 : 0)).toFixed(3)})`);
      const c = Motion.on ? spring(l) : 1; put(cap, 'transform', l < 700 && Motion.on ? `scale(${(0.94 + c * 0.06).toFixed(4)})` : 'none');
    });
    if (man.dataset.m !== Pok.as(s.mood)) Pok.mood(man, s.mood);
    say(s);

    const fade = now => clamp((s.t1 - now) / 200), at = (n, k) => { const [x, y] = V.xy(k); n.style.left = x * 12.5 + '%'; n.style.top = y * 12.5 + '%'; return n; };
    s.items.forEach((i, idx) => {
      if (i.k === 'act') men[i.who].acts.push(i);
      else if (i.k === 'sq') i.list.forEach((k, n) => {
        const d = at(node('i', 'vd-sq'), k); d.dataset.tone = i.tone; under.append(d);
        const hot = s.items.some(x => x.k === 'quiz');
        live.push(now => { const l = now - i.t - n * 60, v = Motion.on ? spring(l) : clamp(l / 200); put(d, 'opacity', (clamp(l / 120) * fade(now) * (hot ? 0.8 + 0.2 * Math.sin(now / 190) : 1)).toFixed(3)); put(d, 'transform', `scale(${(0.5 + 0.5 * v).toFixed(3)})`); });
      });
      else if (i.k === 'arr') arrow(arrows, i, fade, false, s.items.some(x => x.k === 'emo' && x.s === i.to));
      else if (i.k === 'beam') beam(arrows, i, fade);
      else if (i.k === 'ghost') ghost(over, arrows, i, fade, s.items[idx - 1]);
      else if (i.k === 'emo') men[i.who].plays.push(Object.assign({ suit: Acts.dress(men[i.who].in, men[i.who].p) }, i));
      else if (i.k === 'rate') {
        // The same rating as on the board of a game, only that the clock is the clock of the video and the word stays in front of the camera.
        const [x, y] = V.xy(i.s), r = Rate.make(over, x, y, i.kind, { low: under, big: top, spot: () => [(x + 0.5) / 8 * eye.z + eye.x, (y + 0.5) / 8 * eye.z + eye.y, eye.z / 8] });
        live.push(now => { const l = now - i.t; r.fade((l <= 0 ? 0 : fade(now)).toFixed(3)); if (l > 0) r.draw(l, !Motion.on); });
      } else if (i.k === 'stamp') {
        /* Big letters that pop up one after another, each on its own little spring and each tipped a little its own way, with a ring of light where they
           land. When their time is up they pop away again in the same order. */
        const chars = [...i.text], gap = Math.min(28, 230 / chars.length), out = 1900;
        const n = node('b', 'vd-stamp', `<s class="vd-ring"></s><span>${chars.map((ch, k) => ch === ' ' ? '<i class="sp"> </i>' : `<i>${ch}</i>`).join('')}</span>`);
        n.style.setProperty('--fit', Math.min(17, 126 / chars.length) + 'cqw'); top.append(n);
        const ls = [...n.querySelectorAll('i')], ring = n.firstChild, tip = k => ((k * 7) % 5 - 2) * 2.2;
        live.push(now => {
          const l = now - i.t; put(n, 'opacity', l <= 0 || l > out + 240 + gap * chars.length ? 0 : 1);
          if (!Motion.on) { ls.forEach(e => put(e, 'transform', 'none')); put(ring, 'opacity', 0); return; }
          ls.forEach((e, k) => {
            const a = l - k * gap, b = l - out - k * gap * 0.6, v = b > 0 ? Math.max(0, 1 - (b / 200) ** 2) * (1 + 0.15 * Math.sin(Math.min(1, b / 200) * Math.PI)) : spring(a * 1.25);
            put(e, 'transform', `translateY(${((1 - Math.min(1, v)) * 0.35 - (b > 0 ? b / 200 * 0.25 : 0)).toFixed(3)}em) rotate(${(tip(k) * (1 + (1 - Math.min(1, v)) * 3)).toFixed(1)}deg) scale(${Math.max(0, v).toFixed(3)})`);
          });
          const r = clamp((l - 120) / 460); put(ring, 'opacity', (r > 0 && r < 1 ? 0.85 * (1 - r) : 0).toFixed(3)); put(ring, 'transform', `translate(-50%,-50%) scale(${(0.35 + 1.25 * (1 - (1 - r) ** 3)).toFixed(3)})`);
        });
      } else if (i.k === 'quiz') {
        const z = q('.vd-quiz'), c = z.querySelectorAll('circle')[1], b = z.querySelector('b'); z.hidden = false;
        live.push(now => { const l = now - i.t, u = clamp(l / (i.n * 1000)); put(z, 'opacity', clamp((l + 300) / 300).toFixed(2)); put(c, 'strokeDashoffset', u.toFixed(3)); const left = String(Math.max(1, Math.ceil(i.n - Math.max(0, l) / 1000))); if (b.textContent !== left) b.textContent = left; const k = l > 0 ? l % 1000 : 999; put(b, 'transform', Motion.on ? `scale(${(1 + 0.35 * Math.exp(-k / 120)).toFixed(3)})` : 'none'); });
      } else if (i.k === 'rewind') {
        const n = node('i', 'vd-rewind' + (i.on ? ' vd-fore' : ''), '<svg viewBox="0 0 48 24"><path d="M22 2L4 12l18 10zM44 2L26 12l18 10z"/></svg>'); top.append(n);
        live.push(now => { const l = now - i.t; put(n, 'opacity', now < i.t ? 0 : (clamp(l / 100) * clamp((i.end - now) / 220 + 0.01)).toFixed(3)); put(n, 'transform', Motion.on ? `${i.on ? 'scaleX(-1) ' : ''}translateX(${(-Math.abs(Math.sin(l / 140)) * 9).toFixed(1)}%)` : 'none'); });
      }
    });
  }

  // The host's line, or nothing.
  function say(s) {
    const n = q('.vd-say'), man = q('.vd-man');
    n.textContent = s && s.say || ''; put(n, 'visibility', s && s.say ? 'visible' : 'hidden');
    if (!s || !s.say) { if (man.classList.contains('talk')) Pok.talk(man, 0); return; }
    const long = 500 + count(s.say) * 210;
    live.push(now => {
      const l = now - s.sayAt, v = Motion.on ? spring(l) : clamp(l / 160), talk = playing && l > 0 && l < long;
      put(n, 'opacity', (clamp(l / 60) * clamp((s.t1 - now) / 180)).toFixed(3)); put(n, 'transform', Motion.on ? `scale(${Math.max(0, v).toFixed(3)})` : 'none');
      if (man.classList.contains('talk') !== talk) Pok.talk(man, talk);
      const h = Motion.on && l > 0 && l < 420 ? Math.sin(l / 420 * 3.1416) : 0; put(man, 'transform', h ? `translateY(${(-h * 9).toFixed(1)}%) scale(${(1 - h * 0.03).toFixed(3)},${(1 + h * 0.05).toFixed(3)})` : 'none');
    });
  }

  const SVG = 'http://www.w3.org/2000/svg', mid = s => { const [x, y] = V.xy(s); return [x * 100 + 50, y * 100 + 50]; };
  // `short`: somebody is acting on that square, so the arrow stops at its edge and leaves the face alone.
  function arrow(host, i, fade, slim, short) {
    const [x1, y1] = mid(i.f), end = mid(i.to), [X, Y] = [end[0] - x1, end[1] - y1], g = document.createElementNS(SVG, 'g'), id = 'vw' + (++ids), bend = Math.abs(X * Y) === 20000 ? 1 : 0, far = Math.hypot(X, Y), cut = short ? 43 : 0;
    const x2 = end[0] - cut * (bend ? Math.abs(X) < Math.abs(Y) ? Math.sign(X) : 0 : X / far), y2 = end[1] - cut * (bend ? Math.abs(Y) < Math.abs(X) ? Math.sign(Y) : 0 : Y / far);
    g.setAttribute('class', 'aw' + (slim ? ' slim' : '')); g.dataset.tone = i.tone;
    g.innerHTML = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="currentColor" stop-opacity=".5"/><stop offset=".45" stop-color="currentColor" stop-opacity=".92"/><stop offset="1" stop-color="currentColor"/></linearGradient><path class="aw-low"/><path class="aw-top" style="fill:url(#${id})"/>`;
    host.append(g);
    const paths = g.querySelectorAll('path'); let drawn = -1;
    live.push(now => {
      const l = now - i.t, p = Motion.on ? clamp(l / 340) : 1, e = p < 1 ? 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2) : 1;
      put(g, 'opacity', (l <= 0 ? 0 : clamp(l / 70) * fade(now) * (slim ? 0.8 : 0.93)).toFixed(3));
      if (l > 0 && e !== drawn) { drawn = e; const { d } = Board.arrow(x1, y1, mix(x1, x2, Math.max(0.12, e)), mix(y1, y2, Math.max(0.12, e)), slim, bend * ease(p), 0); for (const n of paths) n.setAttribute('d', d); }
    });
  }
  // A long line of sight: a soft band with dashes running along it and a ring at the far end.
  function beam(host, i, fade) {
    const [x1, y1] = mid(i.f), [x2, y2] = mid(i.to), D = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / D, uy = (y2 - y1) / D, g = document.createElementNS(SVG, 'g');
    g.setAttribute('class', 'vd-beam'); g.dataset.tone = i.tone;
    g.innerHTML = '<line class="b1"/><line class="b2"/><circle r="46"/>'; host.append(g);
    const lines = g.querySelectorAll('line'), ring = g.lastChild; ring.setAttribute('cx', x2); ring.setAttribute('cy', y2);
    for (const n of lines) { n.setAttribute('x1', x1 + ux * 40); n.setAttribute('y1', y1 + uy * 40); }
    live.push(now => {
      const l = now - i.t, p = Motion.on ? ease(clamp(l / 460)) : 1, len = mix(60, D - 50, p), k = (now % 900) / 900;
      put(g, 'opacity', (l <= 0 ? 0 : clamp(l / 80) * fade(now)).toFixed(3)); if (l <= 0) return;
      for (const n of lines) { n.setAttribute('x2', (x1 + ux * len).toFixed(1)); n.setAttribute('y2', (y1 + uy * len).toFixed(1)); }
      put(lines[1], 'strokeDashoffset', Motion.on ? (-now / 11 % 48).toFixed(1) : 0);
      put(ring, 'opacity', p < 1 ? 0 : Motion.on ? (1 - k).toFixed(2) : 0.9); ring.setAttribute('r', Motion.on ? (30 + 24 * out(k)).toFixed(1) : 44);
    });
  }
  // A move that could come: the piece steps out of itself, half seen, and walks to where it would like to go.
  function ghost(host, arrows, i, fade, before) {
    const n = node('div', 'vd-pc vd-ghost', glyph(V.who[i.who])); host.append(n);
    men[i.who].dim = i.t;
    const castle = (V.who[i.who] & 7) === 6 || (before && before.k === 'ghost' && (V.who[before.who] & 7) === 6);
    if (!castle && !i.still) i.when.forEach((w, k) => arrow(arrows, { f: i.path[k], to: i.path[k + 1], t: w + 60, tone: 'violet' }, fade, true));
    live.push(now => {
      let k = i.when.length - 1; while (k > 0 && i.when[k] > now) k--;
      const l = now - i.when[k], p = clamp(l / 520), e = Motion.on ? ease(p) : 1, [ax, ay] = V.xy(i.path[k]), [bx, by] = V.xy(i.path[k + 1]), up = Motion.on && !i.still ? Math.sin(p * 3.1416) : 0;
      put(n, 'opacity', (l <= 0 && !k ? 0 : clamp((now - i.t) / 120) * fade(now) * (0.72 + 0.12 * Math.sin(now / 260))).toFixed(3));
      put(n, 'transform', `translate(${(mix(ax, bx, e) * 100).toFixed(2)}%,${((mix(ay, by, e) - up * 0.3) * 100).toFixed(2)}%) scale(${(1 + up * 0.12).toFixed(3)})`);
    });
  }
  function band(s) {
    const n = q('.vd-band'); n.querySelector('b').textContent = s.ch + 1; n.querySelector('span').textContent = s.text;
    live.push(now => { const l = now - s.t0, a = out(l / 380), b = clamp((l - (BAND - 340)) / 340); put(n, 'opacity', Motion.on ? 1 : Math.min(clamp(l / 200), 1 - b).toFixed(2)); put(n, 'transform', Motion.on ? `translateX(${((a - 1) * 112 + b * b * 112).toFixed(2)}%) skewX(-8deg)` : 'none'); put(n.firstChild, 'transform', Motion.on ? `skewX(8deg) scale(${spring(l - 260).toFixed(3)})` : 'none'); });
  }
  function intro(s) {
    const n = q('.vd-title'), hero = n.querySelector('.vd-hero'), cs = [...n.querySelectorAll('h3 i')], line = n.querySelector('p'), tag = n.querySelector('em'), man = n.querySelector('.vd-hi');
    let face = '';
    const star = V.L.hero | (V.op.side === 'b' ? 8 : 0), body = hero.querySelector('.vd-actor'); heroSuit = Acts.dress(body, star);
    live.push(now => {
      const l = now - s.t0, off = clamp((l - (INTRO - 560)) / 560), on = Motion.on;
      put(n, 'transform', on ? `translateX(${(-ease(off) * 104).toFixed(2)}%)` : 'none'); put(n, 'opacity', on ? 1 : (1 - off).toFixed(2));
      // The piece falls in, lands flat and rings.
      const f = clamp((l - 520) / 480), k = l - 1000, w = k > 0 ? Math.exp(-k / 130) * Math.cos(k / 62) : 0, idle = k > 900 ? Math.sin((k - 900) / 420) * 3 : 0;
      put(hero, 'transform', on ? `translateY(${((f * f - 1) * 190).toFixed(1)}%) rotate(${idle.toFixed(2)}deg) scale(${(1 + 0.24 * w).toFixed(3)},${(1 - 0.28 * w).toFixed(3)})` : 'none');
      const hi = l - 1500, wave = Acts.pose('hi', on ? hi : Acts.STILL.hi, star, Acts.ways()); heroSuit.paint(hi > 0 || !on ? wave : BLANK); put(body, 'transform', on && hi > 0 ? `translateY(${(-wave.y * 100).toFixed(2)}%) rotate(${wave.r.toFixed(2)}deg)` : 'none'); body.classList.toggle('ak-on', hi > 0 || !on);
      cs.forEach((c, i) => { const v = on ? spring(l - 1120 - i * 45) : 1; put(c, 'transform', `translateY(${((1 - v) * 70).toFixed(1)}%) scale(${Math.max(0, v).toFixed(3)})`); put(c, 'opacity', on ? clamp((l - 1120 - i * 45) / 60).toFixed(2) : 1); });
      const a = on ? spring(l - 2150) : 1, b = on ? spring(l - 2700) : 1, m = on ? spring(l - 1700) : 1;
      put(line, 'opacity', on ? clamp((l - 2150) / 160).toFixed(2) : 1); put(line, 'transform', `translateX(${((1 - a) * -12).toFixed(1)}%)`);
      put(tag, 'opacity', on ? clamp((l - 2700) / 100).toFixed(2) : 1); put(tag, 'transform', `scale(${Math.max(0, b).toFixed(3)})`);
      put(man, 'transform', `translateY(${((1 - m) * 125).toFixed(1)}%)`);
      const want = l > 1900 ? 'cheer' : 'wow'; if (want !== face) { face = want; Pok.mood(man, want); if (want === 'cheer' && playing) Pok.pulse(man, 'wave'); }
    });
  }
  function outro(s) {
    const n = q('.vd-out'), rows = [...n.querySelectorAll('li')], man = n.querySelector('.vd-hi');
    Pok.mood(man, 'joy');
    live.push(now => {
      const l = now - s.t0, on = Motion.on, a = out(l / 520);
      put(n, 'transform', on ? `translateX(${((1 - a) * 102).toFixed(2)}%)` : 'none'); put(n, 'opacity', on ? 1 : clamp(l / 250).toFixed(2));
      rows.forEach((r, i) => { const k = l - 900 - i * 1700, v = on ? spring(k) : 1; put(r, 'opacity', clamp(k / 120).toFixed(2)); put(r, 'transform', on ? `translateX(${((1 - v) * 18).toFixed(1)}%)` : 'none'); put(r.firstChild, 'transform', on ? `scale(${Math.max(0, spring(k - 120)).toFixed(3)}) rotate(${((1 - clamp(k / 500)) * -90).toFixed(0)}deg)` : 'none'); });
      put(man, 'transform', on ? `translateY(${((1 - spring(l - 420)) * 125).toFixed(1)}%)` : 'none');
    });
  }

  /* ---------- the bar ---------- */
  function bar() {
    const x = t / V.total, fills = el.querySelectorAll('.vd-fills s');
    V.marks.forEach((m, i) => put(fills[i], 'transform', `scaleX(${clamp((t - m.t) / ((V.marks[i + 1] ? V.marks[i + 1].t : V.total) - m.t)).toFixed(4)})`));
    put(q('.vd-knob'), 'left', (x * 100).toFixed(3) + '%');
    const s = `${time(t)} / ${time(V.total)}`;
    if (s !== wasTime) { wasTime = s; q('.vd-time').textContent = s; const r = q('input[type=range]'); if (document.activeElement !== r || playing) r.value = Math.round(t / 1000); r.setAttribute('aria-valuetext', `${spoken(t)} of ${spoken(V.total)}`); }
    // The buttons come with the last card, so nobody has to sit it out.
    q('.vd-end').hidden = cur.kind !== 'outro' || t - cur.t0 < 430;
  }
  function playLabel() { const b = q('.vd-play'), end = t >= V.total, n = playing ? 'Pause' : end ? 'Watch again' : 'Play'; b.innerHTML = Art.icon(playing ? 'pause' : end ? 'retry' : 'run'); b.setAttribute('aria-label', n); el.classList.toggle('playing', playing); }
  function speedLabel() { const b = q('.vd-speed'); b.textContent = speed + '×'; b.setAttribute('aria-label', `Speed, now ${speed} times`); }

  function tick(now) {
    raf = 0;
    if (!playing || !el || !el.isConnected) return;
    // A slow computer drops pictures, never words: the clock runs on unless the page was really away.
    const dt = Math.max(0, now - last); last = now;
    const was = t, next = Math.min(V.total, t + (dt > 600 ? 16 : dt) * speed);
    for (const c of V.cues) if (c.t > was && c.t <= next) {
      Sound.play(c.name, 0, false, c.how);
      if (c.look !== undefined) { const r = q('.vd-board').getBoundingClientRect(), [x, y] = V.xy(c.look); Pok.look(q('.vd-man'), r.left + (x + 0.5) * r.width / 8, r.top + (y + 0.5) * r.height / 8, 900); }
    }
    frame(next);
    if (t >= V.total) { playing = false; playLabel(); el.querySelector('[data-x=read]').textContent = 'The video is over.'; if (opts.done) opts.done(V.id); return; }
    raf = requestAnimationFrame(tick);
  }
  function play() { if (!el || playing) return; if (t >= V.total) frame(0); playing = true; last = performance.now(); playLabel(); wake(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
  function pause() { if (!el || !playing) return; playing = false; cancelAnimationFrame(raf); raf = 0; Pok.talk(q('.vd-man'), 0); playLabel(); wake(); }
  function toggle(flash) {
    playing ? pause() : play();
    if (flash && el) { const b = q('.vd-blink'); b.innerHTML = Art.icon(playing ? 'run' : 'pause'); Motion.run(b, [{ opacity: 0.95, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 520 }); }
  }
  function seek(ms) { if (!el) return; frame(ms); playLabel(); }
  // To the start of the step before or after this one.
  function step(d) {
    const k = V.segs.indexOf(cur), to = d < 0 ? (t - cur.t0 > 900 || k === 0 ? k : k - 1) : k + 1;
    seek(to >= V.segs.length ? V.total : V.segs[to].t0 + (d < 0 ? 1 : 0)); Sound.play('tick');
  }

  /* ---------- full screen ---------- */
  /* Where the browser allows it the video takes the whole screen. Inside a frame that does not allow it, and on a phone that only knows full screen
     for films, it takes the whole window instead. Both look the same from in here: the class `wide`, and the same button to get back. */
  const taken = () => document.fullscreenElement || document.webkitFullscreenElement;
  function full() { wide ? leave() : enter(); }
  function enter() {
    if (!el) return;
    const ask = el.requestFullscreen || el.webkitRequestFullscreen, no = () => { real = false; if (wide && el) lift(); };
    stretch(true);
    if (!ask || !(document.fullscreenEnabled || document.webkitFullscreenEnabled)) { no(); return; }
    real = true;
    try { const p = ask.call(el); if (p && p.catch) p.catch(no); } catch (e) { no(); }
  }
  // Above everything else on the page, whatever it is nested in.
  function lift() { if (!el.showPopover) return; el.setAttribute('popover', 'manual'); try { el.showPopover(); } catch (e) { el.removeAttribute('popover'); } }
  function leave() {
    stretch(false); real = false;
    if (taken()) { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(() => {}); }
    if (el.hasAttribute('popover')) { try { el.hidePopover(); } catch (e) { /* it was closed already */ } el.removeAttribute('popover'); }
  }
  function stretch(v) { wide = v; el.classList.toggle('wide', v); document.documentElement.classList.toggle('vd-lock', v); fullLabel(); wake(); }
  function fullLabel() { const b = q('.vd-full'), n = wide ? 'Exit full screen' : 'Full screen'; b.innerHTML = `${Art.icon(wide ? 'shrink' : 'full')}<span>${n}</span>`; b.setAttribute('aria-label', n); }
  // While a full-screen video plays and nobody touches anything, the pointer goes away, and on a small screen the bar does too.
  function wake() { clearTimeout(rest); el.classList.remove('vd-idle'); if (wide && playing) rest = setTimeout(() => { if (el && wide && playing && !el.querySelector('.vd-ctl :focus-visible')) el.classList.add('vd-idle'); }, 2600); }
  for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, () => { if (wide && real && el && !taken()) { real = false; stretch(false); } });

  function keys(e) {
    if (!el || !el.offsetWidth || e.ctrlKey || e.metaKey || e.altKey) return;
    wake();
    if (e.key === 'Escape' && wide) { leave(); e.preventDefault(); return; }
    const a = e.target, typing = a.closest && a.closest('button,a,input,select,textarea'), k = e.key;
    if (typing && !(el.contains(a) && k !== ' ' && k !== 'Enter' && !(a.type === 'range' && /^(Arrow|Home|End|Page)/.test(k)))) return;
    if (k === ' ' || k === 'k') toggle(true); else if (k === 'ArrowLeft') seek(t - 5000); else if (k === 'ArrowRight') seek(t + 5000); else if (k === 'f') full(); else return;
    e.preventDefault();
  }
  function listen() {
    q('.vd-stage').addEventListener('click', () => toggle(true));
    q('.vd-stage').addEventListener('dblclick', full);
    el.addEventListener('pointermove', () => { if (wide) wake(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-x]'); if (!b) return;
      const x = b.dataset.x;
      if (x === 'play') toggle(); else if (x === 'back') step(-1); else if (x === 'on') step(1); else if (x === 'full') full();
      else if (x === 'speed') { const S = [1, 1.25, 1.5, 0.75]; speed = S[(S.indexOf(speed) + 1) % S.length]; speedLabel(); }
      else if (x === 'again') { seek(0); play(); }
      else if (opts[x]) { const was = wide; opts[x](V.id); if (was && x === 'next' && el) enter(); }
    });
    const r = q('input[type=range]'), peek = q('.vd-peek'), where = e => { const b = r.getBoundingClientRect(); return clamp((e.clientX - b.left) / b.width); };
    let drag = false, ran = false;
    const go = x => { seek(x * V.total); };
    // The bar follows the pointer exactly; the arrow keys of the range still work for everybody else.
    r.addEventListener('pointerdown', e => { if (e.button) return; drag = true; ran = playing; pause(); try { r.setPointerCapture(e.pointerId); } catch (x) { /* no capture */ } go(where(e)); });
    r.addEventListener('pointermove', e => { const x = where(e); if (drag) go(x); if (e.pointerType === 'mouse' || drag) { const ms = x * V.total, k = V.marks.filter(m => m.t <= ms).length - 1; peek.hidden = false; peek.textContent = `${time(ms)}  ${V.marks[k].name}`; peek.style.left = clamp(x * 100, 12, 88) + '%'; } });
    r.addEventListener('pointerleave', () => { if (!drag) peek.hidden = true; });
    const end = () => { if (!drag) return; drag = false; peek.hidden = true; if (ran && t < V.total) play(); else playLabel(); };
    r.addEventListener('pointerup', end); r.addEventListener('pointercancel', end);
    r.addEventListener('input', () => { if (!drag) seek(+r.value * 1000); });
  }
  addEventListener('keydown', keys);
  addEventListener('prefs', e => { if (el && e.detail === 'pieces') cast(); });

  // The picture on a card: the colours and the piece of the video, and its host making the face that goes with it.
  function thumb(id) {
    const V = compile(id), L = V.L;
    return `<span class="vt" style="--t1:${L.tone[0]};--t2:${L.tone[1]}"><i class="vt-rays"></i><i class="vt-hero">${Art.piece(L.hero | (V.op.side === 'b' ? 8 : 0))}</i><i class="vt-pok" data-m="${L.mood}" data-who="${V.host}">${Pok.svg(L.mood, V.host)}</i><b class="vt-hook">${L.hook}</b><i class="vt-go">${Art.icon('run')}</i><em>${time(V.total)}</em></span>`;
  }

  return {
    open, close, play, pause, seek, toggle, thumb, compile, time, spoken, full, host, ACTS,
    length: id => compile(id).total, marks: id => compile(id).marks,
    peek: () => V && { id: V.id, t, total: V.total, playing, speed, wide, part: cur && cur.kind }
  };
})();
