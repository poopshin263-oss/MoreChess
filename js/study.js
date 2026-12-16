/* The Analysis page: a board for both hands, Stockfish beside it, and every opening and gambit of the site one press away.
   The moves are kept as a tree. Going back and playing something else starts a side line; nothing that was there is lost.
     a node: { id, up, uci, san, rec, kids, grade }      the first kid is the main line, the others are written in brackets */
const Analysis = (() => {
  let host, el, board, shown = false, built = false;
  let start = CC.START, root, at, nodes, ids = 0, game;      // `at` is the move on the board, `game` everything up to it
  let tab = 'moves', only = 'all', find = '', engine = Store.get('engine', true), job = null, turnNo = 0, ask = null, over = false, sweeping = 0;

  /* ---------- the tree ---------- */
  const fresh = (up, rec) => { const n = { id: ids++, up, uci: rec ? rec.uci : '', san: rec ? rec.san : '', rec, kids: [], grade: null }; nodes.set(n.id, n); return n; };
  const path = n => { const p = []; for (; n.up; n = n.up) p.unshift(n); return p; };
  const gameAt = n => { const g = new CC.Game(start); for (const k of path(n)) g.playUci(k.uci); return g; };
  const tip = n => { while (n.kids.length) n = n.kids[0]; return n; };
  // The little pictures of the two arrow switches, each on a tile: a suggestion arrow like the ones on the board, and a warning sign for threats.
  const TIP = '<i class="atico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 14 10" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M10.5 6.5h7v7z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></i>';
const THREAT = '<i class="atico threat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.27 4.7 3.4 16.6a2 2 0 0 0 1.73 3h13.74a2 2 0 0 0 1.73-3L13.73 4.7a2 2 0 0 0-3.46 0z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 9.6v3.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="16.4" r="1.35" fill="currentColor"/></svg></i>';
  const main = n => { for (; n.up; n = n.up) if (n.up.kids[0] !== n) return false; return true; };
  function clean(fen) { start = fen || CC.START; nodes = new Map(); ids = 0; root = at = fresh(null, null); game = new CC.Game(start); over = false; sweeping = 0; }
  // A move by its name, however it was written: e2e4, e4, e2-e4, or Ncb4 where Nb4 would have been enough.
  function find1(c, x) {
    const u = c.fromUci(x.replace(/[-x]/, '').toLowerCase()), s = u === null ? c.fromSan(x) : u;
    if (s !== null) return s;
    const t = /^([NBRQK]?)([a-h]?)([1-8]?)[-x]?([a-h])([1-8])(?:=?([NBRQ]))?[+#]?$/.exec(x);
    if (!t) return null;
    const hit = c.legal().filter(m => { const f = CC.name(CC.from(m)); return (c.b[CC.from(m)] & 7) === (t[1] ? ' PNBRQK'.indexOf(t[1]) : 1) && CC.name(CC.to(m)) === t[4] + t[5] && (!t[2] || f[0] === t[2]) && (!t[3] || f[1] === t[3]) && CC.promo(m) === (t[6] ? ' PNBRQK'.indexOf(t[6]) : 0); });
    return hit.length === 1 ? hit[0] : null;
  }
  // Plays a line of moves from a node and gives back the last one. Moves that are there already are walked, not doubled.
  function grow(from, moves) {
    const g = gameAt(from);
    for (const x of moves) {
      const m = find1(g.pos, x);
      if (m === null) return null;
      const rec = g.play(m);
      from = from.kids.find(k => k.uci === rec.uci) || (() => { const n = fresh(from, rec); from.kids.push(n); return n; })();
    }
    return from;
  }
  function keep() {
    const pack = n => n.kids.map(k => [k.uci, pack(k)]), p = path(at).map(n => n.up.kids.indexOf(n));
    if (nodes.size < 1500) Store.set('study', { start, tree: pack(root), p });
  }
  function recall() {
    const s = Store.get('study', null);
    clean();
    if (!s) return;
    try {
      clean(s.start);
      const unpack = (n, list, g) => { for (const [u, more] of list) { const rec = g.playUci(u); if (!rec) throw 0; const k = fresh(n, rec); n.kids.push(k); unpack(k, more, g); g.undo(); } };
      unpack(root, s.tree, new CC.Game(start));
      for (const i of s.p) at = at.kids[i] || at;
      game = gameAt(at);
    } catch (e) { clean(); }
  }

  /* ---------- the board ---------- */
  const ctl = {
    press: s => !!setup && stamp(s), off: s => { if (!setup) return false; setup.b[s] = 0; Sound.play('cancel'); settle(); return true; }, cancel: () => false, get quiet() { return !!setup; },
    pick: s => setup ? !!setup.b[s] : !!game.pos.b[s] && (game.pos.b[s] & 8) === game.pos.turn,
    targets: s => { if (setup) return CC.SQUARES.filter(t => t !== s).map(to => ({ to, cap: false })); const seen = new Set(); return game.pos.legal().filter(m => CC.from(m) === s && !seen.has(CC.to(m)) && seen.add(CC.to(m))).map(m => ({ to: CC.to(m), cap: !!(CC.flags(m) & CC.CAP) })); },
    wantsPromo: (f, t) => !setup && !Prefs.autoQueen && game.pos.legal().some(m => CC.from(m) === f && CC.to(m) === t && CC.promo(m)),
    drop(f, t, promo) {
      if (setup) { setup.b[t] = setup.b[f]; setup.b[f] = 0; Sound.play('move', 0, false, { piece: setup.b[t] }); settle(); return true; }
      const b = game.pos.b, legal = game.pos.legal().filter(m => CC.from(m) === f);
      if ((b[f] & 7) === 6 && b[t] === (4 | game.pos.turn) && (f >> 4) === (t >> 4)) { const c = t > f ? f + 2 : f - 2; if (legal.some(m => CC.to(m) === c)) t = c; }
      const m = legal.find(x => CC.to(x) === t && CC.promo(x) === (CC.promo(x) ? promo || 5 : 0));
      if (m === undefined) { if (game.pos.inCheck()) board.alarm(game.pos.kings[game.pos.turn >> 3], 0); return false; }
      at = grow(at, [CC.uci(m)]);
      arrive(true); judge(at);
      return true;
    }
  };
  /* ---------- setting up a position ---------- */
  /* While `setup` is there the board is a box of pieces: `b` are its squares, `turn` the side that moves first, `castle` who may still castle, and `tool`
     what a press on a square puts down: a piece, 0 to take one away, or null to move pieces around. The game behind it waits untouched until "Analyze". */
  let setup = null;
  const HOME_OF = { K: [0x04, 6, 0x07, 4], Q: [0x04, 6, 0x00, 4], k: [0x74, 14, 0x77, 12], q: [0x74, 14, 0x70, 12] };
  const mayCastle = k => { const [ks, kp, rs, rp] = HOME_OF[k]; return setup.b[ks] === kp && setup.b[rs] === rp; };
  function setupFen() {
    const rows = [];
    for (let r = 7; r >= 0; r--) { let s = '', gap = 0; for (let f = 0; f < 8; f++) { const p = setup.b[r * 16 + f]; if (!p) { gap++; continue; } if (gap) { s += gap; gap = 0; } const c = ' PNBRQK'[p & 7]; s += p & 8 ? c.toLowerCase() : c; } rows.push(s + (gap || '')); }
    return `${rows.join('/')} ${setup.turn ? 'b' : 'w'} ${['K', 'Q', 'k', 'q'].filter(k => setup.castle[k] && mayCastle(k)).join('') || '-'} - 0 1`;
  }
  // What is still wrong with the position, in plain words, or nothing.
  function amiss() {
    const n = f => CC.SQUARES.reduce((q, s) => q + (setup.b[s] && f(setup.b[s], s) ? 1 : 0), 0), name = c => c ? 'Black' : 'White';
    for (const c of [0, 8]) { const k = n(p => p === (6 | c)); if (k !== 1) return k ? `${name(c)} can have only one king.` : `${name(c)} needs a king.`; }
    if (n((p, s) => (p & 7) === 1 && (s >> 4 === 0 || s >> 4 === 7))) return 'Pawns cannot stand on the first or the last row.';
    for (const c of [0, 8]) { if (n(p => p === (1 | c)) > 8) return `${name(c)} can have eight pawns at most.`; if (n(p => (p & 8) === c) > 16) return `${name(c)} can have sixteen pieces at most.`; }
    const c = new CC.Chess(setupFen());
    if (c.attacked(c.kings[c.turn ? 0 : 1], c.turn)) return `${name(setup.turn ^ 8)} stands in check, so ${name(setup.turn ^ 8)} has to move first.`;
    return '';
  }
  function stamp(s) {
    if (setup.tool === null) return false;
    const p = setup.b[s] === setup.tool ? 0 : setup.tool;
    if (!p && !setup.b[s]) return true;
    setup.b[s] = p; Sound.play(p ? 'move' : 'cancel', 0, false, p ? { piece: p } : undefined); settle();
    return true;
  }
  function settle(animate) {
    board.set(setup.b, {}, animate !== undefined ? animate : true);
    const bad = amiss(), box = $('.amiss', el), go1 = $('[data-a=analyze]', el);
    box.textContent = bad || `${setup.turn ? 'Black' : 'White'} moves first.`; box.classList.toggle('bad', !!bad); go1.disabled = !!bad; $('[data-a=playpos]', el).disabled = !!bad;
    for (const n of $$('[data-tool]', el)) n.setAttribute('aria-pressed', String(setup.tool) === n.dataset.tool);
    for (const n of $$('[data-castle]', el)) { const ok = mayCastle(n.dataset.castle); n.disabled = !ok; n.checked = ok && setup.castle[n.dataset.castle]; }
    for (const n of $$('[name=studyturn]', el)) n.checked = +n.value === setup.turn;
    const seg = $('.turnseg', el); if (seg.offsetWidth) Motion.place(seg, true);
    sides();
  }
  function enter() {
    const c = game.pos, rights = c.fen().split(' ')[2];
    if (job) { job.stop(); job = null; }
    clearTimeout(waiting); ask = null;
    setup = { b: c.b.slice(), turn: c.turn, castle: { K: rights.includes('K'), Q: rights.includes('Q'), k: rights.includes('k'), q: rights.includes('q') }, tool: null };
    Ends.clear(board); board.rate(null); board.setArrows([]); board.setThreats([]); board.select(null); board.closePromo(); el.classList.add('editing'); settle();
  }
  function leave() { if (!setup) return; setup = null; el.classList.remove('editing'); board.select(null); arrive(false); }
  // A piece can also be carried from the box straight to its square. Short presses choose it instead, see the click handler.
  function carry(e, b) {
    const p = +b.dataset.tool, x0 = e.clientX, y0 = e.clientY; let ghost = null;
    if (!p) return;
    const move = v => {
      if (!ghost) { if (Math.hypot(v.clientX - x0, v.clientY - y0) < 7) return; ghost = document.createElement('div'); ghost.className = 'carried'; ghost.style.width = ghost.style.height = board.root.clientWidth / 8 + 'px'; ghost.innerHTML = board.glyph(p); document.body.append(ghost); Sound.play('pick'); carry.busy = true; }
      v.preventDefault(); ghost.style.transform = `translate(${v.clientX}px,${v.clientY}px) translate(-50%,-${v.pointerType === 'touch' ? 85 : 50}%)`; board.aim(board.at(v));
    };
    const up = v => { off(); if (!ghost) return; ghost.remove(); board.aim(null); const s = v.type === 'pointerup' ? board.at(v) : null; if (s !== null && setup) { setup.b[s] = p; Sound.play('move', 0, false, { piece: p }); settle(false); } setTimeout(() => { carry.busy = false; }, 0); };
    const off = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  // Everything that has to follow a change of the position on the board. `heard` is for a move that was just played.
  function arrive(heard, animate) {
    if (setup) { setup = null; el.classList.remove('editing'); if (tab === 'setup') show('moves'); }
    const was = game.moves.length;
    game = gameAt(at);
    const r = at.rec, st = game.status();
    over = st.over;
    board.set(game.pos.b, { last: r ? [r.from, r.to] : null, check: r && r.check ? game.pos.kings[game.pos.turn >> 3] : null }, animate);
    if (st.over) Ends.play(board, st, !heard); else Ends.clear(board);
    if (heard && r) board.hear(r, st); else if (r && game.moves.length === was + 1) board.hear(r);
    mark(heard || game.moves.length === was + 1); moves(); think(); keep(); sides();
  }
  function go(n) { if (setup) return; if (n && n !== at) { board.select(null); board.closePromo(); at = n; arrive(false); } }

  /* ---------- marks ---------- */
  // The mark of the move on the board, if there is one. Setting "Classify on Board" decides whether it may stand there.
  function mark(flash) {
    const g = at.grade, k = g && g.kind, box = $('.verdict', el);
    if (over || !k || Prefs.marks === 'off') board.rate(null); else if (!board.tag || board.tag.s !== at.rec.to || board.tag.kind !== k) board.rate(at.rec.to, k, flash);
    box.hidden = !k;
    if (k) { const w = Classify.words(g, at.rec); box.dataset.rate = k; box.innerHTML = `${Rate.badge(k)}<div><b>${w.title}</b><p>${w.text}</p></div>`; }
    arrows();
  }
  // A move that was just played here is classified at once. The one before it helps: both questions are remembered.
  async function judge(n) {
    const mine = ++turnNo, r = await Classify.last(gameAt(n), () => mine === turnNo && nodes.get(n.id) === n).catch(() => null);
    if (!r || nodes.get(n.id) !== n) return;
    n.grade = r;
    if (n === at) mark(true);
    moves();
  }
  // All moves of the line that is on the board, from its first to its last.
  function classify() {
    const line = path(tip(at)), g = gameAt(tip(at)), run = ++turnNo + 0.5;
    if (!line.length) return;
    sweeping = run; let left = line.length;
    const alive = () => sweeping === run && line.every(n => nodes.get(n.id) === n), btn = $('[data-a=classify]', el);
    const tell = () => { btn.disabled = left > 0 && alive(); $('span:last-child', btn).textContent = left > 0 && alive() ? `${line.length - left} of ${line.length}` : 'Classify all'; };
    tell();
    Classify.run(g, alive, (i, r) => { line[i].grade = r; left--; tell(); if (line[i] === at) mark(true); moves(); }).then(() => { if (sweeping === run) { sweeping = 0; left = 0; tell(); const some = line.filter(n => n.grade && n.grade.kind).length; say(some ? `${some} move${some > 1 ? 's' : ''} got a mark. Press one in the list to see it.` : 'No move stood out, for better or worse.'); } });
  }

  /* ---------- Stockfish ---------- */
  const score = s => { const a = Math.abs(s), sign = s > 0 ? '+' : s < 0 ? '−' : ''; return a > Stock.MATE - 1000 ? (s < 0 ? '−' : '') + 'M' + Math.ceil((Stock.MATE - a) / 2) : sign + (a / 100).toFixed(1); };
  function bar(s) {
    const b = $('.evbar', el), w = over ? (game.status().winner === null ? 50 : game.status().winner ? 0 : 100) : Classify.chance(s);
    b.style.setProperty('--w', Math.max(3, Math.min(97, w)) / 100); b.classList.toggle('black', w < 50);
    $('b', b).textContent = over ? (game.status().winner === null ? '½' : '#') : score(s).replace(/[+−]/, '');
    b.setAttribute('aria-label', over ? 'The game is over here' : `Evaluation ${score(s)}`);
  }
  // The moves of a line by name, at most `n` of them, with numbers.
  function spell(pv, n) {
    const c = new CC.Chess(game.pos.fen()), out = [];
    for (const u of pv.slice(0, n)) { const m = c.fromUci(u); if (m === null) break; out.push((c.turn ? (out.length ? '' : c.full + '… ') : c.full + '. ') + c.san(m)); c.make(m); }
    return out;
  }
  let shownAt = 0, waiting = 0;
  function think() {
    if (job) { job.stop(); job = null; }
    clearTimeout(waiting);
    const box = $('.evlines', el), id = at.id, g = game;
    ask = null; el.classList.toggle('quiet', !engine);
    if (setup) return;
    if (!engine || !shown) { $('.evname', el).innerHTML = engineName(); arrows(); return; }
    if (over) { box.innerHTML = `<p>${game.status().winner === null ? 'A draw' : 'Checkmate'}. The game ends here.</p>`; bar(0); arrows(); return; }
    if (!box.children.length || box.querySelector('p')) box.innerHTML = '<p>Stockfish is getting ready.</p>';
    const side = g.pos.turn ? -1 : 1;
    const draw = (r, last) => {
      if (setup || at.id !== id || game !== g || !r) return;
      // A few pictures a second are plenty, and the last one always counts.
      const t = performance.now(); clearTimeout(waiting);
      if (!last && t - shownAt < 220) { waiting = setTimeout(() => draw(r, true), 230); return; }
      shownAt = t; ask = r;
      bar(r.lines[0].s * side);
      box.innerHTML = r.lines.slice(0, 3).map((l, i) => `<button type="button" data-line="${i}"><b class="${l.s * side < 0 ? 'neg' : ''}">${score(l.s * side)}</b><span>${spell(l.pv, 8).join(' ')}</span></button>`).join('');
      $('.evname', el).innerHTML = engineName(r.depth, r.seen); arrows();
    };
    $('.evname', el).innerHTML = engineName();
    // A move that was just played is judged first; that answer is the quick one.
    Stock.load().then(ok => ok ? sleep(60).then(() => true) : false).then(ok => {
      if (setup || at.id !== id || game !== g || !engine || !shown) return;
      $('.evname', el).innerHTML = engineName();
      if (!ok) { Brain.ask('hint', { start, moves: g.moves.map(m => m.uci), ms: 900 }).then(r => { if (!r.uci) return; draw({ lines: [{ uci: r.uci, s: r.s, pv: [r.uci] }], depth: 0 }, true); if (at.id === id && game === g) box.insertAdjacentHTML('beforeend', `<p class="nofish">Stockfish could not be loaded, so this is only a rough guess. <button type="button" class="link" data-a="again">Try again</button></p>`); }); return; }
      const q = { start, moves: g.moves.map(m => m.uci), lines: 3, rank: 1 };
      job = Stock.look(Object.assign({ nodes: Stock.lanes > 1 ? 6000000 : 1500000, tell: draw }, q)); job.then(r => draw(r, true));
    });
  }
  const many = n => n >= 1e6 ? (n / 1e6).toFixed(1) + ' million' : n >= 1000 ? Math.round(n / 1000) + ' thousand' : n;
  const engineName = (depth, seen) => Stock.state === 'loading' ? 'Starting Stockfish' : `${Stock.state === 'idle' ? 'Stockfish' : Stock.state === 'off' ? 'Simple engine' : Stock.name}${depth ? `<i${seen ? ` title="${many(seen)} positions looked at"` : ''}>depth ${depth}</i>` : ''}`;
  function arrows() {
    const g = at.grade, list = [];
    if (g && g.best && (g.kind === 'mistake' || g.kind === 'blunder') && Prefs.marks !== 'off' && Prefs.arrowTips) list.push({ from: CC.square(g.best.slice(0, 2)), to: CC.square(g.best.slice(2, 4)), col: 'leaf' });
    else if (engine && ask && !over && Prefs.arrowTips) list.push({ from: CC.square(ask.lines[0].uci.slice(0, 2)), to: CC.square(ask.lines[0].uci.slice(2, 4)), col: 'violet' });
    board.setArrows(list); board.setThreats(Threats.on() && !over && !setup ? Threats.of(game.pos) : []);
  }

  /* ---------- the panel ---------- */
  const badge = n => n.grade && n.grade.kind ? Rate.badge(n.grade.kind) + `<span class="sr">${Rate.KINDS[n.grade.kind].name}</span>` : '';
  function moves() {
    const first = new CC.Chess(start), off = first.turn ? 1 : 0, num = ply => first.full + Math.floor((ply + off) / 2);
    const btn = (n, cls, ply) => `<button type="button" class="${cls}${n === at ? ' on' : ''}" data-n="${n.id}"${n === at ? ' aria-current="true"' : ''}>${n.san}${badge(n)}</button>`;
    // A side line as running text, with the ones that leave it in brackets of their own.
    const text = (n, ply, lead) => {
      let out = '';
      for (; n; ply++) {
        const white = (ply + off) % 2 === 0;
        out += (white ? `<i>${num(ply)}.</i>` : lead ? `<i>${num(ply)}…</i>` : '') + btn(n, 'vm', -1); lead = false;
        if (n.up.kids[0] === n || ply === text.from) for (const s of ply === text.from ? [] : n.up.kids.slice(1)) { const f = text.from; text.from = ply; out += ` (${text(s, ply, true)}) `; text.from = f; lead = true; }
        n = n.kids[0];
      }
      return out;
    };
    let out = '', ply = 0, open = false;
    for (let n = root.kids[0]; n; n = n.kids[0], ply++) {
      const white = (ply + off) % 2 === 0, side = n.up.kids.slice(1);
      if (white || !open) out += `<div class="mrow"><b>${num(ply)}.</b>${white ? '' : '<span class="mv gap">…</span>'}`;
      out += btn(n, 'mv', ply); open = white;
      if (side.length) { if (white) out += '<span class="mv gap"></span>'; out += '</div>' + side.map(s => { text.from = ply; return `<p class="side-line">${text(s, ply, true)}</p>`; }).join(''); open = false; }
      else if (!white) out += '</div>';
    }
    if (open) out += '<span class="mv gap"></span></div>';
    const rows = $('.rows', el), list = $('.moves', el);
    rows.innerHTML = out || '<p class="nomoves">Move any piece, or pick an opening above. Go back and play something else to start a side line.</p>';
    const on = $('.on', rows);
    // Keep the move on the board in sight. Nothing can be measured while the page is hidden.
    if (on && on.offsetParent) { const y = on.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop; if (y < list.scrollTop + 10 || y > list.scrollTop + list.clientHeight - 44) list.scrollTo({ top: y - list.clientHeight / 2, behavior: Motion.on ? 'smooth' : 'auto' }); }
    bookSign($('.where', el), game);
    const next = bookMoves(game).slice(0, 6), bk = $('.nextbook', el);
    bk.hidden = !next.length;
    bk.innerHTML = next.map(([san, name]) => `<button type="button" data-san="${san}" title="${name || 'A usual move here'}"><b>${san}</b>${name ? `<i>${name.replace(/^.*?: /, '')}</i>` : ''}</button>`).join('');
    for (const [k, off2] of Object.entries({ first: !at.up, prev: !at.up, next: !at.kids.length, last: !at.kids.length, cut: !at.up })) $(`[data-a=${k}]`, el).disabled = off2;
    $('[data-a=classify]', el).disabled = !!sweeping || !root.kids.length;
  }

  // Everything that can be put on the board: the lessons, their variations and all the named lines.
  // A lesson that is still locked stays off the shelf until it is opened.
  let shelf = null;
  function books() {
    const open = JSON.stringify(Store.get('rewards', {}));
    if (shelf && shelf.open === open) return shelf;
    const seen = new Set();
    shelf = [...OPENINGS.map(o => ({ name: o.name, line: o.line.map(l => l[0]), side: o.side, gambit: !!o.gambit || /Gambit/.test(o.name), lesson: o.id })),
      ...VARIATIONS.filter(v => !Rewards.lock(v.id)).map(v => ({ name: v.name, from: opening(v.parent).name, line: v.line.map(l => l[0]), side: v.side, gambit: v.gambit, lesson: v.id })),
      ...OPENING_NAMES.map(([name, t]) => ({ name, line: t.split(' '), side: t.split(' ').length % 2 ? 'w' : 'b', gambit: /ambit/.test(name) }))].filter(b => { const k = b.name + b.line.join(); return !seen.has(k) && seen.add(k); });
    shelf.open = open;
    return shelf;
  }
  function library() {
    const words = find.toLowerCase().replace(/[’']/g, '').split(/\s+/).filter(Boolean), flat = s => s.toLowerCase().replace(/[’']/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '');
    const hit = books().filter(b => (only === 'all' || (only === 'gambit' ? b.gambit : b.side === only)) && words.every(w => flat(b.name + ' ' + (b.from || '')).includes(flat(w)) || b.line.join(' ').toLowerCase().startsWith(w)));
    $('.shelf', el).innerHTML = hit.slice(0, 80).map(b => `<li><button type="button" data-book="${books().indexOf(b)}"><b>${b.name}${b.from ? ` <i>${b.from}</i>` : ''}</b><span>${b.line.slice(0, 7).map((m, i) => (i % 2 ? '' : i / 2 + 1 + '. ') + m).join(' ')}${b.line.length > 7 ? ' …' : ''}</span></button>${b.lesson ? `<button type="button" class="tolesson" data-lesson="${b.lesson}" aria-label="Learn the ${b.name}" data-tip="Open the lesson">${Art.icon('book')}</button>` : ''}</li>`).join('') || '<li class="none">Nothing by that name. Try “Sicilian” or “Gambit”.</li>';
    $('.found', el).textContent = `${hit.length} line${hit.length === 1 ? '' : 's'}`;
  }
  function latest() {
    const list = Store.get('games', []);
    $('.latest', el).innerHTML = list.length ? list.map((g, i) => `<button type="button" class="btn light" data-game="${i}">${Rate.badge(g.mark)}<span><b>${g.title}</b>${Math.ceil(g.moves.length / 2)} moves, you played ${g.human ? 'Black' : 'White'}</span></button>`).join('') : '<p class="small">Games you finish against the bots appear here.</p>';
  }
  function show(t) {
    tab = t;
    for (const p of $$('[data-pane]', el)) p.hidden = p.dataset.pane !== t;
    const r = $(`[name=studytab][value=${t}]`, el); if (!r.checked) { r.checked = true; Motion.place(r.closest('.seg'), true); }
  }
  function open(t) {
    show(t);
    if (t === 'setup') { if (!setup) enter(); } else leave();
    if (t === 'setup') { /* it has drawn itself */ } else if (t === 'lines') library(); else if (t === 'load') latest(); else moves();
  }
  const say = (t, bad) => { const n = $('.note', el); n.textContent = t; n.classList.toggle('bad', !!bad); n.hidden = !t; clearTimeout(say.t); say.t = setTimeout(() => { n.hidden = true; }, 6000); };

  /* ---------- reading what somebody pasted ---------- */
  // A position (FEN) or a game (PGN), with comments, marks and side lines. Gives back an error in plain words, or nothing.
  function read(text) {
    text = text.trim();
    if (!text) return 'Paste a game or a position first.';
    if (/^[1-8pnbrqkPNBRQK]+(\/[1-8pnbrqkPNBRQK]+){7}(\s|$)/.test(text)) {
      const p = text.split(/\s+/), fen = [p[0], p[1] || 'w', p[2] || '-', p[3] || '-', p[4] || 0, p[5] || 1].join(' ');
      let c; try { c = new CC.Chess(fen); } catch (e) { return 'That position cannot be read.'; }
      const count = k => c.b.filter(x => x === k).length;
      if (count(6) !== 1 || count(14) !== 1) return 'A position needs one king on each side.';
      if (c.attacked(c.kings[c.turn ? 0 : 1], c.turn)) return 'In that position the side that is not to move stands in check.';
      clean(c.fen()); return '';
    }
    const tag = /\[FEN\s+"([^"]+)"\]/.exec(text), body = text.replace(/\[[^\]]*\]/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ').replace(/\$\d+/g, ' ').replace(/([()])/g, ' $1 ').replace(/\d+\.+/g, ' ').replace(/[!?]+/g, '').replace(/…/g, ' ').replace(/0-0-0/g, 'O-O-O').replace(/0-0/g, 'O-O');
    // Whatever cannot be read leaves the board exactly as it was.
    const old = [start, root, at, nodes, ids, game, over, sweeping], stay = why => { [start, root, at, nodes, ids, game, over, sweeping] = old; return why; };
    try { clean(tag ? tag[1] : undefined); } catch (e) { return stay('The position at the start of that game cannot be read.'); }
    let n = root, count = 0; const stack = [];
    for (const w of body.split(/\s+/)) {
      if (!w || /^(1-0|0-1|1\/2-1\/2|\*|e\.p\.)$/.test(w)) continue;
      if (w === '(') { stack.push(n); n = n.up || n; continue; }
      if (w === ')') { n = stack.pop() || n; continue; }
      const k = grow(n, [w]);
      if (!k) return stay(count ? `It breaks at “${w.slice(0, 12)}”. That move is not possible there.` : 'That does not look like a game or a position.');
      n = k; count++;
    }
    at = root; return count || tag ? '' : stay('There are no moves in it.');
  }

  /* ---------- actions ---------- */
  const colourToMove = () => game.pos.turn ? 'b' : 'w';
  // The side you take when you play the position against a bot. Until you choose one, it is the side whose turn it is.
  let playAs = null;
  const seat = () => playAs || (setup ? (setup.turn ? 'b' : 'w') : colourToMove());
  function sides() { if (!built) return; for (const n of $$('[name^=playas]', el)) n.checked = n.value === seat(); for (const s of $$('.playseg', el)) if (s.offsetWidth) Motion.place(s, true); }
  // Out of the box: the position is put on the board here and played out on the Play page.
  function playFrom(fen) { const colour = seat(); App.go('play'); Play.begin({ colour, clock: 'none', start: fen === CC.START ? undefined : fen, line: [] }); }
  const act = {
    first: () => go(root), prev: () => go(at.up), next: () => go(at.kids[0]), last: () => go(tip(at)),
    flip: () => { board.flip(); el.classList.toggle('turned', board.flipped); Sound.play('castle'); },
    cut: () => { const n = at, up = n.up; if (!up) return; const drop = k => { nodes.delete(k.id); k.kids.forEach(drop); }; drop(n); up.kids.splice(up.kids.indexOf(n), 1); at = up; arrive(false); Sound.play('cancel'); },
    classify, clear: () => { clean(); arrive(false); say(''); Sound.play('page'); },
    again: () => { $('.evlines', el).innerHTML = '<p>Stockfish is getting ready.</p>'; Stock.again(); think(); },
    setup: () => { open('setup'); Sound.play('page'); },
    analyze: () => { if (amiss()) return; const fen = setupFen(); setup = null; el.classList.remove('editing'); clean(fen === CC.START ? undefined : fen); arrive(false); open('moves'); say('Here is your position. Play a move for either side, or read what Stockfish says.'); Sound.play('page'); },
    wipe: () => { setup.b.fill(0); settle(); Sound.play('cancel'); },
    normal: () => { setup.b = new CC.Chess(CC.START).b.slice(); setup.turn = 0; setup.castle = { K: true, Q: true, k: true, q: true }; settle(); Sound.play('castle'); },
    engine: () => { engine = !engine; Store.set('engine', engine); $('[data-a=engine]', el).setAttribute('aria-checked', engine); Sound.play(engine ? 'on' : 'off'); think(); },
    tips: () => { setPref('arrowTips', !Prefs.arrowTips); Sound.play(Prefs.arrowTips ? 'off' : 'on'); },
    threats: () => { setPref('arrowThreats', !Prefs.arrowThreats); Sound.play(Prefs.arrowThreats ? 'on' : 'off'); },
    playpos: () => { if (amiss()) return; const fen = setupFen(); setup = null; el.classList.remove('editing'); clean(fen === CC.START ? undefined : fen); arrive(false); open('moves'); playFrom(fen); },
    versus: () => { if (over) { say('This game is already over. Go back a few moves first.', true); return; } const o = { colour: seat(), clock: 'none', start: start === CC.START ? undefined : start, line: game.moves.map(m => m.uci) }; App.go('play'); Play.begin(o); },
    pgn: b => copyText(gameAt(tip(at)).pgn({ Event: 'MoreChess analysis', Site: 'MoreChess' }, '*'), b), fen: b => copyText(game.pos.fen(), b),
    read: () => { const t = $('.paste', el), wrong = read(t.value); if (wrong) { say(wrong, true); Sound.play('wrong'); return; } t.value = ''; at = root; arrive(false); open('moves'); say('Here it is. Use the arrows to walk through it.'); Sound.play('page'); }
  };

  function build(h) {
    host = h; recall();
    const ib = (k, t, i) => `<button type="button" class="ib" data-a="${k}" aria-label="${t}" data-tip="${t}">${Art.icon(i || k)}</button>`;
    // The two switches for the arrows on the board. They are the same settings as on the Settings page.
    // White or Black against the bot, for both ways of playing a position out.
    const side = n => `<div class="seg playseg" role="radiogroup" aria-label="Your side">${[['w', 'White'], ['b', 'Black']].map(([v, t]) => `<label><input type="radio" name="${n}" value="${v}"><span>${t}</span></label>`).join('')}</div>`;
    const sw = (k, on, pic, t) => `<button type="button" class="atog" role="switch" aria-checked="${on}" data-a="${k}">${pic}<span>${t}</span><i class="mini" aria-hidden="true"></i></button>`;
    host.innerHTML = `<div class="stage study"><h1 class="sr">Analysis</h1>
      <div class="bcol"><div class="lbar"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button><p class="where"></p></div>
        <div class="evrow"><div class="evbar" role="img"><i></i><b></b></div><div class="bhost"></div></div></div>
      <aside class="panel"><div class="pad">
        <div class="seg tabs">${[['moves', 'Moves'], ['lines', 'Openings'], ['load', 'Load'], ['setup', 'Set up']].map(([v, n]) => `<label><input type="radio" name="studytab" value="${v}"${v === tab ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>
        <p class="note" role="status" hidden></p>
        <div data-pane="moves" class="pane"><section class="evcard" aria-label="Engine"><div class="evhead"><span class="evname"></span><button type="button" class="tog" role="switch" aria-checked="${engine}" aria-label="Stockfish" data-a="engine"></button></div><div class="evlines"></div>
          <div class="atogs" role="group" aria-label="Arrows on the board">${sw('tips', !Prefs.arrowTips, TIP, 'Hide suggestion arrow')}${sw('threats', Prefs.arrowThreats, THREAT, 'Show threat arrows')}</div></section>
          <div class="nextbook" hidden></div>
          <div class="moves" tabindex="0" aria-label="Moves"><div class="rows"></div></div><div class="verdict" role="status" hidden></div>
          <div class="navrow">${ib('first', 'Start')}${ib('prev', 'Previous move', 'stepb')}${ib('next', 'Next move', 'stepf')}${ib('last', 'End of the line')}<i class="sep"></i>${ib('cut', 'Remove this move and what follows', 'undo')}${ib('flip', 'Flip board')}</div>
          <button type="button" class="btn gem sweep" data-a="classify">${Rate.badge('brilliant')}<span>Classify all</span></button>
          <div class="playas"><span>Play from here as</span>${side('playas')}</div>
          <div class="acts"><button type="button" class="act" data-a="versus">${Art.icon('run')}<span>Play from here</span></button><button type="button" class="act" data-a="setup">${Art.icon('board')}<span>Set up position</span></button><button type="button" class="act" data-a="clear">${Art.icon('plus')}<span>New board</span></button><button type="button" class="act" data-a="pgn">${Art.icon('copy')}<span>Copy PGN</span></button></div></div>
        <div data-pane="setup" class="pane" hidden><p class="amiss" role="status"></p>
          <div class="box" role="group" aria-label="Pieces">${[0, 8].map(c => [6, 5, 4, 3, 2, 1].map(p => `<button type="button" data-tool="${p | c}" aria-pressed="false" aria-label="${c ? 'Black' : 'White'} ${Art.WORDS[p]}">${Art.piece(p | c)}</button>`).join('')).join('')}</div>
          <div class="two"><button type="button" class="btn light tool" data-tool="null" aria-pressed="true">${Art.icon('hand')}Move pieces</button><button type="button" class="btn light tool" data-tool="0" aria-pressed="false">${Art.icon('erase')}Remove</button></div>
          <p class="small">Choose a piece and press squares, or drag it onto the board. Drag a piece off the board to remove it.</p>
          <h2>Who moves first?</h2><div class="seg turnseg">${[['0', 'White'], ['8', 'Black']].map(([v, n]) => `<label><input type="radio" name="studyturn" value="${v}"><span>${n}</span></label>`).join('')}</div>
          <h2>Castling still allowed</h2><div class="rights">${[['K', 'White short'], ['Q', 'White long'], ['k', 'Black short'], ['q', 'Black long']].map(([k, n]) => `<label><input type="checkbox" data-castle="${k}"><span>${n}</span></label>`).join('')}</div>
          <h2>You play</h2>${side('playas2')}
          <button type="button" class="btn big" data-a="analyze">Analyze this position</button><button type="button" class="btn big light playbtn" data-a="playpos">${Art.icon('run')}Play this position</button>
          <div class="two"><button type="button" class="btn light" data-a="normal">Starting position</button><button type="button" class="btn light" data-a="wipe">Empty board</button><button type="button" class="btn light wide" data-a="flip">${Art.icon('flip')}Flip board</button></div></div>
        <div data-pane="lines" class="pane" hidden><label class="field"><span class="sr">Find an opening</span><input type="search" class="findbox" placeholder="Find an opening or a gambit" autocomplete="off" spellcheck="false"></label>
          <div class="seg">${[['all', 'All'], ['gambit', 'Gambits'], ['w', 'White'], ['b', 'Black']].map(([v, n]) => `<label><input type="radio" name="studyonly" value="${v}"${v === only ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>
          <p class="found small" aria-live="polite"></p><ul class="shelf"></ul></div>
        <div data-pane="load" class="pane" hidden><h2>Your last games</h2><div class="latest"></div><h2>Paste a game or a position</h2><textarea class="paste" rows="5" placeholder="PGN or FEN" spellcheck="false" aria-label="PGN or FEN"></textarea><button type="button" class="btn" data-a="read">Put it on the board</button><button type="button" class="btn light" data-a="fen">${Art.icon('copy')}Copy this position as FEN</button></div>
      </div></aside></div>`;
    el = $('.stage', host);
    board = new Board($('.bhost', el), ctl, { label: 'Analysis board. Both sides can be moved. Use the arrow keys and Enter.' });
    Motion.segs(el); built = true;
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      const d = b.dataset;
      if (d.a) act[d.a](b);
      else if (d.tool) { if (carry.busy || !setup) return; const t = d.tool === 'null' ? null : +d.tool; setup.tool = setup.tool === t ? null : t; board.select(null); Sound.play('tap'); settle(); }
      else if (d.n) go(nodes.get(+d.n));
      else if (d.san) { at = grow(at, [d.san]); arrive(true); judge(at); }
      // A press on a line of Stockfish plays its first move.
      else if (d.line) { if (ask && ask.lines[+d.line]) { at = grow(at, [ask.lines[+d.line].uci]); arrive(true); judge(at); } }
      else if (d.book) { const k = books()[+d.book]; clean(); at = grow(root, k.line); board.flip(k.side === 'b'); el.classList.toggle('turned', board.flipped); open('moves'); arrive(false); say(`${k.name}. Use the arrows to walk through it, or play something else at any point.`); Sound.play('page'); }
      else if (d.lesson) { App.go('openings'); Openings.start(d.lesson, 'learn'); }
      else if (d.game) { const g = Store.get('games', [])[+d.game]; if (g) load({ start: g.start, moves: g.moves, flip: !!g.human }); }
    });
    el.addEventListener('change', e => { if (e.target.name === 'studytab') open(e.target.value); else if (e.target.name === 'studyonly') { only = e.target.value; library(); } else if (e.target.name === 'studyturn') { setup.turn = +e.target.value; settle(); } else if (/^playas/.test(e.target.name)) { playAs = e.target.value; sides(); Sound.play('tap'); } else if (e.target.dataset.castle) { setup.castle[e.target.dataset.castle] = e.target.checked; settle(); } });
    $('.box', el).addEventListener('pointerdown', e => { const b = e.target.closest('[data-tool]'); if (b && e.isPrimary && e.button === 0) { b.releasePointerCapture && b.hasPointerCapture && b.hasPointerCapture(e.pointerId) && b.releasePointerCapture(e.pointerId); carry(e, b); } });
    $('.findbox', el).addEventListener('input', e => { find = e.target.value; library(); });
    addEventListener('keydown', e => {
      if (!shown || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || board.root.contains(e.target)) return;
      const k = { ArrowLeft: 'prev', ArrowRight: 'next', ArrowUp: 'first', ArrowDown: 'last' }[e.key];
      if (k) { e.preventDefault(); act[k](); }
    });
    // The wheel walks through the moves, as long as the pointer is over the board.
    let wheel = 0;
    $('.bhost', el).addEventListener('wheel', e => { if (e.ctrlKey) return; e.preventDefault(); const t = performance.now(); if (t - wheel < 70 || !e.deltaY) return; wheel = t; act[e.deltaY > 0 ? 'next' : 'prev'](); }, { passive: false });
    addEventListener('prefs', e => { if (e.detail === 'marks' || e.detail === 'all') mark(false); });
    // The arrows follow their switches, here or on the Settings page.
    addEventListener('prefs', e => { if (!/^(arrow|all)/.test(e.detail)) return; $('[data-a=tips]', el).setAttribute('aria-checked', !Prefs.arrowTips); $('[data-a=threats]', el).setAttribute('aria-checked', Prefs.arrowThreats); arrows(); });
    // The full Stockfish has taken over from the small one: ask it the same question again.
    let had = '';
    addEventListener('stock', () => { const now = Stock.state === 'ready' ? Stock.name : ''; if (shown && !setup) { if (now && had && now !== had) think(); else $('.evname', el).innerHTML = engineName(ask && ask.depth); } had = now; });
    arrive(false, false);
  }

  /* Puts a finished game on this board, together with its marks if it has any. */
  function load(o) {
    clean(o.start);
    const last = grow(root, o.moves);
    if (o.grades) path(last).forEach((n, i) => { n.grade = o.grades[i] || null; });
    at = o.ply === undefined ? last : path(last)[o.ply - 1] || root;
    if (!built) return;
    board.flip(!!o.flip); el.classList.toggle('turned', board.flipped); open('moves'); arrive(false, false);
  }

  return {
    build, load, read: t => { const w = read(t); if (!w) arrive(false, false); return w; },
    show() { shown = true; moves(); if (tab === 'setup' && !setup) show('moves'); think(); if (tab === 'load') latest(); },
    hide() { shown = false; if (job) { job.stop(); job = null; } },
    setup: () => setup && Object.assign({ fen: setupFen(), amiss: amiss() }, setup),
    back() { if (tab === 'moves') return false; open('moves'); Sound.play('page'); return true; },
    peek: () => ({ fen: game.pos.fen(), moves: path(at).map(n => n.san), line: path(tip(at)).map(n => n.san), size: nodes.size, grade: at.grade, grades: path(tip(at)).map(n => n.grade && n.grade.kind), board, engine, ask, tab, over, sweeping })
  };
})();
