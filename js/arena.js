/* Bots: Play. Any two of the bots sit down at one board and play each other while you watch, talking as they go. You choose who has White and who has
   Black, the clock, and how quickly they move: a fixed number of seconds, or Automatic. In Automatic they look a little longer than they do against you,
   and share out their time the way people do: quick in the opening and in forced lines, slower where it gets sharp, and faster when the clock runs low. */
const Arena = (() => {
  const SPEEDS = [['auto', 'Auto'], ['0.5', '½ s'], ['1', '1 s'], ['2', '2 s'], ['3', '3 s'], ['5', '5 s']];
  const VALUE = [0, 1, 3, 3, 5, 9, 0];
  let el, board, shown = false, away = false;
  let game = new CC.Game(), phase = 'setup', view = null, result = null;   // setup | game | over
  let token = 0, gameId = 0, paused = false;
  let tc = CLOCKS[0], clocks = [0, 0], tickAt = 0;
  let seats = {}, talks = {}, plans = {}, scratched = {}, heat = [], timers = {}, speakUntil = 0, london = false;
  let choice = Object.assign({ w: 'hobbes', b: 'shin', clock: '5+3', speed: 'auto', talk: true }, Store.get('arena', {}));
  if (!BOTS[choice.w]) choice.w = 'hobbes';
  if (!BOTS[choice.b]) choice.b = 'shin';
  seats = { 0: choice.w, 8: choice.b };

  const live = () => phase === 'game';
  const name = c => BOTS[seats[c]].name;
  // Who sits where: the row at the top of the board shows Black, unless the board has been turned round.
  const row = c => $(`.who[data-c="${c}"]`, el);
  const face = c => $('.face', row(c));
  const mood = (c, m) => Pok.mood(face(c), m);
  const ctl = { touch() { if (view !== null) { look(null); return true; } return false; }, pick: () => false, targets: () => [], wantsPromo: () => false, drop: () => false, cancel: () => false };

  /* ---------- the picture on the way in ---------- */
  /* The two who are about to play, on either side of a little board under two warm lamps, with the VS between them. It is drawn like a page from a
     picture book: watercolour washes with soft, uneven edges, a pen line round everything that wanders a little, pencil strokes in the shadows and a
     grain of paper over the whole (see `ink`, `wash` and `hatch` in art.js). Drawn fresh for every pairing. */
  function art(w, b) {
    const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
    // A blot of paint: a round shape whose edge comes and goes.
    const blot = (cx, cy, rx, ry, fill, o, k = 0.22) => { const n = 11, p = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, q = 1 + (r() - 0.5) * 2 * k; return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; }); const m = (a, c) => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], f = v => v.map(x => x.toFixed(1)).join(' '); let d = `M${f(m(p[n - 1], p[0]))}`; for (let i = 0; i < n; i++) d += `Q${f(p[i])} ${f(m(p[i], p[(i + 1) % n]))}`; return `<path d="${d}z" fill="${fill}" opacity="${o}"/>`; };
    // Little sparkles and dots, drawn with the pen.
    const spark = (x, y, k) => `<path d="M${x} ${y - 9 * k}C${x + 1.4 * k} ${y - 2 * k} ${x + 2 * k} ${y - 1.4 * k} ${x + 9 * k} ${y}C${x + 2 * k} ${y + 1.4 * k} ${x + 1.4 * k} ${y + 2 * k} ${x} ${y + 9 * k}C${x - 1.4 * k} ${y + 2 * k} ${x - 2 * k} ${y + 1.4 * k} ${x - 9 * k} ${y}C${x - 2 * k} ${y - 1.4 * k} ${x - 1.4 * k} ${y - 2 * k} ${x} ${y - 9 * k}z" fill="#ffe6a6" stroke="#2a1838" stroke-width="${(1.3 * k).toFixed(2)}" stroke-linejoin="round"/>`;
    const dots = Array.from({ length: 18 }, () => `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 200).toFixed(0)}" r="${(0.9 + r() * 1.3).toFixed(1)}" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`).join('');
    const W = 34, H = 17, N = 6, B = 312, P = (x, y) => [200 + (x - y) * W / 2, B - (x + y) * H / 2], pt = q => q.map(v => v.toFixed(1)).join(' '), poly = l => 'M' + l.map(pt).join('L') + 'z';
    let light = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) light += poly([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)]);
    const men = [[2, 1, 6], [3, 2, 5], [4, 4, 14], [3, 4, 9], [1, 3, 1], [4, 1, 13]].map(([x, y, p]) => [x + y, p, P(x + 0.5, y + 0.5)]).sort((a, c) => c[0] - a[0])
      .map(([, p, [x, y]]) => { const at = `x="${(x - 18).toFixed(1)}" y="${(y - 31).toFixed(1)}" width="36" height="36"`; return `<ellipse cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" rx="9" ry="4.500" fill="url(#hatch)"/><use href="#pc${p & 7}" class="${p & 8 ? 'blk' : 'wht'}" ${at}/><use href="#sil${p & 7}" ${at} fill="none" stroke="#24142f" stroke-width="2.6" stroke-opacity=".75" stroke-linejoin="round"/>`; }).join('');
    const T = 9, side = (a, c, f) => { const d = poly([a, c, [c[0], c[1] + T], [a[0], a[1] + T]]); return `<path d="${d}" fill="${f}"/><path d="${d}" fill="url(#hatch2)"/>`; };
    const fig = (id, k) => `<div class="ah-man ${k}" data-bot="${id}"><i class="ah-glow"></i><div class="fig" data-who="${id}" data-m="idle">${Pok.svg('idle', id)}</div><p><b>${BOTS[id].name}</b><span>${k === 'l' ? 'White' : 'Black'}</span></p></div>`;
    return `<div class="ahero drawn"><svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">` +
      // The washes: the deep evening behind, a lighter cloud of violet round the VS, the warm pools of the two lamps and the dark floor.
      `<g filter="url(#wash)">${blot(200, 150, 190, 150, '#7d62d8', 0.55, 0.16)}${blot(200, 120, 96, 78, '#c7b2ff', 0.55)}${blot(96, 120, 92, 150, '#ffd59a', 0.2)}${blot(304, 120, 92, 150, '#ffd59a', 0.2)}${blot(200, 352, 170, 46, '#1a0d3c', 0.55, 0.12)}</g>` +
      `<g filter="url(#ink)"><g fill="#fff3d6">${dots}</g>${spark(150, 96, 1)}${spark(258, 152, 0.7)}${spark(264, 70, 0.55)}${spark(120, 170, 0.45)}` +
      `<path d="M96 -20L40 400h92zM304 -20l56 420h-92z" fill="#fff2cf" opacity=".1"/>` +
      `${side(P(0, N), P(0, 0), '#3b2490')}${side(P(0, 0), P(N, 0), '#2a1870')}<path d="${poly([P(0, 0), P(N, 0), P(N, N), P(0, N)])}" fill="#7a5fe0"/><path d="${light}" fill="#f6f0e2"/>` +
      `<path d="${poly([P(0, 0), P(N, 0), P(N, N), P(0, N)])}" fill="none" stroke="#24142f" stroke-width="2" stroke-opacity=".7" stroke-linejoin="round"/>${men}</g>` +
      // The VS: a coin of gold paint with a pen ring round it, twice, the way a quick hand goes round more than once.
      `<g class="ah-vs" filter="url(#ink)">${blot(200, 118, 33, 33, '#ffc94d', 0.95, 0.06)}<circle cx="200" cy="118" r="34" fill="none" stroke="#2a1838" stroke-width="2.6"/><circle cx="201" cy="117" r="36.5" fill="none" stroke="#2a1838" stroke-width="1.2" stroke-opacity=".6"/>` +
      `<text x="200" y="130" text-anchor="middle" font-family="Gabarito, Outfit, sans-serif" font-weight="800" font-size="33" fill="#2a1838" transform="rotate(-6 200 118)">VS</text></g></svg>` +
      `${fig(w, 'l')}${fig(b, 'r')}<p class="ah-title">Bots: Play</p></div>`;
  }  function cover() {
    const n = $('.acover', el);
    n.innerHTML = art(choice.w, choice.b);
    for (const f of $$('.fig', n)) Pok.mood(f, 'idle');
  }

  /* ---------- talking ---------- */
  function bubble(c, text, m) {
    const n = row(c), b = $('.bubble', n), ms = 3000 + text.length * 45;
    b.textContent = text; b.hidden = false;
    b.classList.remove('pop', 'bye'); void b.offsetWidth; b.classList.add('pop');
    Pok.talk(face(c), 700 + text.length * 34); Sound.play('pop');
    if (m) mood(c, m);
    speakUntil = performance.now() + Math.min(ms, 2600);
    clearTimeout(timers[c]);
    timers[c] = setTimeout(() => { b.hidden = true; if (live()) mood(c, !paused && game.pos.turn === c ? 'think' : 'idle'); }, ms);
  }
  // `kind` is one of the kinds in talk.js. One of them talks at a time, unless `push`.
  function speak(c, kind, m, push) {
    if (!choice.talk || !talks[c] || (!push && performance.now() < speakUntil)) return false;
    const line = talks[c].say(kind);
    if (line) bubble(c, line, m);
    return !!line;
  }
  function hush() { for (const c of [0, 8]) { clearTimeout(timers[c]); const b = row(c) && $('.bubble', row(c)); if (b) b.hidden = true; } speakUntil = 0; }
  function react(c, m, ms) {
    mood(c, m);
    clearTimeout(timers['m' + c]);
    timers['m' + c] = setTimeout(() => { if (live() && performance.now() > speakUntil) mood(c, !paused && game.pos.turn === c ? 'think' : 'idle'); }, ms);
  }

  /* ---------- time ---------- */
  // What the engine may use for one move, in milliseconds. In Automatic they look a little longer than they do against you; a low clock hurries them.
  function think(c) {
    const left = clocks[c >> 3];
    let ms = (seats[c] === 'shin' ? 420 : 300) * (choice.speed === 'auto' ? 1.6 : 1);
    if (tc[2]) { if (left < 8000) ms = 70; else if (left < 20000) ms = Math.min(ms, 150); else if (left < 60000) ms = Math.min(ms, 260); }
    return ms;
  }
  // How long the whole move takes, from the moment it is his turn until the piece moves.
  function wait(c, how) {
    const left = clocks[c >> 3] - (game.moves.length >= 2 ? performance.now() - tickAt : 0), n = game.moves.length >> 1;
    if (choice.speed !== 'auto') { const ms = +choice.speed * 1000 * (0.85 + Math.random() * 0.3); return tc[2] ? Math.min(ms, left / 12) : ms; }
    const k = { book: 0.3, memory: 0.3, forced: 0.25, plan: 0.45, mate: 0.6, rushed: 0.4, smother: 0.8, gift: 1.7, sharp: 1.15, attack: 1.15 }[how] || 1;
    let ms = tc[2] ? (left / Math.max(12, 38 - n) + tc[3] * 700) * 0.6 : 2400;
    ms *= k * (0.55 + Math.random() * 0.9) * (game.pos.inCheck() ? 1.25 : 1);
    return Math.max(350, Math.min(ms, tc[2] ? Math.min(15000, left * 0.12) : 6500));
  }
  const time = ms => {
    const s = Math.max(0, ms) / 1000;
    if (s < 20) return '0:' + String(Math.floor(s)).padStart(2, '0') + '.' + Math.floor(s * 10 % 10);
    const r = Math.ceil(s);
    return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0');
  };
  function paintClocks() {
    for (const c of [0, 8]) {
      const n = $('.clock', row(c)), runs = live() && !paused && game.pos.turn === c && game.moves.length >= 2;
      const ms = clocks[c >> 3] - (runs && shown ? performance.now() - tickAt : 0);
      n.hidden = !tc[2] || phase === 'setup';
      n.textContent = time(ms);
      n.classList.toggle('run', runs);
      n.classList.toggle('low', ms < 10000);
    }
  }
  function tick() {
    if (!live() || !shown || paused || !tc[2] || game.moves.length < 2) return;
    const c = game.pos.turn, left = clocks[c >> 3] - (performance.now() - tickAt);
    if (left <= 0) {
      clocks[c >> 3] = 0;
      finish(game.pos.canWinOnTime(c ^ 8) ? { over: true, winner: c ^ 8, reason: 'time', text: 'on time' } : { over: true, winner: null, reason: 'time', text: 'on time, with too little material left to win' });
      return;
    }
    paintClocks();
  }

  /* ---------- the match ---------- */
  function begin(swap) {
    token++; gameId++; paused = false;
    seats = swap ? { 0: seats[8], 8: seats[0] } : { 0: choice.w, 8: choice.b };
    tc = CLOCKS.find(x => x[0] === choice.clock) || CLOCKS[0];
    clocks = [tc[2] * 1000, tc[2] * 1000]; tickAt = performance.now();
    game = new CC.Game(); view = null; result = null; phase = 'game'; london = false; heat = [];
    talks = { 0: new PokTalk(null, null, BOTS[seats[0]].lines), 8: new PokTalk(null, null, BOTS[seats[8]].lines) };
    plans = {}; scratched = {};
    if (Prefs.marks !== 'off') Stock.load();
    hideResult(); hush(); board.rate(null); board.setArrows([]); board.flip(false);
    render(false);
    const c0 = $('.acover', el);
    if (!c0.hidden) { if (Motion.on) { Motion.run(c0, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.06)' }], { duration: 420, easing: Motion.GLIDE }); setTimeout(() => { c0.hidden = true; }, 400); } else c0.hidden = true; }
    for (const c of [0, 8]) mood(c, 'idle');
    Sound.play('start');
    announce(`${name(0)} has White, ${name(8)} has Black. The match begins.`);
    const id = gameId, same = () => id === gameId && live();
    setTimeout(() => { if (same()) { speak(0, 'start', 'cheer', true); Pok.pulse(face(0), BOTS[seats[0]].hi); } }, 450);
    setTimeout(() => { if (same()) { speak(8, 'start', 'cheer', true); Pok.pulse(face(8), BOTS[seats[8]].hi); } }, 1600);
    setTimeout(() => { if (same()) turn(); }, choice.talk ? 2700 : 800);
  }

  async function turn() {
    if (!live() || paused || !shown) return;
    const mine = ++token, c = game.pos.turn, who = seats[c], t0 = performance.now(), last = game.moves[game.moves.length - 1];
    side();
    // What just happened shows on his face first.
    const lost = last ? VALUE[last.captured & 7] : 0;
    if (lost >= 3 && who !== 'pokpong' && Math.random() < 0.6 && speak(c, 'lostPiece', who === 'shin' ? 'shy' : 'smirk')) { /* he meant that */ }
    else if (lost >= 5) react(c, 'wow', 1400); else if (lost) react(c, 'pout', 1200); else if (performance.now() > speakUntil) mood(c, 'think');
    if (last && (lost || last.check)) Pok.pulse(face(c), 'flinch', 420);
    // If the other one answered the way he expected, he goes on with his plan.
    const p = plans[c], goal = p && last && last.uci === p[0] ? { plan: p[1], rest: p.slice(2) } : {};
    plans[c] = null;
    const r = await Brain.ask('bot', Object.assign({ start: game.start, moves: game.moves.map(m => m.uci), who, ms: think(c) }, goal));
    if (mine !== token) return;
    plans[c] = r.line && r.line.length >= 2 ? r.line : null;
    if (r.how === 'rushed') { react(c, 'wow', 1100); Pok.pulse(face(c), 'scan'); }
    await sleep(Math.max(0, wait(c, r.how) - (performance.now() - t0)));
    if (mine !== token) return;
    // Now and then Shin scratches his head before a brilliant move, once a game at most, and plays it when he has finished.
    if (who === 'shin' && r.how === 'gift' && !scratched[c] && Motion.on && Math.random() < 0.45) {
      scratched[c] = true; mood(c, 'think'); Pok.pulse(face(c), 'scratch');
      await sleep(Pok.DO.scratch[0] + 60);
      if (mine !== token) return;
    }
    if (performance.now() > speakUntil - 1500) {
      const said = (r.offer && talks[c].rnd() < 0.8 && speak(c, 'sac', 'smirk')) || (talks[c].rnd() < 0.09 && speak(c, 'beforeMove', 'smirk'));
      if (said) { await sleep(Math.min(700, wait(c, 'plan'))); if (mine !== token) return; }
    }
    moved(game.playUci(r.uci));
  }

  function moved(rec) {
    const c = rec.colour, n = game.moves.length;
    if (tc[2]) {
      const now = performance.now(), i = c >> 3;
      if (n > 2) clocks[i] -= now - tickAt;
      if (n > 1) clocks[i] += tc[3] * 1000;
      clocks[i] = Math.max(clocks[i], 100);
      tickAt = now;
    }
    const st = game.status();
    announce(`${name(c)} played ${rec.san}`);
    if (st.over) { if (view === null) board.hear(rec, st); finish(st); return; }
    cool();
    if (view === null) { render(); board.hear(rec, st); Pok.look(face(c ^ 8), ...board.spot(rec.to), 900); } else side();
    if (rec.captured) react(c, 'smirk', 2400); else if (rec.promo) react(c, 'proud', 2000); else if (performance.now() > speakUntil) mood(c, 'idle');
    chat(rec);
    spark();
    turn();
  }

  // Whatever there is to say about the move that was just played, by either of them.
  function chat(rec) {
    if (!choice.talk) return;
    const c = rec.colour, id = gameId, n = game.moves.length, fast = tc[2] && Math.min(...clocks) < 30000;
    // A good move gets noticed, by the one who played it or by the one who has to answer it.
    if (!fast && choice.speed !== '0.5') Brain.ask('judge', { start: game.start, moves: game.moves.map(m => m.uci), ms: 280 }).then(j => {
      if (id !== gameId || !live() || !j.great) return;
      if (Math.random() < 0.55) speak(c, 'botGood', 'smirk'); else speak(c ^ 8, 'playerGood', seats[c ^ 8] === 'hobbes' ? 'wow' : 'cheer');
    });
    // Hobbes and his favourite opening.
    if (!london && n <= 12) {
      const white = game.moves.filter(m => !m.colour).map(m => m.san);
      if (white.includes('d4') && white.some(s => s.startsWith('Bf4'))) { london = true; for (const k of [0, 8]) if (seats[k] === 'hobbes' && speak(k, 'london', 'cheer')) break; }
    }
    // Eight moves without a capture or a check, and the board has gone quiet. Otherwise, now and then, any line at all.
    const k = Math.random() < 0.5 ? 0 : 8, still = n >= 14 && game.moves.slice(-8).every(m => !m.captured && !m.check);
    if (still && Math.random() < 0.25) speak(k, 'quiet', 'joy'); else if (Math.random() < 0.05) speak(k, 'anytime', 'joy');
  }

  /* ---------- Classify on Board, live ----------
     Every move they make gets its mark on the board as soon as Stockfish has looked at it, unless marks are turned off altogether in Settings. */
  function spark() {
    if (Prefs.marks === 'off') return;
    const i = game.moves.length - 1, rec = game.moves[i], id = gameId, g = { start: game.start, moves: game.moves.slice(), keys: game.keys.slice() }, same = () => id === gameId && game.moves[i] === rec;
    Classify.last(g, same).then(r => {
      if (!r || !same() || !r.kind) return;
      heat[i] = r;
      if (view === null && game.moves.length - 1 <= i + 1 && game.pos.b[rec.to] && (game.pos.b[rec.to] & 8) === rec.colour) { board.rate(rec.to, r.kind, true); board.tag.ply = i; }
      moveList(view === null ? game.moves.length : view);
    }, () => {});
  }
  function cool() {
    const t = board.tag;
    if (t && (t.ply === undefined || game.moves.length - t.ply > 2 || game.moves.slice(t.ply + 1).some(m => m.from === t.s || m.to === t.s))) board.rate(null);
  }

  function finish(st) {
    token++;
    phase = 'over'; view = null; paused = false; board.rate(null);
    const w = st.winner === undefined ? null : st.winner;
    result = { title: w === null ? 'It’s a draw' : `${name(w)} won`, by: st.text || 'by ' + st.reason, code: w === null ? '1/2-1/2' : w ? '0-1' : '1-0', winner: w, end: { winner: w, reason: st.reason }, fresh: true };
    // Who has won how often against whom, on this device.
    const same = seats[0] === seats[8], key = [seats[0], seats[8]].sort().join('|'), all = Store.get('arena-tally', {}), t = all[key] = all[key] || {};
    const got = w === null ? 'draw' : same ? (w ? 'black' : 'white') : seats[w];
    t[got] = (t[got] || 0) + 1; Store.set('arena-tally', all);
    hush();
    for (const c of [0, 8]) mood(c, w === null ? 'shy' : w === c ? 'joy' : 'sad');
    render();
    Sound.play(w === null ? 'draw' : 'win', board.lag);
    if (st.reason === 'checkmate') { speak(w, 'botMates', 'joy', true); const id = gameId; setTimeout(() => { if (id === gameId) speak(w ^ 8, 'botMated', 'sad', true); }, 1700); }
    announce(`${result.title} ${result.by}`);
    const id = gameId;
    setTimeout(() => { if (id !== gameId || phase !== 'over') return; result.fresh = false; showResult(); }, Ends.time());
  }
  function showResult() {
    const r = $('.result', el), w = result.winner, k = w === null ? 0 : w, same = seats[0] === seats[8], t = Store.get('arena-tally', {})[[seats[0], seats[8]].sort().join('|')] || {};
    const rows = same ? [['White', t.white || 0, w === 0], ['Draws', t.draw || 0, w === null], ['Black', t.black || 0, w === 8]]
      : [[name(0), t[seats[0]] || 0, w === 0], ['Draws', t.draw || 0, w === null], [name(8), t[seats[8]] || 0, w === 8]];
    r.innerHTML = `<div class="rcard" role="dialog" aria-label="Match over"><button type="button" class="x" data-a="review" aria-label="Close">${Art.icon('close')}</button>
      <div class="rtop"><div class="rface" data-bot="${seats[k]}" data-who="${seats[k]}" data-m="${w === null ? 'shy' : 'joy'}">${Pok.svg(w === null ? 'shy' : 'joy', seats[k])}</div>${Rate.badge(w === null ? 'draw' : 'win')}</div><h2>${result.title}</h2><p>${result.by}</p>
      <dl>${rows.map(([n, v, hot]) => `<div><dt>${n}</dt><dd${hot ? ' class="new"' : ''}>${v}</dd></div>`).join('')}</dl>
      <button type="button" class="btn big" data-a="rematch">Rematch, colors swapped</button><div class="two"><button type="button" class="btn light" data-a="analyze">${Art.icon('lens')}Analyze</button><button type="button" class="btn light" data-a="new">New match</button></div></div>`;
    r.hidden = false;
    Sound.play('pop');
  }
  function hideResult() {
    const r = $('.result', el);
    if (r.hidden) return;
    r.hidden = true;
  }

  function pause() {
    if (!live()) return;
    if (!paused) {
      if (tc[2] && game.moves.length >= 2) clocks[game.pos.turn >> 3] -= performance.now() - tickAt;
      tickAt = performance.now(); paused = true; token++;
      for (const c of [0, 8]) mood(c, 'idle');
      announce('The match is paused.');
    } else { paused = false; tickAt = performance.now(); announce('The match goes on.'); turn(); }
    side();
  }

  function toSetup() {
    token++; gameId++;
    phase = 'setup'; paused = false; game = new CC.Game(); view = null; result = null; heat = [];
    seats = { 0: choice.w, 8: choice.b };
    hideResult(); hush(); Ends.clear(board); board.rate(null); board.setArrows([]); board.flip(false);
    render(false);
    $('.acover', el).hidden = false; cover();
  }

  /* ---------- drawing ---------- */
  function look(ply) {
    view = ply === null || ply >= game.moves.length ? null : Math.max(0, ply);
    board.select(null);
    render();
  }
  function render(animate) {
    const n = view === null ? game.moves.length : view, rec = n ? game.moves[n - 1] : null, pieces = game.boards[n];
    const check = rec && rec.check ? kingInCheck(pieces, rec.colour ^ 8) : null, stage = phase === 'over' && view === null;
    if (!stage) Ends.clear(board);
    board.set(pieces, { last: rec ? [rec.from, rec.to] : null, check }, animate);
    if (stage) Ends.play(board, result.end, !result.fresh);
    side();
  }
  // Puts the right bot into each seat: his face, his name, his rating and his colour.
  function sit() {
    const top = board.flipped ? 0 : 8;
    for (const [n, c] of [[$('.who.top', el), top], [$('.who.low', el), top ^ 8]]) {
      const id = seats[c];
      if (n.dataset.c === String(c) && n.dataset.bot === id) continue;
      n.dataset.c = c; n.dataset.bot = id;
      const f = $('.face', n); f.dataset.who = id; f.dataset.m = 'idle'; f.innerHTML = Pok.svg('idle', id);
      $('.id b', n).textContent = BOTS[id].name; $('.id .elo', n).outerHTML = Art.elo(BOTS[id].elo); $('.id .tone', n).textContent = c ? 'Black' : 'White';
      $('.bubble', n).hidden = true; const t = $('.taken', n); t.tray = null; t.innerHTML = '';
    }
  }
  // Pieces of the other colour that this side has taken, and the points lead.
  function tray(node, colour, b) {
    const count = c => { const n = [0, 0, 0, 0, 0, 0, 0]; for (const s of CC.SQUARES) if (b[s] && (b[s] & 8) === c) n[b[s] & 7]++; return n; };
    const full = [0, 8, 2, 2, 2, 1, 1], them = count(colour ^ 8), us = count(colour);
    let out = '', lead = 0;
    for (let t = 1; t <= 5; t++) { lead += (us[t] - them[t]) * VALUE[t]; const gone = Math.max(0, full[t] - them[t]); if (gone) out += `<span class="cg">${Art.piece(t | (colour ^ 8)).repeat(gone)}</span>`; }
    const key = out + lead;
    if (node.tray === key) return;
    node.tray = key;
    node.innerHTML = out + (lead > 0 ? `<b class="lead-by">+${lead}</b>` : '');
  }
  function side() {
    const n = view === null ? game.moves.length : view;
    sit();
    for (const c of [0, 8]) tray($('.taken', row(c)), c, game.boards[n]);
    paintClocks();
    const setup = $('.setup', el), box = $('.gamebox', el);
    setup.hidden = phase !== 'setup'; box.hidden = phase === 'setup';
    if (phase === 'setup') return;
    bookSign($('.opname', el), game);
    moveList(n);
    const over = phase === 'over';
    $('.status', el).textContent = view !== null ? 'Looking back. Press the last arrow to return.' : over ? `${result.title} ${result.by}` : paused ? 'Paused. Press Resume to go on.' : `${name(game.pos.turn)} is thinking…`;
    for (const [k, off] of Object.entries({ first: !n, prev: !n, next: view === null, last: view === null, pause: over })) $(`[data-a=${k}]`, el).disabled = off;
    const p = $('[data-a=pause]', el);
    p.innerHTML = paused ? `${Art.icon('play')}Resume` : `${Art.icon('pause')}Pause`;
    $('.ingame', el).hidden = over; $('.after', el).hidden = !over;
  }
  function moveList(n) {
    const list = $('.moves', el), rows = $('.rows', list), pill = $('.mpill', list), count = game.moves.length;
    const key = [gameId, count, count && game.moves[count - 1].uci, result && result.code, heat.filter(r => r && r.kind).length].join();
    if (rows.dataset.key !== key) {
      rows.dataset.key = key;
      rows.innerHTML = moveRows(game, n, heat) + (result ? `<div class="res">${Rate.badge(Ends.mark(result.end))}<b>${result.code.replace('1/2-1/2', '½–½').replace('-', '–')}</b> ${result.title} ${result.by}</div>` : '');
    } else for (const b of $$('.mv[data-ply]', rows)) {
      const on = +b.dataset.ply === n;
      b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    }
    const on = $('.mv.on', rows), glide = Motion.on ? 'smooth' : 'auto';
    if (on && on.offsetWidth) {
      pill.classList.toggle('go', pill.classList.contains('on'));
      pill.style.cssText = `width:${on.offsetWidth}px;height:${on.offsetHeight}px;transform:translate(${on.parentNode.offsetLeft + on.offsetLeft}px,${on.parentNode.offsetTop + on.offsetTop}px)`;
    }
    pill.classList.toggle('on', !!(on && on.offsetWidth));
    if (view === null) list.scrollTo({ top: list.scrollHeight, behavior: glide });
    else list.scrollTo({ top: on ? on.parentNode.offsetTop - list.clientHeight / 2 : 0, behavior: glide });
  }

  const act = {
    first: () => look(0), prev: () => look((view === null ? game.moves.length : view) - 1),
    next: () => look((view === null ? game.moves.length : view) + 1), last: () => look(null),
    flip: () => { board.flip(); side(); Sound.play('castle'); },
    start: () => begin(false), rematch: () => begin(true), pause, stop: () => { toSetup(); announce('The match was stopped.'); Sound.play('page'); }, new: toSetup, review: hideResult,
    analyze: () => { hideResult(); Analysis.load({ start: game.start, moves: game.moves.map(m => m.uci), flip: board.flipped }); App.go('analysis'); },
    pgn: e => copyText(game.pgn({ Event: 'MoreChess bot match', Site: 'MoreChess', White: name(0), Black: name(8), WhiteElo: BOTS[seats[0]].elo, BlackElo: BOTS[seats[8]].elo, Result: result ? result.code : '*' }, result ? result.code : '*'), e)
  };

  function build(host) {
    const nav = ['first', 'prev', 'next', 'last'].map((k, i) => `<button type="button" class="ib" data-a="${k}" aria-label="${['First move', 'Previous move', 'Next move', 'Latest move'][i]}" data-tip="${['First move', 'Previous move', 'Next move', 'Latest move'][i]}">${Art.icon({ prev: 'stepb', next: 'stepf' }[k] || k)}</button>`).join('');
    const seat = k => `<div class="who bot ${k}"><div class="face" data-m="idle"></div><div class="id"><p><b></b> <span class="elo"></span> <span class="tone"></span></p><div class="taken"></div></div><div class="say" aria-live="polite"><div class="bubble" hidden></div></div><div class="clock" hidden></div></div>`;
    const cards = k => `<div class="duel">${Object.entries(BOTS).map(([id, b]) => `<label data-bot="${id}"><input type="radio" name="${k}" value="${id}"${choice[k] === id ? ' checked' : ''} aria-label="${b.name} plays ${k === 'w' ? 'White' : 'Black'}"><span class="card"><i class="fig" data-who="${id}" data-m="idle">${Pok.svg('idle', id)}</i><b>${b.name}</b>${Art.elo(b.elo)}</span></label>`).join('')}</div>`;
    host.innerHTML = `<div class="stage play arena"><h1 class="sr">Bots: Play</h1>
      <div class="bcol"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button>
        ${seat('top')}<div class="bhost"><div class="acover"></div><div class="result" hidden></div></div>${seat('low')}
      </div>
      <aside class="panel">
        <div class="setup"><div class="ahead"><h2>Bots: Play</h2><p>Pick two bots, sit back and watch them play.</p></div>
          <fieldset><legend><i class="dot w"></i>White</legend>${cards('w')}</fieldset>
          <fieldset><legend><i class="dot b"></i>Black</legend>${cards('b')}</fieldset>
          <fieldset><legend>Clock</legend><div class="seg clocks">${CLOCKS.map(c => `<label><input type="radio" name="aclock" value="${c[0]}"${choice.clock === c[0] ? ' checked' : ''}><span>${c[1]}</span></label>`).join('')}</div></fieldset>
          <fieldset><legend>Seconds per move</legend><div class="seg speeds">${SPEEDS.map(([k, n]) => `<label><input type="radio" name="speed" value="${k}"${choice.speed === k ? ' checked' : ''} aria-label="${k === 'auto' ? 'Automatic' : k + ' seconds'}"><span>${n}</span></label>`).join('')}</div>
            <p class="small speedtip"></p></fieldset>
          <label class="row"><span><b>Voice lines</b><small>They chat while they play</small></span><input type="checkbox" role="switch" id="arena-talk"${choice.talk ? ' checked' : ''}></label>
          <button type="button" class="btn big go" data-a="start">Start the match</button></div>
        <div class="gamebox" hidden><p class="opname"></p><div class="moves" tabindex="0" aria-label="Moves"><i class="mpill"></i><div class="rows"></div></div><p class="status" role="status"></p><div class="navrow">${nav}<button type="button" class="ib" data-a="flip" aria-label="Flip board" data-tip="Flip board">${Art.icon('flip')}</button></div>
          <div class="ingame"><div class="two"><button type="button" class="btn light" data-a="pause"></button><button type="button" class="btn light" data-a="stop">${Art.icon('close')}Stop</button></div></div>
          <div class="after" hidden><div class="two"><button type="button" class="btn" data-a="rematch">${Art.icon('retry')}Rematch</button><button type="button" class="btn light" data-a="new">${Art.icon('plus')}New match</button><button type="button" class="btn light" data-a="analyze">${Art.icon('lens')}Analyze</button><button type="button" class="btn light" data-a="pgn">${Art.icon('copy')}Copy PGN</button></div></div></div>
      </aside></div>`;
    el = $('.stage', host);
    board = new Board($('.bhost', el), ctl, { label: 'The board the bots are playing on' });
    Motion.segs(el);
    const tip = () => { $('.speedtip', el).textContent = choice.speed === 'auto' ? 'Automatic: they think a little longer, and use their clock the way people do.' : `About ${choice.speed === '0.5' ? 'half a second' : choice.speed === '1' ? 'one second' : choice.speed + ' seconds'} for every move.`; };
    tip();
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'), m = e.target.closest('[data-ply]');
      if (b && !b.disabled) act[b.dataset.a](b);
      else if (m) look(+m.dataset.ply);
    });
    el.addEventListener('change', e => {
      const t = e.target;
      if (t.id === 'arena-talk') { choice.talk = t.checked; Store.set('arena', choice); Sound.play(t.checked ? 'on' : 'off'); if (!t.checked) hush(); return; }
      const k = { w: 'w', b: 'b', aclock: 'clock', speed: 'speed' }[t.name];
      if (!k) return;
      choice[k] = t.value; Store.set('arena', choice);
      if (k === 'w' || k === 'b') { Sound.play('tab'); Pok.pulse($('.fig', t.parentNode), BOTS[t.value].wave); if (phase === 'setup') { seats = { 0: choice.w, 8: choice.b }; side(); cover(); } }
      if (k === 'speed') tip();
    });
    addEventListener('keydown', e => {
      if (!shown || phase === 'setup') return;
      const k = Board.navKey(e, board);
      if (k) { e.preventDefault(); act[k](); }
    });
    addEventListener('prefs', e => { if ((e.detail === 'marks' || e.detail === 'all') && Prefs.marks === 'off') board.rate(null); });
    setInterval(tick, 100);
    toSetup();
  }

  return {
    build,
    art,
    show() {
      shown = true;
      tickAt = performance.now();
      if (phase === 'setup') cover();
      if (away) { away = false; if (paused) pause(); } else if (live() && !paused) turn();
      side();
    },
    // Leaving the page pauses the match: the clocks stop and both of them wait.
    hide() { if (live() && !paused) { pause(); away = true; } shown = false; },
    back() { if (phase === 'over') { $('.result', el).hidden ? toSetup() : hideResult(); Sound.play('page'); return true; } return false; },
    // For the automated checks in tests/.
    peek: () => ({ phase, paused, view, seats: { ...seats }, choice: { ...choice }, moves: game.moves.map(m => m.san), result, clocks: clocks.slice(), used: Object.fromEntries([0, 8].map(c => [c, talks[c] ? [...talks[c].used] : []])), board, game })
  };
})();
