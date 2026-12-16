/* Search, move judging, and Pokpong himself.
   Also a self-contained factory: the page turns it into text and runs it in a Web Worker. */
function EngineCore(C) {
  'use strict';
  const MATE = 100000;
  const VAL = [0, 100, 320, 330, 500, 900, 0];

  // Piece-square tables, read from White's side with the eighth rank first.
  const T = {
    1: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5,
      0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    2: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30,
      -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    3: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10,
      -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    4: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    5: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5,
      0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    6: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
      -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    7: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30,
      -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
  };
  // One flat lookup per piece code (colour included), indexed by 0x88 square.
  const PST = [], PSTE = [];
  for (let p = 0; p < 16; p++) {
    PST[p] = new Int16Array(128); PSTE[p] = new Int16Array(128);
    const type = p & 7;
    if (type < 1 || type > 6) continue;
    for (const s of C.SQUARES) {
      const r = s >> 4, f = s & 7, i = (p & 8 ? r : 7 - r) * 8 + f;
      PST[p][s] = VAL[type] + T[type][i];
      PSTE[p][s] = VAL[type] + (type === 6 ? T[7][i] : type === 1 ? T[1][i] + ((p & 8 ? 7 - r : r) - 1) * 10 : T[type][i]);
    }
  }

  function evaluate(c) {
    const b = c.b;
    let mg = 0, eg = 0, phase = 0, wb = 0, bb = 0;
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = b[s];
      if (!p) continue;
      const type = p & 7;
      if (type === 5) phase += 4; else if (type === 4) phase += 2; else if (type === 2 || type === 3) phase++;
      if (p & 8) { mg -= PST[p][s]; eg -= PSTE[p][s]; if (type === 3) bb++; }
      else { mg += PST[p][s]; eg += PSTE[p][s]; if (type === 3) wb++; }
      if (type === 1) {
        // Passed pawns matter more the further they travel.
        const d = p & 8 ? -16 : 16, enemy = 1 | ((p & 8) ^ 8);
        let passed = true;
        for (let t = s + d; !(t & 0x88) && passed; t += d) {
          if (b[t] === enemy || (!((t - 1) & 0x88) && b[t - 1] === enemy) || (!((t + 1) & 0x88) && b[t + 1] === enemy)) passed = false;
        }
        if (passed) { const a = p & 8 ? 7 - (s >> 4) : s >> 4, v = a * a * 4; if (p & 8) { mg -= v / 2; eg -= v; } else { mg += v / 2; eg += v; } }
      }
    }
    if (wb > 1) { mg += 30; eg += 40; }
    if (bb > 1) { mg -= 30; eg -= 40; }
    if (phase > 24) phase = 24;
    const v = (mg * phase + eg * (24 - phase)) / 24 | 0;
    return (c.turn ? -v : v) + 8;
  }

  let nodes = 0, deadline = 0, stopped = false;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  function order(c, moves, best) {
    const b = c.b;
    const key = m => m === best ? 1e6
      : (m >> 17 & 1 ? 10000 + VAL[b[m >> 7 & 127] & 7 || 1] * 10 - VAL[b[m & 127] & 7] : 0) + (m >> 14 & 7 ? 5000 + VAL[m >> 14 & 7] : 0);
    const k = moves.map(key);
    const idx = moves.map((_, i) => i).sort((x, y) => k[y] - k[x]);
    return idx.map(i => moves[i]);
  }

  function quiet(c, a, b, ply) {
    if ((++nodes & 1023) === 0 && now() > deadline) stopped = true;
    if (stopped) return 0;
    const us = c.turn, chk = ply < 24 && c.inCheck();
    let best = -MATE + ply;
    if (!chk) {
      best = evaluate(c);
      if (best >= b) return best;
      if (best > a) a = best;
    }
    let legal = 0;
    const moves = order(c, c.pseudo(!chk));
    for (const m of moves) {
      if (!chk && best > -MATE / 2 && !(m >> 14 & 7) && best + VAL[c.b[m >> 7 & 127] & 7 || 1] + 200 < a) continue;
      c.make(m);
      if (c.attacked(c.kings[us >> 3], us ^ 8)) { c.undo(); continue; }
      legal++;
      const s = -quiet(c, -b, -a, ply + 1);
      c.undo();
      if (stopped) return 0;
      if (s > best) best = s;
      if (s > a) a = s;
      if (a >= b) break;
    }
    return best;
  }

  function search(c, depth, a, b, ply) {
    if ((++nodes & 1023) === 0 && now() > deadline) stopped = true;
    if (stopped) return 0;
    if (c.half >= 100 || c.insufficient()) return 0;
    const us = c.turn, chk = c.inCheck();
    if (chk && ply < 14) depth++;
    if (depth <= 0) return quiet(c, a, b, ply);
    let best = -MATE + ply, legal = 0;
    for (const m of order(c, c.pseudo())) {
      c.make(m);
      if (c.attacked(c.kings[us >> 3], us ^ 8)) { c.undo(); continue; }
      legal++;
      const s = -search(c, depth - 1, -b, -a, ply + 1);
      c.undo();
      if (stopped) return 0;
      if (s > best) best = s;
      if (s > a) a = s;
      if (a >= b) break;
    }
    if (!legal) return chk ? -MATE + ply : 0;
    return best;
  }

  /* The long jobs below are generators: they pause after every move they look at. A worker runs them straight through,
     and where workers are not allowed the page runs them a few milliseconds at a time, so nothing ever stutters.
     Only the time spent thinking counts against the limit. */
  const finish = g => { let r; do r = g.next(); while (!r.done); return r.value; };

  // A score for every legal move, best first. Keeps the last depth that finished in time.
  // Moves more than `margin` behind the best only get "at most this much", which is far quicker. 0 means exact scores.
  function* rank(c, depth, ms, margin) {
    let lines = order(c, c.legal()).map(m => ({ m, s: 0 })), left = ms || 1e9, done = 0;
    for (let d = 1; d <= depth; d++) {
      const next = [];
      let top = -MATE * 2, cut = false;
      for (const l of lines) {
        const t = now();
        stopped = false; deadline = t + left;
        c.make(l.m);
        const s = -search(c, d - 1, -MATE * 2, margin ? Math.min(MATE * 2, margin - top) : MATE * 2, 1);
        c.undo();
        left -= now() - t;
        if (stopped || left <= 0) { cut = true; break; }
        if (s > top) top = s;
        next.push({ m: l.m, s });
        yield;
      }
      if (cut) break;
      next.sort((x, y) => y.s - x.s);
      lines = next;
      done = d;
    }
    stopped = false;
    lines.depth = done;
    return lines;
  }
  const analyse = (c, depth, ms) => finish(rank(c, depth, ms, 0));

  // The single best move, searched as deep as the time allows (used for hints).
  function* seek(c, depth, ms) {
    let moves = order(c, c.legal()), best = null, score = 0, left = ms || 1e9;
    for (let d = 1; d <= depth; d++) {
      let a = -MATE * 2, pick = null, cut = false;
      for (const m of moves) {
        const t = now();
        stopped = false; deadline = t + left;
        c.make(m);
        const s = -search(c, d - 1, -MATE * 2, -a, 1);
        c.undo();
        left -= now() - t;
        if (stopped || left <= 0) { cut = true; break; }
        if (s > a) { a = s; pick = m; }
        yield;
      }
      if (cut && best !== null) break;
      if (pick !== null) { best = pick; score = a; moves = [pick, ...moves.filter(x => x !== pick)]; }
      if (cut || Math.abs(score) > MATE - 100) break;
    }
    stopped = false;
    return { m: best === null && moves.length ? moves[0] : best, s: score };
  }
  const bestMove = (c, depth, ms) => finish(seek(c, depth, ms));

  // What the side to move wins by capturing on one square, if both sides keep recapturing sensibly.
  function exchange(c, sq) {
    let low = null, v = 1e9;
    for (const m of c.pseudo(true)) {
      if ((m >> 7 & 127) !== sq) continue;
      const w = VAL[c.b[m & 127] & 7] || 1e4;
      if (w >= v) continue;
      const us = c.turn;
      c.make(m);
      const ok = !c.attacked(c.kings[us >> 3], us ^ 8);
      c.undo();
      if (ok) { low = m; v = w; }
    }
    if (low === null) return 0;
    const gain = VAL[c.b[sq] & 7];
    c.make(low);
    const s = gain - exchange(c, sq);
    c.undo();
    return Math.max(0, s);
  }

  /* Was this a really good move, and how does the mover stand after it (`s`, in hundredths of a pawn)? It has to be at least as good as anything else on the board and either
     find a forced mate, offer material soundly, or be clearly better than every alternative.
     Plain recaptures and moves in positions that were already won do not count. */
  function* weigh(c, m, prevTo, ms) {
    const lines = yield* rank(c, 3, ms || 500, 420);
    const me = lines.find(l => l.m === m);
    if (!me || lines.length < 3 || lines.depth < 2) return { great: false, s: me ? me.s : 0 };
    const no = { great: false, s: me.s }, yes = why => ({ great: true, why, s: me.s });
    const top = lines[0].s;
    const other = lines[0] === me ? lines[1].s : lines[0].s;
    if (top - me.s > 20) return no;
    const cap = VAL[c.b[m >> 7 & 127] & 7];
    const moved = VAL[c.b[m & 127] & 7];
    c.make(m);
    const loses = exchange(c, m >> 7 & 127) - cap;
    c.undo();
    const sacrifice = moved > 100 && loses >= 180;
    const gap = me.s - other;
    if (sacrifice && me.s >= 30 && gap >= 40) return yes('sacrifice');
    if (me.s > MATE - 100 && other < MATE - 100) return yes('mate');
    if (other > 700) return no;
    const recapture = cap && (m >> 7 & 127) === prevTo;
    if (!recapture && gap >= 180 && me.s > -120) return yes('only');
    return no;
  }
  const assess = (c, m, prevTo, ms) => finish(weigh(c, m, prevTo, ms));

  /* ---------- move ratings ---------- */
  /* A second search, for going over a finished game. It takes the usual shortcuts: a quiet move that refuted one line is tried first in the
     next, a side that could even pass and still be fine is not looked at any further, late quiet moves get a shorter look unless they surprise,
     and hopeless captures are left out. It sees three or four moves deeper than the other one in the same time. Pokpong never uses it: he plays
     the way he was taught. */
  let kill = [], past = new Int32Array(16384);
  /* What it has worked out stays in a memory, under a number for the position, so the same position is never searched twice, be it on another road
     or for the next move of the game. That is also what lets a search stop after a few thousandths of a second to let the page draw, and pick up
     the thread again: everything it had finished is remembered. `patience` is how long it may go on without a break. */
  const ROOM = 1 << 18;
  let mem = null, h1 = 0, h2 = 0, patience = Infinity;
  const Z = (() => { const z = new Int32Array(16 * 128 * 2 + 512); let x = 0x1f3d5b79; for (let i = 0; i < z.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; z[i] = x; } return z; })(), REST = 4096;
  const mix = i => { h1 ^= Z[i]; h2 ^= Z[i + 1]; }, man = (p, s) => mix((p << 7 | s) << 1);
  // Castling rights and the square of a pawn that may be taken in passing.
  const extras = c => { mix(REST + c.castle * 2); if (c.ep >= 0) mix(REST + 64 + c.ep * 2); };
  function number(c) { h1 = h2 = 0; for (const s of C.SQUARES) if (c.b[s]) man(c.b[s], s); extras(c); if (c.turn) mix(REST + 40); }
  function play(c, m) {
    const b = c.b, f = m & 127, t = m >> 7 & 127, p = b[f], us = p & 8, up = m >> 14 & 7, fl = m >> 17;
    extras(c); man(p, f); man(up ? up | us : p, t);
    if (fl & 4) man(1 | us ^ 8, t + (us ? 16 : -16)); else if (b[t]) man(b[t], t);
    if (fl & 8) { man(4 | us, t + 1); man(4 | us, t - 1); } else if (fl & 16) { man(4 | us, t - 2); man(4 | us, t + 1); }
    c.make(m); extras(c); mix(REST + 40);
  }
  const strong = c => { for (const s of C.SQUARES) { const p = c.b[s], t = p & 7; if (t > 1 && t < 6 && (p & 8) === c.turn) return true; } return false; };
  // Bring the most promising of the moves from `i` on to place `i`.
  function next(all, key, i) {
    let k = i;
    for (let j = i + 1; j < all.length; j++) if (key[j] > key[k]) k = j;
    const m = all[k], v = key[k];
    all[k] = all[i]; key[k] = key[i]; key[i] = v;
    return all[i] = m;
  }
  function settle(c, a, b, ply, deep) {
    if ((++nodes & 1023) === 0 && now() > deadline) stopped = true;
    if (stopped) return 0;
    const us = c.turn, board = c.b, chk = deep < 5 && c.inCheck();
    let best = -MATE + ply, legal = 0;
    if (!chk) { best = evaluate(c); if (best >= b) return best; if (best > a) a = best; }
    const all = c.pseudo(!chk), key = all.map(m => (VAL[board[m >> 7 & 127] & 7] || (m >> 17 & 1 ? 100 : 0)) * 10 - VAL[board[m & 127] & 7] + (m >> 14 & 7 ? 8000 : 0));
    for (let i = 0; i < all.length; i++) {
      const m = next(all, key, i);
      if (!chk) {
        const win = VAL[board[m >> 7 & 127] & 7] || 100, put = VAL[board[m & 127] & 7];
        if (!(m >> 14 & 7) && best + win + 180 < a) continue;
        if (put > win + 150 && c.attacked(m >> 7 & 127, us ^ 8)) continue;
      }
      c.make(m);
      if (c.attacked(c.kings[us >> 3], us ^ 8)) { c.undo(); continue; }
      legal++;
      const s = -settle(c, -b, -a, ply + 1, deep + 1);
      c.undo();
      if (stopped) return 0;
      if (s > best) best = s;
      if (s > a) a = s;
      if (a >= b) break;
    }
    return best;
  }
  function probe(c, depth, a, b, ply, pass) {
    if ((++nodes & 1023) === 0 && now() > deadline) stopped = true;
    if (stopped) return 0;
    if (c.half >= 100 || c.insufficient()) return 0;
    const us = c.turn, chk = c.inCheck();
    if (chk && ply < 18) depth++;
    if (depth <= 0) return settle(c, a, b, ply, 0);
    const n1 = h1, n2 = h2, at = n1 & ROOM - 1, from = a;
    let known = 0;
    if (mem.key[at] === n2 && mem.top[at] === n1) {
      known = mem.move[at];
      if (mem.depth[at] >= depth) {
        // A mate is remembered as so many moves from here, not from the start of the search.
        let s = mem.score[at]; const kind = mem.kind[at]; s = s > MATE - 1000 ? s - ply : s < 1000 - MATE ? s + ply : s;
        if (kind === 1 || (kind === 2 && s >= b) || (kind === 3 && s <= a)) return s;
      }
    }
    if (pass !== false && !chk && depth > 2 && b < MATE - 1000 && b > 1000 - MATE && evaluate(c) >= b && strong(c)) {
      const ep = c.ep;
      extras(c); c.turn ^= 8; c.ep = -1; extras(c); mix(REST + 40);
      const s = -probe(c, depth - 3, -b, 1 - b, ply + 1, false);
      c.turn ^= 8; c.ep = ep; h1 = n1; h2 = n2;
      if (stopped) return 0;
      if (s >= b) return b;
    }
    const board = c.b, hot = kill[ply], all = c.pseudo(), key = all.map(m => (m === known ? 1e8 : m >> 17 & 1 ? 1e7 + (VAL[board[m >> 7 & 127] & 7] || 100) * 10 - VAL[board[m & 127] & 7] : m === hot ? 9e6 : Math.min(8e6, past[m & 16383])) + (m >> 14 & 7 ? 5e6 : 0));
    let best = -MATE + ply, legal = 0, pick = 0;
    for (let i = 0; i < all.length; i++) {
      const m = next(all, key, i), calm = !(m >> 17 & 1) && !(m >> 14 & 7);
      play(c, m);
      if (c.attacked(c.kings[us >> 3], us ^ 8)) { c.undo(); h1 = n1; h2 = n2; continue; }
      const less = calm && legal > 2 && depth > 2 && !chk && !c.inCheck() ? legal > 9 ? 2 : 1 : 0;
      let s = -probe(c, depth - 1 - less, legal ? -a - 1 : -b, -a, ply + 1);
      if (legal && less && s > a && !stopped) s = -probe(c, depth - 1, -a - 1, -a, ply + 1);
      if (legal && s > a && s < b && !stopped) s = -probe(c, depth - 1, -b, -a, ply + 1);
      legal++;
      c.undo(); h1 = n1; h2 = n2;
      if (stopped) return 0;
      if (s > best) { best = s; pick = m; }
      if (s > a) a = s;
      if (a >= b) { if (calm) { kill[ply] = m; past[m & 16383] += depth * depth; } break; }
    }
    if (!legal) return chk ? -MATE + ply : 0;
    if (mem.key[at] !== n2 || mem.top[at] !== n1 || depth >= mem.depth[at]) {
      mem.key[at] = n2; mem.top[at] = n1; mem.depth[at] = depth; mem.move[at] = pick; mem.kind[at] = best >= b ? 2 : best > from ? 1 : 3;
      mem.score[at] = best > MATE - 1000 ? best + ply : best < 1000 - MATE ? best - ply : best;
    }
    return best;
  }
  // The best move, not counting `skip`, with its score and the depth that was finished.
  function* lead(c, skip, depth, ms, ply) {
    let moves = order(c, c.legal()).filter(m => m !== skip), out = { m: null, s: 0, d: 0 }, left = ms;
    if (!moves.length) { out.s = c.inCheck() ? -MATE + ply : 0; return out; }
    if (!mem) mem = { key: new Int32Array(ROOM), top: new Int32Array(ROOM), score: new Int32Array(ROOM), move: new Int32Array(ROOM), depth: new Int8Array(ROOM), kind: new Uint8Array(ROOM) };
    for (let d = 1; d <= depth; d++) {
      let a = -MATE * 2, pick = null;
      for (const m of moves) {
        let s, go = patience;
        for (;;) {
          const t = now();
          stopped = false; deadline = t + Math.min(left, go);
          number(c); play(c, m);
          s = -probe(c, d - 1, pick === null ? -MATE * 2 : -a - 1, pick === null ? MATE * 2 : -a, ply + 1);
          if (pick !== null && s > a && !stopped) s = -probe(c, d - 1, -MATE * 2, -a, ply + 1);
          c.undo();
          left -= now() - t;
          if (left <= 0) { stopped = false; return out; }
          if (!stopped) break;
          // Time for the page. Every round may last a little longer, up to a point; what was found so far is remembered, so it always gets somewhere.
          stopped = false; go = Math.min(go * 1.25, patience * 3);
          yield;
        }
        if (s > a) { a = s; pick = m; }
        yield;
      }
      out = { m: pick, s: a, d };
      moves = [pick, ...moves.filter(x => x !== pick)];
      // A mate is a mate, and a game that is a rook and a half up needs no closer look.
      if ((Math.abs(a) > MATE - 100 && d > 2) || (Math.abs(a) > 900 && d > 4)) break;
    }
    return out;
  }

  // How likely a position is to be won, from 0 to 100. A pawn matters a lot in an even game and hardly at all in a won one.
  const chance = s => s > MATE - 200 ? 100 : s < 200 - MATE ? 0 : 100 / (1 + Math.exp(-0.00368 * s));
  // The most the side to move can win by taking a piece of the other side. Pawns do not count: giving one up is no sacrifice.
  function risk(c) {
    let most = 0;
    for (const s of C.SQUARES) { const p = c.b[s], t = p & 7; if (p && (p & 8) !== c.turn && t > 1 && t < 6) most = Math.max(most, exchange(c, s)); }
    return most;
  }
  /* What was the move `m` worth? It is compared with the best move on the board and, if it was the best one, with the second best. All of that is
     done quickly first, and once more with care if the move looks like anything special. Returns the rating, or null for the great majority of
     moves that are simply fine.
       blunder, mistake  it throws away a large part of the chance to win. A game that is still won, or was lost already, is judged more mildly
       great             the one good move in a position where that mattered, and one that has to be found: not a piece left hanging, not a piece
                         stepping out of danger, not the only way out of check, and not what a first glance says anyway
       outstanding       a piece is truly offered, it works, nothing simpler would have done, and a short look says it fails. It has to come
                         after the opening and out of no book (`o.known`), so this stays the rarest thing in the game.
     A mark is only given when the search went deep enough to stand behind it. No mark at all is better than a wrong one.                     */
  function* grade(c, m, prevTo, o) {
    const to = m >> 7 & 127, cap = VAL[c.b[to] & 7], many = c.legal().length, ms = o.ms || 160;
    const out = { kind: null, best: m, s: 0, p: 0, depth: 0, reply: null, lost: 0, won: 0, mates: false, allows: false, missed: false };
    if (many < 2) return out;
    kill = []; past = new Int32Array(16384);
    // Was the piece simply running away? `hung` is what the other side could have won by taking it where it stood.
    const ep = c.ep; c.turn ^= 8; c.ep = -1;
    const hung = exchange(c, m & 127);
    c.turn ^= 8; c.ep = ep;
    c.make(m);
    const given = risk(c) - cap, kept = cap - exchange(c, to), over = !c.legal().length;
    c.undo();
    // `top` the best move, `p` what the played one is worth, `other` the best of the rest.
    function* look(depth, ms) {
      const top = yield* lead(c, null, depth, ms, 0);
      let p = top.s, best = top, reply = null;
      if (top.m !== m) {
        c.make(m);
        const r = yield* lead(c, null, Math.max(1, top.d - 1), ms * 2, 1);
        c.undo();
        p = -r.s; reply = r.m;
        if (p >= top.s) best = { m, s: p, d: top.d };
      }
      return { top: best, p, reply, drop: chance(best.s) - chance(p), other: top.m !== m ? top.s : null };
    }
    let v = yield* look(8, ms);
    const second = function* (ms) { if (v.other === null) v.other = (yield* lead(c, m, Math.max(1, v.top.d), ms, 0)).s; };
    if (v.drop < 3 && many > 3) yield* second(ms);
    const gap = () => v.other === null ? 0 : chance(v.p) - chance(v.other);
    // What somebody sees who only counts what can be taken next.
    const glance = function* () {
      let mine = 0, rest = -MATE;
      for (const x of c.legal()) {
        stopped = false; deadline = now() + 60;
        c.make(x); const s = -search(c, 1, -MATE * 2, MATE * 2, 1), late = stopped; c.undo(); stopped = false;
        if (late) return null;
        if (x === m) mine = s; else rest = Math.max(rest, s);
        yield;
      }
      return { mine, ahead: chance(mine) - chance(rest) };
    };
    // A position that is lost for good gets no marks, so it needs no closer look either.
    if (!over && chance(v.top.s) >= 8 && (v.drop >= 6 || (v.drop < 8 && (gap() >= 14 || given >= 200)))) {
      const deep = yield* look(12, o.deep || 1100);
      if (deep.top.d >= v.top.d) { v = deep; if (v.drop < 3 && many > 3) yield* second((o.deep || 1100) / 2); }
    }
    Object.assign(out, { best: v.top.m, s: v.top.s, p: v.p, depth: v.top.d });
    if (over) return out;
    const sure = v.top.d >= 5 || Math.abs(v.top.s) > MATE - 200, hopeless = chance(v.top.s) < 14, won = chance(v.p) >= 80;
    if (sure && !hopeless && (v.drop >= 20 || (v.drop >= (won ? 15 : 12) && !o.book))) {
      out.missed = v.top.s > MATE - 200; out.allows = v.p < 200 - MATE;
      // What it costs: the piece the best answer wins, or the one the better move would have won.
      if (v.reply !== null) { c.make(m); const t = v.reply >> 7 & 127, w = c.b[t] & 7; out.reply = v.reply; c.make(v.reply); if (w > 1 && VAL[w] - exchange(c, t) >= 200) out.lost = w; c.undo(); c.undo(); }
      const t = v.top.m >> 7 & 127, w = c.b[t] & 7;
      if (w > 1) { c.make(v.top.m); if (VAL[w] - exchange(c, t) >= 200) out.won = w; c.undo(); }
      // Without a piece or a mate to point at, the loss has to be clear.
      if (v.drop < 15 && !out.lost && !out.won && !out.allows && !out.missed) return out;
      // Losing a whole piece is a blunder, even when the position was poor already.
      out.kind = !won && (v.drop >= 20 || (v.drop >= 14 && (out.lost || out.allows))) ? 'blunder' : 'mistake';
      return out;
    }
    if (!sure || v.drop > 2 || many < 4 || v.other === null || (cap && to === prevTo)) return out;
    if (given >= 200 && !o.known && o.ply >= 16 && chance(v.p) >= 55 && v.other <= 300 && gap() >= 5) {
      const g = yield* glance();
      out.glance = g && g.mine;
      if (g && v.p - g.mine >= 180) { out.kind = 'outstanding'; return out; }
    }
    if (gap() >= 18 && chance(v.other) < 82 && chance(v.p) >= 45 && many >= (c.inCheck() ? 5 : 8) && !(cap && kept >= 200) && !o.book && !(hung >= 200 && v.p < MATE - 200 && v.p - v.other < hung + 150)) {
      const g = yield* glance();
      if (g && g.ahead < 12) { out.kind = 'great'; out.mates = v.p > MATE - 200; }
    }
    return out;
  }

  /* ------------------------------------------------------------------ Pokpong */

  // His six real games. He repeats what he played in these positions.
  const GAMES = [
    { side: 'w', w: 5, rival: 400, result: 'won', m: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6 Qf6 f3 bxc6 Nc3 Bg1 Rxg1 Qh4+ g3 Qxh2 Rg2 Qh5 g4 Qh3 Qd4 Qxg2 Bxg2 Rb8 Qxg7 f6 Qxh8 Kf7 Bh6 Rb4 Qg7+ Ke6 Qxg8+ Ke5 O-O-O d5 Rxd5+ cxd5 Qxd5#' },
    { side: 'b', w: 5, rival: 1000, result: 'won', m: 'e4 d5 exd5 Qxd5 Nc3 Qd8 d4 Nc6 Be3 e5 dxe5 Qxd1+ Rxd1 Nxe5 Bg5 Be7 Ne4 f5 Bb5+ c6 Nd6+ Bxd6 Rxd6 cxb5 Rd8+ Kf7 Be3 Nc6 Rxc8 Rxc8 a4 bxa4 Nh3 Nb4 Ng5+ Kg6 Ke2 Rxc2+ Kf1 Rxb2 Nxh7 Rb1+ Ke2 Rxh1 Bxa7 Nf6 Nxf6 gxf6 Bd4 Re8+ Kf3 Re4 Bb2 Rb1 Bc3 Rb3 g3 Rxc3+ Kg2 a3 h3 a2 f4 Re2+ Kf1 Rce3 h4 a1=Q#' },
    { side: 'w', w: 4, rival: 1600, result: 'lost', m: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Bb5+ Nbd7 Bxd7+ Bxd7 O-O e5 Nf5 Nxe4 Nc3 Bxf5 Nxe4 Bxe4 h4 Qxh4 g3 Qh1#' },
    { side: 'b', w: 4, rival: 1600, result: 'lost', m: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nc6 d5 Nb4 a3 Nxd5 Qxd5 Qxd5 Nxd5 Kd7 Bf4 Rb8 Bxc7 Ra8 Nf3 e6 Bb5#' },
    { side: 'w', w: 4, rival: 2000, result: 'lost', m: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 e5 Nxe5 Qe2 Qe7 Nf5 Qe6 g4 Nfxg4 Bh3 Qd5 O-O g6 Rd1 Qf3 Qxf3 Nxf3+ Kf1 gxf5 Nc3 Bc5 Bg5 Nxg5 Re1+ Ne3+ fxe3 Nxh3 e4 Rg8 exf5+ Kd8 Nd5 d6 Nf6 Rg1+ Ke2 Rxe1+ Rxe1 Bd4 Kd3 Bxf6 b4 Bxf5+ Kc4 Be5 Kd5 Be6+ Ke4 f5+ Kf3 Bd5+ Ke3 Bxa2 c4 Bxc4 b5 Kd7 Rc1 Bf4+ Kf3 Bd5+ Ke2 Re8+ Kf1 Bxc1 b6 Bd2 bxa7 Re1#' },
    { side: 'b', w: 4, rival: 3200, result: 'lost', m: 'e4 d5 exd5 Qxd5 Nc3 Qa5 Bc4 Nf6 Nf3 e6 O-O Bb4 d4 Bxc3 bxc3 O-O Qd3 Bd7 Re1 Qb6 Bg5 h6 Bxf6 gxf6 Rab1 Qa5 d5 exd5 Bxd5 c6 Qg6+ Kh8 Qxh6+ Kg8 Qg6+ Kh8 Qxf6+ Kg8 Qg6+ Kh8 Qh6+ Kg8 Ng5 Bf5 Re8 Rxe8 Bxf7#' }
  ];

  // Extra opening habits in the same spirit, for when opponents leave his usual paths.
  const HABITS = [
    ['w', 3, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3'],
    ['w', 2, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nf5 Qf6 Nc3'],
    ['w', 2, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4'],
    ['w', 2, 'e4 e5 Nf3 Nc6 d4 d6 Nc3'], ['w', 2, 'e4 e5 Nf3 Nc6 d4 Nxd4 Nxd4 exd4 Qxd4'],
    ['w', 2, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Qh4 Nc3'], ['w', 2, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 d6 Nc3 Nf6 f3'],
    ['w', 2, 'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3'], ['w', 2, 'e4 e5 Nf3 Nf6 d4 Nxe4 Nxe5'],
    ['w', 3, 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 d6 f3'], ['w', 2, 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 Nf5'],
    ['w', 2, 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3'], ['w', 3, 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 f3 e5 Nf5'],
    ['w', 3, 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 f3 Bg7 g4'], ['w', 2, 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 a6 Nc3'],
    ['w', 2, 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4'], ['w', 2, 'e4 d5 exd5 Nf6 Nc3'],
    ['w', 2, 'e4 e6 d4 d5 Nc3 Nf6 e5'], ['w', 2, 'e4 c6 d4 d5 Nc3 dxe4 Nxe4'], ['w', 2, 'e4 d6 d4 Nf6 Nc3 g6 f3'],
    ['w', 2, 'e4 g6 d4 Bg7 Nc3'], ['w', 2, 'e4 Nf6 Nc3'], ['w', 2, 'e4 Nc6 Nf3'], ['w', 1, 'e4 b6 d4 Bb7 Nc3'],
    ['b', 4, 'e4 d5 exd5 Qxd5 Nc3 Qa5 Nf3 Nc6'], ['b', 3, 'e4 d5 exd5 Qxd5 Nc3 Qd8 Nf3 Nc6'],
    ['b', 3, 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nc6 Nf3 Nf6'], ['b', 3, 'e4 d5 exd5 Qxd5 Nc3 Qd8 d4 Nc6 d5 Nb4'],
    ['b', 3, 'e4 d5 exd5 Qxd5 Nf3 Nc6'], ['b', 3, 'e4 d5 exd5 Qxd5 d4 Nc6'], ['b', 3, 'e4 d5 e5 Nc6 d4 f6'],
    ['b', 3, 'e4 d5 Nc3 d4 Nce2 Nc6'], ['b', 3, 'e4 d5 d3 dxe4 dxe4 Qxd1+'], ['b', 2, 'e4 d5 f3 dxe4 fxe4 e5'],
    ['b', 2, 'e4 d5 Nf3 dxe4 Ng5 Nf6'], ['b', 2, 'e4 d5 d4 dxe4 Nc3 Nf6'],
    ['b', 3, 'd4 d5 c4 Nc6 Nc3 Nf6'], ['b', 2, 'd4 d5 Nf3 Nc6'], ['b', 2, 'd4 d5 Bf4 Nc6'], ['b', 2, 'd4 d5 e3 Nc6'],
    ['b', 2, 'c4 e5 Nc3 Nc6'], ['b', 2, 'Nf3 d5 d4 Nc6'], ['b', 2, 'Nf3 d5 g3 Nc6'], ['b', 2, 'g3 d5'], ['b', 2, 'b3 e5 Bb2 Nc6'], ['b', 2, 'f4 d5'], ['b', 2, 'Nc3 d5']
  ];

  const book = new Map();
  function remember(side, weight, text) {
    const c = new C.Chess();
    for (const san of text.split(' ')) {
      const m = c.fromSan(san);
      if (m === null) throw new Error('Book line breaks at ' + san + ' in: ' + text);
      if ((c.turn ? 'b' : 'w') === side) {
        const k = c.key();
        if (!book.has(k)) book.set(k, new Map());
        const e = book.get(k);
        e.set(m, (e.get(m) || 0) + weight);
      }
      c.make(m);
    }
  }
  GAMES.forEach(g => remember(g.side, g.w, g.m));
  HABITS.forEach(h => remember(...h));

  const gauss = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283185 * rnd());

  // `sound(m)` says whether a remembered move still holds up. Some of his real games contain accidents he has learned from.
  function fromBook(c, rnd, sound) {
    const e = book.get(c.key());
    if (!e) return null;
    // Early moves are habit. Later ones are memories, and he sometimes forgets.
    if (c.full > 6 && rnd() > 0.8) return null;
    const good = [...e].filter(([m]) => sound(m));
    let total = 0;
    for (const [, w] of good) total += w;
    let r = rnd() * total;
    for (const [m, w] of good) if ((r -= w) < 0) return m;
    return null;
  }

  // Things Pokpong simply likes doing, in centipawns.
  function taste(c, m) {
    const us = c.turn, f = m & 127, t = m >> 7 & 127, fl = m >> 17, type = c.b[f] & 7, sq = C.name(t), n = c.full;
    const foe = c.kings[(us ^ 8) >> 3];
    const dist = s => Math.max(Math.abs((s & 7) - (foe & 7)), Math.abs((s >> 4) - (foe >> 4)));
    const rank = us ? 7 - (t >> 4) : t >> 4;
    let v = 0;
    if (type !== 1 && type !== 6) v += (dist(f) - dist(t)) * 5;
    if (!us) {
      if (type === 1 && n >= 3 && n <= 22) {
        if (sq === 'f3') v += 34; else if (sq === 'g4') v += 46; else if (sq === 'h4') v += 40;
        else if (sq === 'g5' || sq === 'h5' || sq === 'f5') v += 30; else if (sq === 'f4') v += 24;
      }
      if (type === 2) { if (sq === 'f5') v += 60; else if (sq === 'c3' && n < 15) v += 45; else if (sq === 'd5') v += 35; else if (rank >= 4) v += 15; }
      if (fl & 16) v += 45;
      if (fl & 8) v += 25;
    } else {
      if (type === 2) { if (sq === 'c6' && n < 15) v += 45; else if (sq === 'b4') v += 45; else if (sq === 'f6' && n < 12) v += 25; else if (rank >= 4) v += 12; }
      if (type === 4) {
        if (rank >= 6) v += 50;
        let open = true;
        for (let r = 0; r < 8 && open; r++) if ((c.b[r * 16 + (t & 7)] & 7) === 1) open = false;
        if (open) v += 22;
      }
      if (type === 5 && n < 8 && (sq === 'a5' || sq === 'd8')) v += 25;
      if (fl & 24) v += 15;
    }
    if (type === 1 && rank >= 3) {
      const d = us ? -16 : 16, enemy = 1 | (us ^ 8);
      let passed = true;
      for (let s = t + d; !(s & 0x88) && passed; s += d) for (const k of [-1, 0, 1]) if (!((s + k) & 0x88) && c.b[s + k] === enemy) passed = false;
      if (passed) v += (rank - 1) * (us ? 16 : 10);
    }
    c.make(m);
    if (c.inCheck()) v += us ? 25 : 35;
    c.undo();
    return v;
  }

  /* Picking a move. Pokpong plays at about 600, and not by making a wrong move on purpose now and then: he looks at the board the way a player
     of that strength does. For every move he weighs what it takes, what it risks and how much he likes it. The catch is the risk, because he only
     counts the dangers he notices. A pawn next to his piece he nearly always sees. A bishop at the far end of a long diagonal, a knight's jump or
     the quiet move that sets something up slips past him now and then, and whatever he has overlooked he overlooks for the whole turn.
     He does not look further ahead than "I take, you take back". Only when few pieces are left does he sit up and really calculate.
       eye    how likely he is to notice a danger       greed  how likely to notice that something can be taken
       net    how likely to see a mate that threatens him
       whim   how much is down to chance                likes  how much he follows his taste                                                  */
  const MOODS = {
    focused: { eye: 0.93, greed: 0.96, net: 0.85, whim: 30, likes: 1 },
    playful: { eye: 0.84, greed: 0.9, net: 0.6, whim: 46, likes: 1.25 },
    dreamy: { eye: 0.7, greed: 0.8, net: 0.35, whim: 62, likes: 1.5 }
  };
  // Pieces that are neither pawn nor king, in pawns, for one side.
  const army = (c, us) => { let v = 0; for (const s of C.SQUARES) { const p = c.b[s], t = p & 7; if (t > 1 && t < 6 && (p & 8) === us) v += VAL[t]; } return v; };
  const far = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 4) - (b >> 4)));
  // How easily the eye catches that the piece on `a` attacks `t`.
  const plain = (c, a, t) => { const k = c.b[a] & 7; return k === 1 ? 0.1 : k === 2 ? -0.06 : far(a, t) > 3 ? -0.12 : 0.02; };
  // `seen` counts earlier positions, so he does not shuffle a winning game into a draw. `last` is the square the other side just moved to: he always looks there.
  function* pokpong(c, rnd, o) {
    o = o || {};
    const legal = c.legal(), us = c.turn;
    if (legal.length === 1) return { m: legal[0], how: 'forced' };
    const r = rnd(), how = r < 0.3 ? 'focused' : r < 0.74 ? 'playful' : 'dreamy', M = MOODS[how];
    const mates = legal.filter(m => { c.make(m); const x = c.inCheck() && !c.legal().length; c.undo(); return x; });
    // The finish is what he plays for. He misses it about once in ten times.
    if (mates.length && rnd() < 0.9) return { m: mates[0], how: 'mate' };
    // One throw of the dice for each thing there is to notice, and it holds for the whole turn.
    const dice = new Map(), notice = (k, p) => { if (!dice.has(k)) dice.set(k, rnd()); return dice.get(k) < p; };
    /* What a move looks like to him. With `all` he overlooks nothing. */
    function look(m, all) {
      const f = m & 127, t = m >> 7 & 127, won = VAL[c.b[t] & 7] + (m >> 14 & 7 ? VAL[m >> 14 & 7] - 100 : 0) + (m >> 17 & 4 ? 100 : 0);
      let s = all || !won || t === o.last || notice(1 << 20 | f << 7 | t, M.greed + plain(c, f, t)) ? won : won * 0.2;
      c.make(m);
      // The worst thing the other side could take now, as far as he can see.
      let worst = 0; const done = new Set();
      for (const x of c.pseudo(true)) {
        const a = x & 127, q = x >> 7 & 127, v = c.b[q] & 7;
        if (done.has(q) || v === 6 || !v) continue;
        if (!all && !notice(a << 7 | q, M.eye + plain(c, a, q) + (q === t ? 0.09 : 0) + (v === 5 ? 0.06 : 0))) continue;
        done.add(q); worst = Math.max(worst, exchange(c, q));
      }
      s -= worst;
      for (const x of c.legal()) { c.make(x); const dead = c.inCheck() && !c.legal().length; c.undo(); if (dead && (all || notice(1 << 21 | x & 16383, M.net))) { s -= 5000; break; } }
      // Something to take next time is nice to have, and the pieces should stand well.
      c.turn ^= 8; const ep = c.ep; c.ep = -1; s += Math.min(330, risk(c)) * 0.13; c.ep = ep; c.turn ^= 8;
      s += (-evaluate(c) - base - won) * 0.4;
      if (!c.legal().length && !c.inCheck()) s = base > 0 ? -900 : 300;
      if (o.seen && base > 80 && o.seen.get(c.key())) s -= 160;
      c.undo();
      return s;
    }
    const base = evaluate(c), mine = army(c, us), theirs = army(c, us ^ 8);
    if (c.full < 14) {
      let best = -1e9; const worth = new Map();
      for (const m of legal) { const s = look(m, true); worth.set(m, s); best = Math.max(best, s); }
      const known = fromBook(c, rnd, m => worth.get(m) >= best - 130);
      if (known !== null) return { m: known, how: 'book' };
    }
    yield;
    let pick = legal[0], top = -1e9;
    const choose = (m, s) => { if (s > top) { top = s; pick = m; } };
    // Few pieces, clear lines: this is where he is at his sharpest. He sees his move, the answer and his next move.
    if (mine + theirs <= 2700 && rnd() < (mine + theirs <= 1400 ? 0.85 : 0.6)) {
      const lines = yield* rank(c, 3, o.ms || 450, 450), alone = !theirs && mine >= 500, king = us ? 8 >> 3 : 0;
      for (const l of lines) {
        if (l.s < lines[0].s - 60) break;
        let s = (l.s - lines[0].s) * 0.8 + taste(c, l.m) * (alone ? 0.2 : 0.7) + gauss(rnd) * (alone ? 6 : 24);
        c.make(l.m);
        // Alone against his pieces, a king is driven to the edge, and his own king comes along to help.
        if (alone) { const k = c.kings[(us ^ 8) >> 3], box = Math.max(Math.abs((k & 7) - 3.5), Math.abs((k >> 4) - 3.5)); let room = 0; for (const x of c.legal()) if ((x & 127) === k) room++; s += box * 22 - room * 9 - far(k, c.kings[king]) * 12; }
        if (o.seen && base > 80 && o.seen.get(c.key())) s -= 160;
        c.undo();
        choose(l.m, s);
      }
      return { m: pick, how: 'sharp' };
    }
    for (const m of legal) { choose(m, look(m, false) + taste(c, m) * M.likes + gauss(rnd) * M.whim); yield; }
    return { m: pick, how };
  }

  return { rush(ms) { patience = ms; }, evaluate, rank, analyse, seek, bestMove, exchange, weigh, assess, grade, chance, pokpong, finish, GAMES, HABITS, book, MATE, VAL };
}

/* Runs the engine in a worker, or on the page itself where workers are not allowed. */
const Brain = (() => {
  function handlers(C, E) {
    const setup = d => {
      const g = new C.Game(d.start);
      for (const u of d.moves) g.playUci(u);
      return g;
    };
    // Each job is a generator; see rank() above.
    return {
      // Judge the last move that was played.
      *judge(d) {
        const g = setup(d);
        if (!g.moves.length) return { great: false };
        const last = g.undo(), prev = g.moves[g.moves.length - 1];
        return yield* E.weigh(g.pos, last.m, prev ? prev.to : -1, d.ms);
      },
      *pokpong(d) {
        const g = setup(d), seen = new Map(), last = g.moves[g.moves.length - 1];
        for (const k of g.keys) seen.set(k, (seen.get(k) || 0) + 1);
        const r = yield* E.pokpong(g.pos, Math.random, { seen, last: last ? last.to : -1, ms: d.ms });
        return { uci: C.uci(r.m), how: r.how };
      },
      *hint(d) {
        const r = yield* E.seek(setup(d).pos, 6, d.ms || 600);
        return { uci: r.m === null ? null : C.uci(r.m), s: r.s };
      },
      // Rate the last move that was played.
      *grade(d) {
        const g = setup(d), last = g.undo(), prev = g.moves[g.moves.length - 1];
        const r = yield* E.grade(g.pos, last.m, prev ? prev.to : -1, d), name = m => { const u = C.uci(m), san = g.playUci(u).san; g.undo(); return [u, san]; };
        [r.best, r.bestSan] = name(r.best);
        if (r.reply !== null) { g.play(last.m); [r.reply, r.replySan] = name(r.reply); }
        return r;
      }
    };
  }
  let worker = null, local = null, id = 0, url = null;
  const waiting = new Map();
  // One job at a time, in slices short enough to leave every frame free for the pieces that are moving.
  let chain = Promise.resolve();
  const runLocal = (type, data) => {
    if (!local) { const E = EngineCore(CC); E.rush(9); local = handlers(CC, E); }
    // Nothing moves while a game is gone over, so that may take a bigger share of every frame, and it starts at once.
    const busy = type === 'grade';
    return chain = chain.then(() => new Promise(done => {
      const job = local[type](data);
      const slice = () => {
        const t = performance.now();
        let r;
        do r = job.next(); while (!r.done && performance.now() - t < (busy ? 9 : 6));
        r.done ? done(r.value) : setTimeout(slice, busy ? 0 : 4);
      };
      setTimeout(slice, busy ? 0 : 60);
    }));
  };
  try {
    const src = `const CC=(${ChessCore})();const H=(${handlers})(CC,(${EngineCore})(CC));` +
      'onmessage=e=>{const{id,type,data}=e.data,job=H[type](data);let r;do r=job.next();while(!r.done);postMessage({id,out:r.value})}';
    url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    worker = new Worker(url);
    worker.onmessage = e => { const w = waiting.get(e.data.id); waiting.delete(e.data.id); if (w) w.done(e.data.out); };
    worker.onerror = () => {
      worker = null;
      for (const w of waiting.values()) runLocal(w.type, w.data).then(w.done);
      waiting.clear();
    };
  } catch (e) { worker = null; }
  return {
    ask(type, data) {
      if (!worker) return runLocal(type, data);
      return new Promise(done => { waiting.set(++id, { done, type, data }); worker.postMessage({ id, type, data }); });
    },
    /* Many questions at once, shared out among a few helpers that are sent home afterwards, so Pokpong himself stays free to play. The last one
       comes first: a game is gone over backwards, because what is known about a position helps with the one before it.
       `tell(i, answer)` is called as the answers come in, in any order; nothing more is asked once `alive()` says no. */
    async many(type, jobs, tell, alive) {
      let next = 0;
      const lane = async ask => { while (next < jobs.length && alive()) { const i = jobs.length - 1 - next++, r = await ask(type, jobs[i]); if (alive()) tell(i, r); } };
      if (!worker) return lane(runLocal);
      const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1, jobs.length));
      await Promise.all(Array.from({ length: n }, async () => {
        let w = null;
        const ask = (t, data) => new Promise(done => {
          if (!w) { runLocal(t, data).then(done); return; }
          w.onmessage = e => done(e.data.out);
          w.onerror = () => { w = null; runLocal(t, data).then(done); };
          w.postMessage({ id: 0, type: t, data });
        });
        try { w = new Worker(url); } catch (e) { w = null; }
        await lane(ask);
        if (w) w.terminate();
      }));
    },
    get threaded() { return !!worker; }
  };
})();
