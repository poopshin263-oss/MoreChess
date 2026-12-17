/* Search, move judging, and the bots, Pokpong, Hobbes and Shin.
   Also a self-contained factory: the page turns it into text and runs it in a Web Worker. */
/* The real games each of them learned chess from. They know these by heart. Nothing on the site shows them: they are his secret. */
const BOT_GAMES = {
  pokpong: [
    { side: 'w', w: 5, rival: 400, result: 'won', m: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6 Qf6 f3 bxc6 Nc3 Bg1 Rxg1 Qh4+ g3 Qxh2 Rg2 Qh5 g4 Qh3 Qd4 Qxg2 Bxg2 Rb8 Qxg7 f6 Qxh8 Kf7 Bh6 Rb4 Qg7+ Ke6 Qxg8+ Ke5 O-O-O d5 Rxd5+ cxd5 Qxd5#' },
    { side: 'b', w: 5, rival: 1000, result: 'won', m: 'e4 d5 exd5 Qxd5 Nc3 Qd8 d4 Nc6 Be3 e5 dxe5 Qxd1+ Rxd1 Nxe5 Bg5 Be7 Ne4 f5 Bb5+ c6 Nd6+ Bxd6 Rxd6 cxb5 Rd8+ Kf7 Be3 Nc6 Rxc8 Rxc8 a4 bxa4 Nh3 Nb4 Ng5+ Kg6 Ke2 Rxc2+ Kf1 Rxb2 Nxh7 Rb1+ Ke2 Rxh1 Bxa7 Nf6 Nxf6 gxf6 Bd4 Re8+ Kf3 Re4 Bb2 Rb1 Bc3 Rb3 g3 Rxc3+ Kg2 a3 h3 a2 f4 Re2+ Kf1 Rce3 h4 a1=Q#' },
    { side: 'w', w: 4, rival: 1600, result: 'lost', m: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Bb5+ Nbd7 Bxd7+ Bxd7 O-O e5 Nf5 Nxe4 Nc3 Bxf5 Nxe4 Bxe4 h4 Qxh4 g3 Qh1#' },
    { side: 'b', w: 4, rival: 1600, result: 'lost', m: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nc6 d5 Nb4 a3 Nxd5 Qxd5 Qxd5 Nxd5 Kd7 Bf4 Rb8 Bxc7 Ra8 Nf3 e6 Bb5#' },
    { side: 'w', w: 4, rival: 2000, result: 'lost', m: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 e5 Nxe5 Qe2 Qe7 Nf5 Qe6 g4 Nfxg4 Bh3 Qd5 O-O g6 Rd1 Qf3 Qxf3 Nxf3+ Kf1 gxf5 Nc3 Bc5 Bg5 Nxg5 Re1+ Ne3+ fxe3 Nxh3 e4 Rg8 exf5+ Kd8 Nd5 d6 Nf6 Rg1+ Ke2 Rxe1+ Rxe1 Bd4 Kd3 Bxf6 b4 Bxf5+ Kc4 Be5 Kd5 Be6+ Ke4 f5+ Kf3 Bd5+ Ke3 Bxa2 c4 Bxc4 b5 Kd7 Rc1 Bf4+ Kf3 Bd5+ Ke2 Re8+ Kf1 Bxc1 b6 Bd2 bxa7 Re1#' },
    { side: 'b', w: 4, rival: 3200, result: 'lost', m: 'e4 d5 exd5 Qxd5 Nc3 Qa5 Bc4 Nf6 Nf3 e6 O-O Bb4 d4 Bxc3 bxc3 O-O Qd3 Bd7 Re1 Qb6 Bg5 h6 Bxf6 gxf6 Rab1 Qa5 d5 exd5 Bxd5 c6 Qg6+ Kh8 Qxh6+ Kg8 Qg6+ Kh8 Qxf6+ Kg8 Qg6+ Kh8 Qh6+ Kg8 Ng5 Bf5 Re8 Rxe8 Bxf7#' }
  ],
  hobbes: [
    { side: 'w', w: 5, rival: 400, result: 'won', m: 'd4 Nf6 Bf4 c5 c3 Ne4 e3 g5 Bg3 Nxg3 hxg3 Bg7 Nf3 Kf8 Nxg5 a6 Bd3 Rg8 Rxh7 d5 Qh5 Qe8 Qf3 b5 Bf5 Bxf5 Qxf5 e5 dxe5 d4 cxd4 Ra7 e6 f6 e4 Re7 d5 Nd7 d6 Ne5 Nc3 Nd3+ Kf1 Qa8 dxe7+ Kxe7 Nd5+ Qxd5 Qxd5 fxg5 Qd7+ Kf6 Qxd3 Kxe6 Qd5+ Ke7 Qxg8 Kd6 Qxg7 c4 Rd1+ Kc5 Qe5+ Kb4 a3+ Ka4 Ra7 a5 Rxa5+ Kxa5 Qc7+ Ka4 Qa7+ Kb3 Qa5 Kxb2 Qb4+ Kc2 Qb1+ Kc3 Qa1+ Kc2 a4 Kb3 Rb1+ Kc2 axb5 Kd3 Qa3+ Kxe4 b6 Kd5 b7 c3 Qxc3 g4 Rd1+ Ke6 Qe3+ Kf7 Rd7+ Kg6 Rd6+ Kf7 Qe6+ Kg7 Rd7+ Kf8 Qe8+ Kxe8 b8=Q+ Kxd7 Qb4 Kc7 Qxg4 Kb7 Qe6 Kc7 g4 Kb7 g5 Kc7 g6 Kd8 g7 Kc7 g8=Q Kb7 Qgc8+ Ka7 Qea6#' },
    { side: 'b', w: 5, rival: 1000, result: 'won', m: 'Nf3 d5 g3 Nf6 Bg2 e6 O-O Bd6 d3 Nbd7 h3 c6 e4 e5 Nh4 Qe7 exd5 cxd5 Nf5 Qe6 Nxd6+ Qxd6 Nc3 h5 Be3 d4 Ne4 Nxe4 dxe4 h4 Bg5 hxg3 fxg3 Qg6 h4 Nf6 Rxf6 gxf6 Qd2 fxg5 Qxg5 Qxg5 hxg5 Rg8 Kf2 Rxg5 c3 dxc3 bxc3 Be6 Kg1 Rc8 a3 Rxc3 Bf1 Rcxg3+ Kf2 R3g4 Bh3 Rf4+ Ke2 Bxh3 Re1 Rxe4+ Kd2 Rxe1 Kxe1 Rg4 Ke2 Ra4 Kf2 Rxa3 Ke2 Bf1+ Kxf1 Rc3 Kg2 Rc6 Kh2 Rg6 Kh3 b6 Kh2 b5 Kh3 b4 Kh2 b3 Kh1 b2 Kh2 b1=Q Kh3 Qc1 Kh4 Qh6#' },
    { side: 'w', w: 5, rival: 1600, result: 'won', m: 'd4 Nf6 Bf4 e6 e3 Nd5 Bg3 c5 c4 Nf6 Nf3 Qb6 Qc2 Nc6 Nc3 cxd4 exd4 Nxd4 Nxd4 Qxd4 Nb5 Bb4+ Ke2 Qc5 Nc7+ Kf8 Nxa8 b5 Rd1 Ne8 a3 Ba5 b4 Qh5+ Ke1 Bd8 cxb5 Bb7 Rxd7 Qg6 Rxb7 Qxc2 Rb8 Qb1+ Ke2 Qb2+ Kd3 Bf6 Bd6+ Be7 Nc7 Qxa3+ Kc2 Qa2+ Kc1 Qa1+ Kc2 Qa4+ Kb2 g5 Rxe8+ Kg7 Be5+ Kh6 Bxh8 Bxb4 Bc4 Bd6 Bxe6 fxe6 Rxe6+ Kh5 h3 Bxc7 g4+ Qxg4 hxg4+ Kxg4 Re7 Bb8 Rhxh7 Kf3 Bd4 Bf4 Bxa7 Bd6 Ref7+ Ke4 Rhg7 Be5+ Kb3 Bxg7 Rxg7 Kf4 Be3+ Kf3 Bxg5 Kxf2 Be3+ Kxe3 Rc7 Kd4 Rc6 Ke4 Rc4+ Ke5 b6 Kd5 b7 Ke6 b8=Q Kd5 Rc7 Ke4 Qd8 Kf3 Re7 Kg2 Qf8 Kg3 Rg7+ Kh4 Qh8#' },
    { side: 'b', w: 4, rival: 1600, result: 'lost', m: 'e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 d5 Nce7 Bxd7+ Qxd7 O-O Nf6 Nc3 h5 Bg5 Ng4 h3 f6 Bh4 g5 Bg3 h4 Bh2 Bg7 hxg4 h3 Bg3 Qxg4 Nh2 Qh5 Qxh5+ Rxh5 Ng4 f5 exf5 Nxf5 Ne3 Nxg3 fxg3 h2+ Kh1 O-O-O Rf7 Bh8 g4 Rh4 Nf5 Rxg4 Rd1 e4 Re1 Bxc3 bxc3 Rh8 c4 Rxg2 Kxg2 h1=Q+ Rxh1 Rxh1 Kxh1 e3' },
    { side: 'w', w: 4, rival: 2000, result: 'lost', m: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 Qb6 Ngf3 Qxb2 Bd3 Qxc3 Rc1 Qxd3 Rxc5 e6 Ra5 Bb4 Qa4 Bxa5 Ne5 Qxd2+ Kf1 Qe1#' },
    { side: 'b', w: 4, rival: 3200, result: 'lost', m: 'e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O Bg5 c6 Qf3 Bd6 Rfe1 h6 Bxf6 Qxf6 Qxf6 gxf6 Ne2 c5 c4 Rb8 cxd5 Rxb2 Reb1 Rb4 a3 Ra4 f4 c4 Nc3 Ra5 Be2 Bxf4 Rb4 Be5 Rxc4 Ba6 Rg4+ Kh7 Bxa6 Rxa6 Rc4 Rb8 a4 Rb3 Rc1 Bxc3 R4xc3 Rb4 Rd3 Raxa4 d6 Rb8 d7 Rd8 Rc8 Ra1+ Kf2 Ra2+ Kf3 Ra3 Rxa3 Rxd7 Ra8 f5 R8xa7 Rd6 R3a6 Rd3+ Ke2 Rd8 Rxf7+ Kg8 Rb7 Re8+ Kf3 Rd8 Rg6+ Kh8 Rxh6+ Kg8 Ra6 Rd3+ Kf4 Rd4+ Kxf5 Rd5+ Kg6 Rd8 g4 Kf8 g5 Kg8 h4 Kf8 Kh7 Ke8 Re6+ Kf8 Rf6+ Ke8 g6 Rd3 Rf8+ Kxf8 g7+ Ke8 g8=Q#' }
  ],
  // Shin plays too strangely for six games to say much. This is the one that shows him best: the poisoned pawn on c3.
  shin: [
    { side: 'w', w: 5, rival: null, result: 'won', m: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 h6 Nf3 Nf6 Nxf6+ exf6 Bc4 c5 O-O cxd4 c3 dxc3 Bxf7+ Ke7 Re1+ Kxf7 Qxd8' }
  ]
};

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
     and hopeless captures are left out. It sees three or four moves deeper than the other one in the same time. The bots never use it: they play
     the way they were taught. */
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
  /* A piece that is truly offered: the other side may take it, by a legal move, and comes out ahead on that square: a piece for two pawns, or a rook for a bishop, is enough. Two pieces
     left standing at once count for more than one: the second for half. And it has to be somebody's choice: some other move must have given away clearly less. If every other move
     would have lost as much, nothing was offered, it was simply lost. Says how much is offered, or 0. */
  function given(c, x, pawns) {
    const got = VAL[c.b[x >> 7 & 127] & 7];
    let most = 0, next = 0;
    c.make(x);
    for (const s of new Set(c.legal().map(r => r >> 7 & 127))) {
      const t = c.b[s] & 7;
      if (pawns ? t !== 1 : t < 2 || t > 5) continue;
      const e = exchange(c, s);
      if (e > most) { next = most; most = e; } else if (e > next) next = e;
    }
    c.undo();
    return (pawns ? most : most + next / 2) - got;
  }
  function offer(c, m) {
    const v = given(c, m);
    if (v < 110) return 0;
    for (const x of c.legal()) if (x !== m && given(c, x) <= v - 110) return v;
    return 0;
  }
  // The same for a pawn: one of the mover's pawns can be won now, and some other move would have kept them all.
  function gift(c, m) {
    const v = given(c, m, true);
    if (v < 90) return 0;
    for (const x of c.legal()) if (x !== m && given(c, x, true) < 50) return v;
    return 0;
  }
  // A pawn that nothing can stop on its way to the last row any more: no pawn of the other side stands in front of it or beside its path.
  function free(c, s) {
    const p = c.b[s], d = p & 8 ? -16 : 16, enemy = 1 | ((p & 8) ^ 8);
    for (let t = s + d; !(t & 0x88); t += d) if (c.b[t] === enemy || (!((t - 1) & 0x88) && c.b[t - 1] === enemy) || (!((t + 1) & 0x88) && c.b[t + 1] === enemy)) return false;
    return true;
  }
  // Does a pawn move push a passed pawn deep into the other half, make one there, or break through on the sixth row?
  function runs(c, m) {
    if ((c.b[m & 127] & 7) !== 1) return false;
    const us = c.turn, row = s => us ? 7 - (s >> 4) : s >> 4, deep = s => row(s) >= 4;
    if (row(m >> 7 & 127) >= 5) return true;
    const before = new Set(C.SQUARES.filter(s => c.b[s] === (1 | us) && free(c, s)));
    c.make(m);
    const yes = C.SQUARES.some(s => c.b[s] === (1 | us) && deep(s) && free(c, s) && (s === (m >> 7 & 127) || !before.has(s)));
    c.undo();
    return yes;
  }
  /* Could the side that has just moved mate at once if it were its turn again? Not asked when its move gives check. */
  function mates(c) {
    if (c.inCheck()) return false;
    const ep = c.ep; c.turn ^= 8; c.ep = -1;
    let found = false;
    for (const x of c.legal()) { c.make(x); found = c.inCheck() && !c.legal().length; c.undo(); if (found) break; }
    c.turn ^= 8; c.ep = ep;
    return found;
  }
  /* A counter-attack, or "danger levels": after the move a piece of the mover's, not the one that moved, can still be won on its square, and the move makes a
     real threat (something would be won) against a piece on the other side that is worth at least as much and was not under attack before. Like leaving a
     rook hanging to go after the other queen. It may be the best move, and even great, but it is never brilliant: the other side simply has to choose. */
  function counter(c, m) {
    const us = c.turn, to = m >> 7 & 127, aimed = () => { const o = new Set(); for (const x of c.legal()) { const t = c.b[x >> 7 & 127] & 7; if (t > 1 && t < 6) o.add(x >> 7 & 127); } return o; };
    const before = aimed();
    let loose = 0;
    c.make(m);
    for (const s of C.SQUARES) { const p = c.b[s], t = p & 7; if (s !== to && t > 1 && t < 6 && (p & 8) === us && exchange(c, s) > 0) loose = Math.max(loose, VAL[t]); }
    let found = false;
    if (loose) {
      const ep = c.ep; c.turn ^= 8; c.ep = -1;
      for (const x of c.legal()) { const s = x >> 7 & 127, t = c.b[s] & 7; if (t > 1 && t < 6 && VAL[t] >= loose - 60 && !before.has(s) && exchange(c, s) > 0) { found = true; break; } }
      c.turn ^= 8; c.ep = ep;
    }
    c.undo();
    return found;
  }
  /* The square of the most valuable piece of the mover's that the other side can win once `m` is played, if that wins at least `min` more than `m` took. */
  function bait(c, m, min) {
    const us = c.turn, got = VAL[c.b[m >> 7 & 127] & 7];
    let most = 0, at = -1;
    c.make(m);
    for (const s of C.SQUARES) { const p = c.b[s], t = p & 7; if (p && (p & 8) === us && t > 1 && t < 6) { const e = exchange(c, s); if (e > most) { most = e; at = s; } } }
    c.undo();
    return at >= 0 && most - got >= min ? at : -1;
  }
  // The safe squares a piece standing on `s` has, for the side to move: where it does not simply lose more than it takes.
  function exits(c, s) {
    const out = [];
    for (const x of c.legal()) { if ((x & 127) !== s) continue; const d = x >> 7 & 127, took = VAL[c.b[d] & 7]; c.make(x); if (exchange(c, d) - took <= 50) out.push(d); c.undo(); }
    return out;
  }
  const behind = (p, from, to) => p & 8 ? (to >> 4) > (from >> 4) : (to >> 4) < (from >> 4);
  /* Does the move chase a piece of the other side back? It now attacks that piece for real, and every square the piece can safely go to lies behind it. */
  function kick(c, m) {
    const to = m >> 7 & 127;
    c.make(m);
    const ep = c.ep; c.turn ^= 8; c.ep = -1;
    const hit = [...new Set(c.legal().filter(x => (x & 127) === to).map(x => x >> 7 & 127))].filter(s => { const t = c.b[s] & 7; return t > 1 && t < 6 && exchange(c, s) > 0; });
    c.turn ^= 8; c.ep = ep;
    const yes = hit.some(s => { const d = exits(c, s); return d.length > 0 && d.every(t => behind(c.b[s], s, t)); });
    c.undo();
    return yes;
  }
  // Does the move take a piece that stood attacked back, to one of at least two squares where it would be safe?
  function retreat(c, m) {
    const from = m & 127, to = m >> 7 & 127, p = c.b[from], t = p & 7;
    if (t < 2 || t > 5 || c.b[to] || !behind(p, from, to)) return false;
    const ep = c.ep; c.turn ^= 8; c.ep = -1; const hung = exchange(c, from); c.turn ^= 8; c.ep = ep;
    return hung > 0 && exits(c, from).length >= 2;
  }
  // A rook lift: a rook goes straight up from its first two rows to the third or the fourth, to swing across from there.
  function lift(c, m) {
    const from = m & 127, to = m >> 7 & 127, p = c.b[from];
    if ((p & 7) !== 4 || c.b[to] || (from & 15) !== (to & 15)) return false;
    const row = s => p & 8 ? 7 - (s >> 4) : s >> 4;
    return row(from) <= 1 && row(to) >= 2 && row(to) <= 3;
  }
  /* What can be known about move `m` without a search: how much it offers (see offer), whether it also threatens mate in one, and, for a pawn that becomes
     less than a queen, the queen move from the same square and whether that one would have been stalemate. Also whether it gives a pawn instead (`pawn`),
     whether that pawn is a runner (see runs), how many other captures did not simply lose what took (`alt`), and the biggest piece such a capture would have
     taken instead (`big`, the move, or null), and whether it is a counter-attack (`counter`, see counter). */
  /* Does the move trap the other queen? She is under attack once it is played, and whatever the other side does next, the queen is lost for less than she is
     worth: every square she can go to is covered, and nothing else saves her. */
  function cage(c, m) {
    const us = c.turn, them = us ^ 8;
    c.make(m);
    let at = -1;
    for (const s of C.SQUARES) if (c.b[s] === (5 | them)) { at = s; break; }
    let caught = at >= 0 && c.attacked(at, us);
    if (caught) for (const x of c.legal()) {
      const from = x & 127, to = x >> 7 & 127, got = VAL[c.b[to] & 7] || 0;
      c.make(x);
      // Where the queen stands after this answer, and what taking her there would win.
      const q = from === at ? to : at, lose = c.b[q] === (5 | them) ? exchange(c, q) - (from === at ? got : 0) : 0;
      c.undo();
      if (lose < 400) { caught = false; break; }
    }
    c.undo();
    return caught;
  }
  function facts(c, m) {
    const given = offer(c, m), pr = m >> 14 & 7, legal = c.legal(), worth = x => VAL[c.b[x >> 7 & 127] & 7];
    let threat = false, queen = null, stale = false;
    if (given) { c.make(m); threat = mates(c); c.undo(); }
    if (pr && pr < 5) {
      queen = legal.find(x => (x & 16383) === (m & 16383) && (x >> 14 & 7) === 5);
      if (queen === undefined) queen = null; else { c.make(queen); stale = !c.legal().length && !c.inCheck(); c.undo(); }
    }
    // Captures that keep at least as much as they give.
    const fair = legal.filter(x => { if (x === m || !c.b[x >> 7 & 127]) return false; const w = worth(x); c.make(x); const k = w - exchange(c, x >> 7 & 127); c.undo(); return k >= 0; });
    const pawn = given ? 0 : gift(c, m), big = fair.filter(x => worth(x) > worth(m)).sort((x, y) => worth(y) - worth(x));
    // A piece that could simply have been taken, and was left standing: the best capture that wins at least a minor piece for nothing.
    let free = null, most = 249;
    if (!c.b[m >> 7 & 127]) for (const x of fair) { const w = worth(x); c.make(x); const k = w - exchange(c, x >> 7 & 127); c.undo(); if (k > most) { most = k; free = x; } }
    // A capture of a piece worth about as much as the one that takes is a trade, not a sacrifice, even when the taker can be taken back.
    const mover = VAL[c.b[m & 127] & 7], took = VAL[c.b[m >> 7 & 127] & 7], trade = took >= 300 && mover <= took + 60;
    // Which piece is offered, and whether it was standing offered already before the move (it did not move, and could be taken then too).
    const at = given ? bait(c, m, 0) : -1, prize = at < 0 ? 0 : at === (m >> 7 & 127) ? mover : VAL[c.b[at] & 7];
    let stay = false;
    if (at >= 0 && at !== (m >> 7 & 127)) { const ep = c.ep; c.turn ^= 8; c.ep = -1; stay = exchange(c, at) > 0; c.turn ^= 8; c.ep = ep; }
    c.make(m); const checks = c.inCheck(); c.undo();
    return { given, threat, queen, stale, pawn, passer: !!pawn && runs(c, m), alt: fair.length, big: big.length ? big[0] : null, counter: counter(c, m), cage: cage(c, m), free,
      trade, took, bait: at, prize, stay, checks, kick: kick(c, m), back: retreat(c, m), lift: lift(c, m) };
  }
  /* Is a move brilliant? Asked once the search has said what it is worth (`p`), what the best move is worth (`best`), how much worse it is than that (`fall`, in
     chances to win), what the best of the other moves is worth (`other`), what a queen would have been worth instead of a smaller piece (`queen`, or null) and
     whether the best answer takes the piece that was offered (`taken`). `f` is from facts(). `ease` is 1 for a first, quick look, which only says where to look
     again, and 0 for the real answer. Gives the reason, or ''.
       under        a pawn becomes a knight, a bishop or a rook, and that does more than a queen would, or the queen would have been stalemate
       sacrifice    a piece or an exchange is truly offered, the move is the best one or close to it, the player stands about level or better after it and was
                    not winning easily without it. A piece that is only left hanging while mate in one is threatened is not given: the other side answers
                    the threat instead of taking, and the piece simply goes home. A sacrifice that mates by force is always one.
       gambit       the move of a gambit from the books that gives a piece away (`o.gambit`, see GAMBITS in names.js), as long as it is no mistake
       passer       a pawn given up to push a passed pawn through, when nothing else wins
     A pawn on its own is never brilliant: a gambit pawn or a pawn sacrifice is great at most, see great(). Nor is the sacrifice of a famous trap that every
     book teaches (`o.plain`, see PLAIN_TRAPS in names.js): that one is great too. A mate that takes longer than one that was there is never brilliant.
     Some sacrifices look like one and are not; they are great at most, see capped():
       danger   a counter-attack (`f.counter`): a piece is left hanging, but the move threatens one of the other side's that is worth as much or more
       trade    the move takes a piece worth about as much as the one that takes it: a piece for a piece
       press    the piece on offer was offered already, and this move is a check: the attack goes on, the other side has to answer it
       resac    a second piece is thrown in right after another one (`o.sacked`: the square and the worth of what the player's last move offered, like
                10. Bxf7+ right after 9. Bxf4 in the Vienna). With a move in between, a new sacrifice can be brilliant again (13. Bg5+ there). The first sacrifice is the brilliant one. The second one is brilliant too only now and then: when it mates by force where nothing
                else does; when it is quiet, no check and taking a pawn at most, and nothing else comes close; or when it offers far more than anything
                before it, like the queen after a knight (Fischer's 17... Be6 in the Game of the Century). Leaving the same piece hanging once more is no second sacrifice: that is the first one, carried on.            */
  function sac(v, f, o, ease) {
    const mate = v.p > MATE - 200;
    if (v.best > MATE - 200 && v.best - v.p > 4) return ['', ''];
    if (o.gambit && f.given && !o.plain && v.fall < 12 && chance(v.p) >= 33 - ease * 5) return [f.counter ? '' : 'gambit', f.counter ? 'danger' : ''];
    if (v.fall > 5 + ease * 3 || chance(v.p) < 40 - ease * 5) return ['', ''];
    if (f.queen !== null && v.queen !== null && (chance(v.p) - chance(v.queen) >= 4 - ease * 2 || (mate && v.queen < MATE - 200))) return ['under', ''];
    if (o.plain) return ['', ''];
    let why = '';
    if (f.given && (mate || (v.other !== null && v.other <= 600 + ease * 100 && !(f.threat && !v.taken)))) why = 'sacrifice';
    else if (f.passer && v.other !== null && chance(v.p) - chance(v.other) >= 18 - ease * 4 && chance(v.p) >= 65 - ease * 5) why = 'passer';
    if (!why) return ['', ''];
    // The rare second brilliant: one that mates by force where nothing else does, or a quiet one, no check and taking a pawn at most, where nothing else comes close.
    const far = (mate && v.other !== null && v.other < MATE - 200) || (!f.checks && f.took < 300 && (v.other === null || chance(v.p) - chance(v.other) >= 25));
    const was = o.sacked || [], again = f.bait >= 0 && was.length && !was.some(x => x[0] === f.bait) && !far && f.prize < Math.max(...was.map(x => x[1])) + 300;
    const cap = f.counter ? 'danger' : f.trade ? 'trade' : f.stay && f.checks ? 'press' : again ? 'resac' : '';
    return [cap ? '' : why, cap];
  }
  const brilliant = (v, f, o, ease) => sac(v, f, o, ease)[0];
  // The reason a move that looks like a brilliant sacrifice is not one, or ''. See above.
  const capped = (v, f, o, ease) => sac(v, f, o, ease)[1];
  /* Is a move great? Asked about a move that was not brilliant, with what it is worth (`p`) and what the best of the other moves is worth (`other`), in hundredths of
     a pawn for the player, and `s`: how much worse than the best move it is (`fall`, in chances to win), `f` from facts(), and what the search adds: `hidden` (false
     if a first glance finds it), `bigger` (what taking the bigger piece of f.big is worth), `many` legal moves, `check` (the player was in check), `cap` and `kept`
     (what the move takes, and what of that it keeps), `recapture`, `fled` (the piece only got out of danger), `few` (an ending), `lever` (a pawn that strikes at a
     pawn), `book`, `gambit` and `plain`, `first` (it is the engine's own first choice) and `capped` (why a sacrifice was not brilliant, see sac()). Gives the
     reason, or ''.
       trap     the sacrifice of a famous trap from the books               gambit   the move of a gambit that gives a pawn away
       mate     it starts a mate that cannot be stopped, and nothing else does, and it is no check that anybody sees at a glance
       attack   the one check that keeps an attack going for a player who has given material for it (`down`, what the player is behind) and still stands well
       pawn     a pawn given up, and it is the best move by far             smaller  it takes a smaller piece where taking the bigger one was worse
       capture  the right one of several captures                           break    the right pawn break
       ending   the one move that wins or holds an ending                   only     the one good move, and one that has to be found
       cage     it traps the other queen                                    decline  a free piece is left standing for something even better
       quiet    a calm move, no capture and no check, that is clearly the best and takes some finding
       kick     it chases a piece of the other side back: every safe square it has lies behind it (like 4.e5 in the Vienna Gambit)
       lift     a rook lift, when it matters                                retreat  a piece that stood attacked goes back to the one right square of several
       resac, press, trade, danger   a sacrifice that is not quite a brilliant one, see sac()
     Only the engine's own first choice can be great, and only one that keeps the evaluation where it was: a move that gives away even a little is not. A move
     from the books is never great either, unless it chases a piece back or is the move of a gambit or of a famous trap. Neither is a piece that only gets out
     of danger to wherever it can, nor taking what was simply there to be taken.                                                                          */
  function great(p, other, s, ease) {
    const cp = chance(p), co = other === null ? null : chance(other), gap = co === null ? 0 : cp - co, f = s.f, e = ease * 3, top = 84 + ease * 4;
    if (!s.first || s.fall > 1 + ease * 2) return '';
    if (s.plain && f.given && cp >= 33 - ease * 5) return 'trap';
    if (s.gambit && !f.given && cp >= 33 - ease * 5) return 'gambit';
    if (s.capped && co !== null && cp >= 40 - ease * 5 && gap >= 2 - e) return s.capped;
    if (f.kick && !s.cap && !s.check && co !== null && cp >= 40 - ease * 5 && gap >= 2 - e && co < top + 6 && s.many >= 6) return 'kick';
    if (s.book || co === null || cp < 40 - ease * 5 || s.many < (s.check ? 4 : 6)) return '';
    if (p > MATE - 200 && other < MATE - 200 && co < 97 && (!(s.check || s.checks) || s.hidden)) return 'mate';
    if (s.checks && s.down >= 250 && p < MATE - 200 && cp >= 55 - ease * 5 && gap >= 14 - e && co < top) return 'attack';
    if (f.back && gap >= 8 - e && co < top) return 'retreat';
    if (f.lift && gap >= 6 - e && co < top) return 'lift';
    if (s.fled) return '';
    if (f.pawn && !s.cap && gap >= 10 - e && co < top + 4) return 'pawn';
    if (s.cap && f.big !== null && s.bigger !== null && (cp - chance(s.bigger) >= 10 - e || p - s.bigger >= 150 - ease * 50) && co < top + 6) return 'smaller';
    if (s.cap && f.alt >= 1 && s.kept < 200 && gap >= 12 - e && co < top && (!s.recapture || s.hidden)) return 'capture';
    if (f.cage && gap >= 3 - e && co < 97 && cp >= 50 - ease * 5) return 'cage';
    if (f.free !== null && !s.cap && s.declined !== null && s.declined !== undefined && cp - chance(s.declined) >= 5 - e && co < top + 6 && cp >= 45 - ease * 5) return 'decline';
    if (!s.hidden || s.recapture) return '';
    if (s.lever && gap >= 12 - e && co < top) return 'break';
    if (s.few && gap >= 14 - e && co < top && cp >= 50 - ease * 5) return 'ending';
    if (!(s.cap && s.kept >= 200) && gap >= 16 - e && co < top - 2) return 'only';
    if (!s.cap && !s.checks && !f.given && !f.pawn && gap >= 9 - e && co < top - 2 && cp >= 45 - ease * 5) return 'quiet';
    return '';
  }
  // Does a pawn move strike at a pawn of the other side: take one, or stand where it can take one next?
  function lever(c, m) {
    const f = m & 127, t = m >> 7 & 127, p = c.b[f];
    if ((p & 7) !== 1) return false;
    if ((c.b[t] & 7) === 1) return true;
    const d = p & 8 ? -16 : 16, enemy = 1 | ((p & 8) ^ 8);
    return [t + d - 1, t + d + 1].some(s => !(s & 0x88) && c.b[s] === enemy);
  }
  // The facts about a move that ends the game.
  const NONE = { given: 0, threat: false, queen: null, stale: false, pawn: 0, passer: false, alt: 0, big: null, counter: false, cage: false, free: null, trade: false, took: 0, bait: -1, prize: 0, stay: false, checks: false, kick: false, back: false, lift: false };
  // How much material the side to move is behind, pawns included: what the other side has more.
  const deficit = c => { let v = 0; for (const s of C.SQUARES) { const p = c.b[s]; if (p) v += (p & 8) === c.turn ? -VAL[p & 7] : VAL[p & 7]; } return v; };
  // How much material is left besides pawns and kings, both sides together.
  const bulk = c => { let v = 0; for (const s of C.SQUARES) { const t = c.b[s] & 7; if (t > 1 && t < 6) v += VAL[t]; } return v; };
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
       great             the one good move in a position where that mattered: the right capture, the right pawn break, a mating net, a pawn sacrifice,
                         the move of a gambit or a famous trap from the books, and more: see great()
       brilliant         a sound sacrifice of a piece, a promotion to less than a queen that does more, or a pawn given up so a passed pawn runs: see brilliant()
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
    const kept = cap - exchange(c, to), over = !c.legal().length, mated = over && c.inCheck();
    c.undo();
    const f = over ? NONE : facts(c, m), given = f.given || f.pawn || o.gambit || o.plain || f.queen !== null;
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
    const second = function* (ms) { if (v.other === null) v.other = (yield* lead(c, m, Math.max(1, v.top.d), ms, 0)).s; }, gambit = o.gambit || o.plain;
    if ((v.drop < 3 || (gambit && v.drop < 12)) && many > 3) yield* second(ms);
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
    if (!over && chance(v.top.s) >= 8 && (v.drop >= 6 || (v.drop < 8 && (gap() >= 14 || given)))) {
      const deep = yield* look(12, o.deep || 1100);
      if (deep.top.d >= v.top.d) { v = deep; if ((v.drop < 3 || (gambit && v.drop < 12)) && many > 3) yield* second((o.deep || 1100) / 2); }
    }
    Object.assign(out, { best: v.top.m, s: v.top.s, p: v.p, depth: v.top.d });
    // A mate needs no mark. A stalemate is judged like any other move: it may throw a win away, or save a lost game.
    if (mated) return out;
    out.drawn = over;
    // A game that is lost already gets no marks; allowing a mate there is no news either. A game that stays clearly won gets none, unless a mate is let go.
    const sure = v.top.d >= 5 || Math.abs(v.top.s) > MATE - 200, allows = v.p < 200 - MATE, hopeless = chance(v.top.s) < (allows ? 25 : 14), won = chance(v.p) >= 75;
    const missed = v.top.s > MATE - 200 && v.p < MATE - 200;
    if (sure && !hopeless && (v.drop >= 20 || (v.drop >= 12 && !o.book) || (missed && v.drop >= 6))) {
      out.missed = missed; out.allows = allows;
      if (won && !missed) return out;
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
    const recapture = !!cap && to === prevTo;
    if (!sure || many < 4 || v.other === null) return out;
    let held = '';
    if (!recapture) {
      // What the queen would have done in place of a smaller piece.
      let queen = null;
      if (f.queen !== null) { if (f.stale) queen = 0; else { c.make(f.queen); const r = yield* lead(c, null, Math.max(1, v.top.d - 1), ms, 1); c.undo(); queen = -r.s; } }
      // Whether the best answer takes what was offered, for a move that also threatens mate in one.
      let taken = false;
      if (f.given && f.threat && v.p < MATE - 200) { c.make(m); const r = yield* lead(c, null, Math.max(1, v.top.d - 1), ms, 1); if (r.m) { const t = c.b[r.m >> 7 & 127] & 7; taken = t > 1 && t < 6; } c.undo(); }
      const v2 = { p: v.p, best: v.top.s, fall: v.drop, other: v.other, queen, taken }, why = brilliant(v2, f, o, 0);
      if (why) { Object.assign(out, { kind: 'brilliant', why, gambit: why === 'gambit' ? o.gambit : null, under: why === 'under' ? m >> 14 & 7 : 0, stale: why === 'under' && f.stale }); return out; }
      held = capped(v2, f, o, 0);
    }
    if (v.drop > 12) return out;
    // What taking the bigger piece would have been worth, when this move takes a smaller one.
    let bigger = null;
    if (cap && f.big !== null) { c.make(f.big); const r = yield* lead(c, null, Math.max(1, v.top.d - 1), ms, 1); c.undo(); bigger = -r.s; }
    // What taking the free piece would have been worth, when this move leaves it standing.
    let declined = null;
    if (!cap && f.free !== null) { c.make(f.free); const r = yield* lead(c, null, Math.max(1, v.top.d - 1), ms, 1); c.undo(); declined = -r.s; }
    c.make(m); const checks = c.inCheck(); c.undo();
    const s = { f, fall: v.drop, many, check: c.inCheck(), checks, cap: !!cap, kept, recapture, fled: hung >= 200 && !(cap && kept >= 200) && v.p < MATE - 200 && v.p - v.other < hung + 150, down: deficit(c), few: bulk(c) <= 1800, lever: lever(c, m), book: o.book, gambit: o.gambit, plain: o.plain, hidden: false, bigger, declined, first: v.top.m === m || v.p >= v.top.s - 12, capped: held };
    let why = great(v.p, v.other, s, 0);
    // Some reasons only count for a move that has to be found. Whether it has: what somebody sees who only counts what can be taken next.
    if (!why && great(v.p, v.other, Object.assign({}, s, { hidden: true }), 0)) { const g = yield* glance(); if (g && g.ahead < 12) why = great(v.p, v.other, Object.assign(s, { hidden: true }), 0); }
    if (why) Object.assign(out, { kind: 'great', why, mates: v.p > MATE - 200, gambit: why === 'gambit' ? o.gambit : why === 'trap' ? o.plain : null, took: cap ? c.b[to] & 7 : 0, over: f.big !== null ? c.b[f.big >> 7 & 127] & 7 : 0, free: why === 'decline' && f.free !== null ? c.b[f.free >> 7 & 127] & 7 : 0 });
    return out;
  }

  /* ------------------------------------------------------------------ the bots */

  // Extra opening habits in the same spirit as their games, for when opponents leave the usual paths.
  const HABITS = {
    pokpong: [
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
    ],
    hobbes: [
      ['w', 3, 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3'], ['w', 2, 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Be7 Bd3 O-O Nbd2'], ['w', 2, 'd4 d5 Bf4 Nf6 e3 c5 c3 e6 Nd2 Nc6 Ngf3'],
      ['w', 2, 'd4 d5 Bf4 Nf6 e3 c5 c3 cxd4 exd4 Nc6 Nd2'], ['w', 2, 'd4 d5 Bf4 Nf6 e3 Nc6 Nf3 Bg4 Be2'], ['w', 2, 'd4 d5 Bf4 Nf6 e3 Bf5 Nf3 e6 Be2'], ['w', 2, 'd4 d5 Bf4 Nf6 e3 g6 Nf3 Bg7 Be2 O-O h3'],
      ['w', 2, 'd4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3'], ['w', 2, 'd4 d5 Bf4 c5 e3 cxd4 exd4 Nc6 c3'], ['w', 2, 'd4 d5 Bf4 Nc6 e3 Bf5 Nf3'], ['w', 2, 'd4 d5 Bf4 e6 e3 Bd6 Bg3 Nf6 Nf3'], ['w', 2, 'd4 d5 Bf4 Bf5 e3 e6 Nf3'],
      ['w', 2, 'd4 d5 Bf4 c6 e3 Bf5 Nf3'], ['w', 2, 'd4 d5 Bf4 g6 e3 Bg7 Nf3'], ['w', 1, 'd4 d5 Bf4 f6 e3'], ['w', 1, 'd4 d5 Bf4 b6 e3'], ['w', 1, 'd4 d5 Bf4 a6 e3'], ['w', 1, 'd4 d5 Bf4 f5 e3'],
      ['w', 2, 'd4 Nf6 Bf4 d5 e3'], ['w', 2, 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3'], ['w', 2, 'd4 Nf6 Bf4 e6 e3 d5 Nf3 Bd6 Bg3'], ['w', 2, 'd4 Nf6 Bf4 e6 e3 b6 Nf3 Bb7 Bd3'], ['w', 2, 'd4 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nf3'],
      ['w', 2, 'd4 Nf6 Bf4 d6 Nf3 g6 e3'], ['w', 2, 'd4 Nf6 Bf4 c5 c3 cxd4 cxd4'], ['w', 2, 'd4 Nf6 Bf4 c5 c3 e6 e3'], ['w', 2, 'd4 Nf6 Bf4 c5 c3 Qb6 Qb3'], ['w', 2, 'd4 Nf6 Bf4 Nc6 e3'], ['w', 2, 'd4 Nf6 Bf4 Nh5 Bd2'],
      ['w', 2, 'd4 e6 Bf4 d5 e3'], ['w', 2, 'd4 e6 Bf4 Nf6 e3'], ['w', 2, 'd4 e6 Bf4 c5 c3'], ['w', 2, 'd4 f5 Bf4 Nf6 e3 e6 Nf3'], ['w', 2, 'd4 g6 Bf4 Bg7 e3 d6 Nf3'], ['w', 2, 'd4 d6 Nf3 Nf6 Bf4'], ['w', 2, 'd4 c5 c3 cxd4 cxd4 d5 Bf4'],
      ['w', 2, 'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4'], ['w', 2, 'd4 c6 Bf4 d5 e3'], ['w', 2, 'd4 b6 Bf4 Bb7 e3'], ['w', 2, 'd4 Nc6 Bf4 d5 e3'], ['w', 1, 'd4 a6 Bf4'], ['w', 1, 'd4 h6 Bf4'], ['w', 1, 'd4 b5 Bf4 Bb7 e3'],
      ['b', 3, 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6'], ['b', 2, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6'], ['b', 2, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3 Bc5'], ['b', 2, 'e4 e5 Nf3 Nc6 Bc4 Nf6 O-O Bc5'], ['b', 3, 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4'],
      ['b', 2, 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6'], ['b', 2, 'e4 e5 Nf3 Nc6 c3 Nf6 d4 exd4'], ['b', 2, 'e4 e5 Nf3 Nc6 Bb5 d6 O-O Bd7'], ['b', 2, 'e4 e5 Nf3 Nc6 Bb5 d6 Bxc6+ bxc6'], ['b', 2, 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4'], ['b', 2, 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bc4 Bc5'], ['b', 2, 'e4 e5 Nf3 Nc6 d3 Nf6'],
      ['b', 2, 'e4 e5 Bc4 Nf6 d3 c6'], ['b', 2, 'e4 e5 Nc3 Nf6 f4 d5'], ['b', 2, 'e4 e5 f4 exf4 Nf3 g5'], ['b', 2, 'e4 e5 d4 exd4 Qxd4 Nc6'], ['b', 2, 'e4 e5 d4 exd4 c3 d5'], ['b', 2, 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6'], ['b', 2, 'e4 e5 d3 Nf6'], ['b', 2, 'e4 e5 Qf3 Nf6'], ['b', 2, 'e4 e5 c3 d5'],
      ['b', 3, 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7'], ['b', 2, 'd4 d5 c4 e6 Nf3 Nf6'], ['b', 2, 'd4 d5 Nf3 Nf6 c4 e6'], ['b', 3, 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6'], ['b', 2, 'd4 d5 Nf3 Nf6 Bf4 c5'], ['b', 2, 'd4 d5 e3 Nf6'], ['b', 2, 'd4 d5 Nc3 Nf6'], ['b', 1, 'd4 d5 e4 dxe4'],
      ['b', 2, 'c4 e5 Nc3 Nf6'], ['b', 2, 'Nf3 d5 d4 Nf6'], ['b', 2, 'Nf3 d5 c4 e6'], ['b', 2, 'Nf3 d5 e3 Nf6'], ['b', 2, 'g3 d5 Bg2 Nf6'], ['b', 2, 'b3 e5 Bb2 Nc6'], ['b', 2, 'f4 d5'], ['b', 2, 'Nc3 d5'], ['b', 1, 'e3 d5'], ['b', 1, 'd3 d5'], ['b', 1, 'c3 d5'], ['b', 1, 'a3 d5'], ['b', 1, 'h3 d5'], ['b', 1, 'b4 e5'], ['b', 1, 'g4 d5']
    ],
    /* Shin. With White 1. e4, then one of three: the Italian Game into the Fried Liver Attack, the Danish Gambit or the Vienna Gambit. With Black the
       Caro-Kann, with 3... c5 against the Advance Variation (the Botvinnik-Carls Defense), the Symmetrical English against 1. c4 and the Grünfeld against
       everything else. */
    shin: [
      ['w', 3, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4 a3'], ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Kg8 Bxd5+ Qxd5 Qxd5+'],
      ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke8 Bxd5'], ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5'],
      ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nd4 c3 b5 Bf1 Nxd5 cxd4'], ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 b5 Bf1 Nd4 c3'],
      ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ Ke7 Bd5 Rf8 O-O d6 c3'], ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Nxe4 Nxe4 d5 Bxd5 Qxd5 Nbc3'],
      ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3 d5'], ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5 Nxe5'],
      ['w', 1, 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxd4 exd4 c3'], ['w', 1, 'e4 e5 Nf3 Nf6 Nxe5 d6 Nxf7 Kxf7 d4'], ['w', 1, 'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bc4'],
      ['w', 1, 'e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+'], ['w', 2, 'e4 e5 Nf3 d5 exd5 Qxd5 Nc3 Qd6 Bb5+ c6 Bc4 b5 Bb3 a5 a3 Ba6 O-O b4 Nxe5'],
      ['w', 4, 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Nf6 Nc3 Bb4 Ne2'], ['w', 3, 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6 Bxf7+ Kxf7 Qxd8'],
      ['w', 2, 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Bb4+ Nc3 Nf6 Ne2'], ['w', 3, 'e4 e5 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Nc6 Nf3'],
      ['w', 1, 'e4 e5 d4 exd4 c3 Nf6 e5 Nd5 cxd4'], ['w', 1, 'e4 e5 d4 exd4 c3 dxc3 Bc4 c2 Qxc2'], ['w', 1, 'e4 e5 d4 Nc6 Nf3 exd4 Bc4'], ['w', 1, 'e4 e5 d4 d6 Nf3 Nd7 Bc4'],
      ['w', 4, 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3'], ['w', 3, 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 d3 Qh4+ g3 Nxg3 Nf3 Qh5 Nxd5 Nxh1 Nxc7+'],
      ['w', 2, 'e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 Qe2 Ng8 Nd5'], ['w', 1, 'e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d6 d4'], ['w', 3, 'e4 e5 Nc3 Nc6 f4 exf4 Nf3 g5 h4 g4 Ng5 h6 Nxf7 Kxf7 d4'],
      ['w', 1, 'e4 e5 Nc3 Nc6 f4 d6 Nf3'], ['w', 1, 'e4 e5 Nc3 Nf6 f4 d6 Nf3 Nc6 Bc4'], ['w', 1, 'e4 e5 Nc3 Bc5 Nf3 d6 d4 exd4 Nxd4'], ['w', 1, 'e4 e5 Nc3 Nf6 f4 Nc6 fxe5 Nxe5 d4'],
      ['w', 2, 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3'], ['w', 1, 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6 Bc4 Bd6 Nf3 O-O O-O'], ['w', 1, 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2'],
      ['w', 2, 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Nf6 e5'], ['w', 1, 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 e6 Nf3 Nc6 Bc4'], ['w', 1, 'e4 c5 d4 cxd4 c3 d5 exd5 Qxd5 cxd4'], ['w', 1, 'e4 c5 d4 cxd4 c3 Nf6 e5 Nd5 cxd4'],
      ['w', 2, 'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 h4'], ['w', 1, 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4'], ['w', 1, 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2'], ['w', 1, 'e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6 c4 Nb6'],
      ['w', 2, 'e4 Nf6 e5 Nd5 d4 d6 Nf3'], ['w', 2, 'e4 d6 d4 Nf6 Nc3 g6 f4'], ['w', 2, 'e4 g6 d4 Bg7 Nc3 d6 f4'], ['w', 1, 'e4 Nc6 d4 d5 Nc3'], ['w', 1, 'e4 b6 d4 Bb7 Bd3'],
      ['b', 4, 'e4 c6 d4 d5 e5 c5 dxc5 Nc6 Bb5 e6 Be3 Ne7 c3 Bd7'], ['b', 3, 'e4 c6 d4 d5 e5 c5 c3 Nc6 Nf3 Bg4 Be2 e6 O-O Nge7'], ['b', 3, 'e4 c6 d4 d5 e5 c5 Nf3 Bg4 dxc5 e6 Be3 Nd7'],
      ['b', 2, 'e4 c6 d4 d5 e5 c5 c4 cxd4 Qxd4 Nc6 Qd1 e6'], ['b', 2, 'e4 c6 d4 d5 e5 c5 Nc3 cxd4 Qxd4 Nc6 Qf4 e6'], ['b', 1, 'e4 c6 d4 d5 e5 c5 dxc5 e6 Qg4 Nc6 Nf3 Qc7'],
      ['b', 3, 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7'], ['b', 2, 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ gxf6 Nf3 Bg4 Be2 e6'], ['b', 2, 'e4 c6 d4 d5 Nd2 dxe4 Nxe4 Bf5 Ng3 Bg6'],
      ['b', 2, 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7'], ['b', 2, 'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 Nc6 Nf3 Bg4'], ['b', 1, 'e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3 exd4 Bc4'],
      ['b', 2, 'e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 e6 d4 Nf6'], ['b', 1, 'e4 c6 d3 d5 Nd2 e5 Ngf3 Bd6'], ['b', 1, 'e4 c6 c4 d5 exd5 cxd5 cxd5 Nf6 Nc3 Nxd5'], ['b', 1, 'e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 e6'],
      ['b', 1, 'e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Bd7'],
      ['b', 4, 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be2 O-O'], ['b', 2, 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6'],
      ['b', 3, 'd4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4 Bg4'], ['b', 2, 'd4 Nf6 c4 g6 Nc3 d5 Bf4 Bg7 e3 c5 dxc5 Qa5'], ['b', 2, 'd4 Nf6 c4 g6 Nc3 d5 Bg5 Ne4 Bf4 Nxc3 bxc3 dxc4'],
      ['b', 2, 'd4 Nf6 c4 g6 Nc3 d5 e3 Bg7 Nf3 O-O'], ['b', 1, 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 Bd2 Bg7 e4 Nb6'], ['b', 1, 'd4 Nf6 c4 g6 Nc3 d5 Qb3 dxc4 Qxc4 Bg7'],
      ['b', 2, 'd4 Nf6 c4 g6 g3 d5 cxd5 Nxd5 Bg2 Bg7 Nf3 O-O'], ['b', 2, 'd4 Nf6 c4 g6 Nf3 Bg7 Nc3 d5'], ['b', 1, 'd4 Nf6 c4 g6 Nf3 Bg7 g3 d5'], ['b', 1, 'd4 Nf6 c4 g6 f3 d5 cxd5 Nxd5 e4 Nb6'],
      ['b', 1, 'd4 Nf6 c4 g6 e3 Bg7 Nc3 d5'], ['b', 2, 'd4 Nf6 Nf3 g6 c4 Bg7 Nc3 d5'], ['b', 2, 'd4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O O-O d5'], ['b', 2, 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d5'],
      ['b', 1, 'd4 Nf6 Bf4 g6 Nc3 d5 e3 Bg7'], ['b', 1, 'd4 Nf6 Bg5 Ne4 Bf4 c5 f3 Qa5+ c3 Nf6'], ['b', 1, 'd4 Nf6 Nc3 d5 Bf4 g6 e3 Bg7'], ['b', 1, 'd4 Nf6 e3 g6 c4 Bg7 Nc3 d5'],
      ['b', 1, 'd4 Nf6 c3 g6 Bf4 Bg7 e3 O-O Nf3 d5'], ['b', 1, 'd4 Nf6 g3 g6 Bg2 Bg7 Nf3 O-O'],
      ['b', 4, 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 Nf6 O-O O-O d3 d6'], ['b', 2, 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 e3 e6 Nge2 Nge7'], ['b', 2, 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 a3 a6 Rb1 Rb8'],
      ['b', 2, 'c4 c5 Nc3 Nc6 Nf3 Nf6 g3 g6 Bg2 Bg7 O-O O-O'], ['b', 1, 'c4 c5 Nc3 Nc6 e4 g6 g3 Bg7 Bg2 d6 Nge2 e5'], ['b', 1, 'c4 c5 Nc3 Nc6 e3 Nf6 Nf3 g6 d4 cxd4 exd4 d5'],
      ['b', 3, 'c4 c5 Nf3 Nc6 Nc3 g6 g3 Bg7 Bg2 Nf6 O-O O-O'], ['b', 2, 'c4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Nc2 d6'], ['b', 1, 'c4 c5 Nf3 Nc6 g3 g6 Bg2 Bg7 O-O e5'],
      ['b', 2, 'c4 c5 g3 g6 Bg2 Bg7 Nc3 Nc6 Nf3 Nf6 O-O O-O'], ['b', 1, 'c4 c5 g3 g6 Bg2 Bg7 Nf3 Nc6 O-O Nf6'], ['b', 1, 'c4 c5 e4 Nc6 Nc3 g6 g3 Bg7 Bg2 d6'],
      ['b', 1, 'c4 c5 d4 cxd4 Nf3 Nc6 Nxd4 g6'], ['b', 1, 'c4 c5 e3 Nf6 Nc3 Nc6 Nf3 g6'], ['b', 1, 'c4 c5 b3 Nc6 Bb2 e5'], ['b', 1, 'c4 c5 d3 Nc6 Nc3 g6'],
      ['b', 2, 'Nf3 Nf6 c4 g6 Nc3 d5'], ['b', 2, 'Nf3 Nf6 g3 g6 Bg2 Bg7 O-O O-O d4 d5'], ['b', 1, 'Nf3 Nf6 d4 g6 c4 Bg7'],
      ['b', 1, 'g3 d5 Bg2 Nf6'], ['b', 1, 'b3 e5 Bb2 Nc6'], ['b', 1, 'f4 d5 Nf3 g6'], ['b', 1, 'Nc3 c6 e4 d5'], ['b', 1, 'e3 Nf6'], ['b', 1, 'd3 d5'], ['b', 1, 'c3 d5'], ['b', 1, 'a3 g6'], ['b', 1, 'h3 d5'], ['b', 1, 'b4 e5'], ['b', 1, 'g4 d5']
    ]
  };
  /* What each of them knows: `memory` are the games he learned from, `book` his habits, both as positions with the moves he plays there. Being positions, they work in every order of
     moves. The last move of a game he was mated in is left out: that one he will not play again. */
  const memory = {}, book = {};
  function remember(where, side, weight, text, spare) {
    const c = new C.Chess(), list = text.split(' '), stop = spare ? list.length - 2 : list.length;
    list.forEach((san, i) => {
      const m = c.fromSan(san);
      if (m === null) throw new Error('Book line breaks at ' + san + ' in: ' + text);
      if ((c.turn ? 'b' : 'w') === side && i < stop) {
        const k = c.key();
        if (!where.has(k)) where.set(k, new Map());
        const e = where.get(k);
        e.set(m, (e.get(m) || 0) + weight);
      }
      c.make(m);
    });
  }
  for (const who in BOT_GAMES) {
    memory[who] = new Map(); book[who] = new Map();
    for (const g of BOT_GAMES[who]) remember(memory[who], g.side, g.w, g.m, g.result === 'lost' && g.m.endsWith('#'));
    for (const h of HABITS[who]) remember(book[who], ...h);
  }

  const gauss = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283185 * rnd());
  // One of the moves he knows here, the ones he knows best more often. `sound(m)` can turn a move down.
  function known(where, c, rnd, sound) {
    const e = where.get(c.key());
    if (!e) return null;
    const good = [...e].filter(([m]) => !sound || sound(m));
    let r = rnd() * good.reduce((a, [, w]) => a + w, 0);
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

  // Things Hobbes simply likes doing. The London first, then everything that looks at a king: open files, checks, and a queen that comes out to play.
  function london(c, m) {
    const us = c.turn, f = m & 127, t = m >> 7 & 127, fl = m >> 17, type = c.b[f] & 7, sq = C.name(t), n = c.full, foe = c.kings[(us ^ 8) >> 3], dist = s => Math.max(Math.abs((s & 7) - (foe & 7)), Math.abs((s >> 4) - (foe >> 4))), rank = us ? 7 - (t >> 4) : t >> 4;
    let v = 0;
    if (type !== 1 && type !== 6) v += (dist(f) - dist(t)) * 6;
    if (n <= 12) {
      if (!us) v += { f4: type === 3 ? 60 : 0, e3: type === 1 ? 40 : 0, c3: type === 1 ? 34 : type === 2 ? 10 : 0, d3: type === 3 ? 34 : 0, f3: type === 2 ? 32 : 0, d2: type === 2 ? 22 : 0, h3: type === 1 ? 12 : 0 }[sq] || 0;
      else v += { e5: type === 1 ? 30 : 0, d5: type === 1 ? 34 : 0, f6: type === 2 ? 32 : 0, c6: type === 2 ? 24 : 0, d6: type === 3 ? 20 : 0, b4: type === 3 ? 22 : 0, h5: type === 1 ? 14 : 0, g4: type === 3 ? 14 : 0 }[sq] || 0;
    }
    if (fl & 24) v += 28;
    if (type === 4) { let open = true; for (let r = 0; r < 8 && open; r++) if ((c.b[r * 16 + (t & 7)] & 15) === (1 | us)) open = false; if (open) v += 18; if (rank >= 6) v += 30; }
    if (type === 1 && rank >= 4 && (t & 7) > 4 && n > 9) v += 16;
    if (type === 1 && rank >= 4) { const d = us ? -16 : 16, enemy = 1 | (us ^ 8); let passed = true; for (let s = t + d; !(s & 0x88) && passed; s += d) for (const k of [-1, 0, 1]) if (!((s + k) & 0x88) && c.b[s + k] === enemy) passed = false; if (passed) v += (rank - 1) * 14; }
    c.make(m); if (c.inCheck()) v += 34; c.undo();
    return v;
  }

  /* Things Shin simply likes doing: everything that points at the other king. Pieces that come closer to it, the soft squares beside it (f7, h7, e6 and g6 from
     White's side), a bishop on the diagonal to f7, a rook lifted to the third row, pawns that storm, and checks. And what he does not like: his queen out
     before the little pieces, and a3, h3, a6 or h6 with no bishop to keep away. */
  const SOFT = [[0x65, 0x67, 0x54, 0x56], [0x15, 0x17, 0x24, 0x26]];
  // His knights and bishops still on b1, g1, c1 and f1 (b8, g8, c8 and f8 for Black).
  const HOME = [[0x01, 0x06, 0x02, 0x05], [0x71, 0x76, 0x72, 0x75]];
  const home = (c, us) => HOME[us >> 3].filter((s, i) => c.b[s] === ((i < 2 ? 2 : 3) | us)).length;
  /* Can a bishop of the other side stand on `at` next move (or stand there already), and would it pin a knight there, to the queen, king or a rook, or give
     check? From the side to move. */
  const SLANT = [15, 17, -15, -17];
  function pinner(c, at) {
    const us = c.turn, B = 3 | (us ^ 8), b = c.b;
    if (b[at] !== B && !SLANT.some(d => { for (let s = at + d; !(s & 0x88); s += d) if (b[s]) return b[s] === B; return false; })) return false;
    return SLANT.some(d => {
      let knight = false;
      for (let s = at + d; !(s & 0x88); s += d) {
        if (!b[s]) continue;
        if (!knight) { if (b[s] === (6 | us)) return true; if (b[s] !== (2 | us)) return false; knight = true; continue; }
        return b[s] === (5 | us) || b[s] === (6 | us) || b[s] === (4 | us);
      }
      return false;
    });
  }
  // a3, h3, a6 and h6 from their first square, by where they start, and the square each one keeps a bishop from: b4, g4, b5 and g5.
  const WING = { 0x10: 0x31, 0x17: 0x36, 0x60: 0x41, 0x67: 0x46 };
  // 1 for such a move against a bishop that is ready, -1 for one without a reason, 0 for any other move.
  function wing(c, m) {
    const f = m & 127, t = m >> 7 & 127, us = c.turn, s = WING[f];
    if (s === undefined || c.b[f] !== (1 | us) || (us ? f < 0x60 : f > 0x17) || t !== f + (us ? -16 : 16)) return 0;
    return pinner(c, s) ? 1 : -1;
  }
  /* Does `m` trade the queens, or leave his where hers can take it and be taken back? Her queen taken with no way to take back is no trade: that is a
     queen won. */
  function trades(c, m) {
    const us = c.turn, f = m & 127, t = m >> 7 & 127;
    let mine = -1, hers = -1;
    for (const s of C.SQUARES) { const p = c.b[s]; if (p === (5 | us)) mine = s; else if (p === (5 | (us ^ 8))) hers = s; }
    if (mine < 0 || hers < 0 || (t === hers && f !== mine)) return false;
    c.make(m);
    const at = f === mine ? t : mine, yes = t === hers ? c.legal().some(r => (r >> 7 & 127) === t)
      : c.legal().some(x => { if ((x & 127) !== hers || (x >> 7 & 127) !== at) return false; c.make(x); const back = c.legal().some(r => (r >> 7 & 127) === at); c.undo(); return back; });
    c.undo();
    return yes;
  }
  function artist(c, m) {
    const us = c.turn, f = m & 127, t = m >> 7 & 127, fl = m >> 17, type = c.b[f] & 7, sq = C.name(t), n = c.full, foe = c.kings[(us ^ 8) >> 3];
    const dist = s => far(s, foe), rank = us ? 7 - (t >> 4) : t >> 4, from = us ? 7 - (f >> 4) : f >> 4;
    let v = 0;
    if (type !== 6) v += (dist(f) - dist(t)) * (type === 1 ? 4 : 9);
    if (type > 1 && type < 6 && dist(t) <= 2) v += 14;
    if (SOFT[us >> 3].includes(t) && c.b[t]) v += 30;
    // The Greek Gift: the bishop takes on h7 (h2) with check against a king castled on g8 (g1).
    if (type === 3 && t === (us ? 0x17 : 0x67) && (c.b[t] & 7) === 1 && foe === (us ? 0x06 : 0x76)) v += 45;
    if (n <= 10) {
      if (type === 3 && sq === (us ? 'c5' : 'c4')) v += 40;
      if (type === 2 && (us ? ['f6', 'c6'] : ['f3', 'c3']).includes(sq)) v += 26;
      if (type === 1 && (us ? ['e5', 'd5'] : ['e4', 'd4']).includes(sq) && (f & 7) > 2 && (f & 7) < 5) v += 26;
    }
    if (fl & 24) v += n < 12 ? 30 : 8;
    // His queen stays at home until the little pieces are out.
    if (type === 5 && n <= 10 && !c.b[t]) v -= 50 + 14 * home(c, us);
    // a3, h3, a6 and h6 against a bishop that would pin a knight or give check from the square they guard. Without one they are wasted time, until late.
    const w = wing(c, m); if (w > 0) v += 40; else if (w < 0 && n <= 30) v -= 45;
    if (type === 4 && (rank === 2 || rank === 3) && from === 0) v += 26;
    /* The pawn storm. With the kings on different wings, the pawns in front of the other king march, all of them together, while the ones in front of his
       own king stay at home. A pawn that runs into one of the pawns around that king opens a file, and a rook that slides onto an open file there is welcome. */
    const fk = foe & 7, me = c.kings[us >> 3], apart = Math.abs(fk - (me & 7)) >= 3, castled = (us ? me >> 4 === 7 : me >> 4 === 0) && ((me & 7) <= 2 || (me & 7) >= 5);
    if (type === 1 && n > 8) {
      if (apart && Math.abs((t & 7) - fk) <= 2 && rank >= 2) {
        v += 14 + rank * 7;
        for (const d of us ? [-15, -17] : [15, 17]) { const s = t + d; if (!(s & 0x88) && c.b[s] === (1 | (us ^ 8)) && Math.abs((s & 7) - fk) <= 1) v += 26; }
        for (const d of us ? [15, 17] : [-15, -17]) { const s = t + d; if (!(s & 0x88) && c.b[s] === (1 | us)) { v += 8; break; } }
      } else if (castled && Math.abs((f & 7) - (me & 7)) <= 1 && from <= 1) v -= 24;
    }
    if (type === 4 && n > 10 && (f >> 4) === (t >> 4) && Math.abs((t & 7) - fk) <= 1) { let open = true; for (let r = 0; r < 8; r++) if (c.b[r << 4 | (t & 7)] === (1 | us)) open = false; if (open) v += 24; }
    if (type === 5 && dist(t) <= 2 && n > 6) v += 18;
    c.make(m); if (c.inCheck()) v += 40; c.undo();
    return v;
  }

  /* Picking a move. None of them makes a wrong move on purpose now and then: they look at the board the way players of their strength do. For every
     move there is what it takes, what it risks and how much he likes it. The catch is the risk, because he only counts the dangers he notices. A pawn
     next to his piece he nearly always sees. A bishop at the far end of a long diagonal, a knight's jump or the quiet move that sets something up slips
     past him now and then, and whatever he has overlooked he overlooks for the whole turn.
       eye    how likely he is to notice a danger       greed  how likely to notice that something can be taken
       net    how likely to see a mate that threatens him
       whim   how much is down to chance                likes  how much he follows his taste
     `share` says how often he is in which mood, `mate` how often he finds a mate in one. `reach` is how often he really calculates, with many pieces on the
     board and with few, and `depth` how many moves ahead he looks then, with many pieces and with few. `rush` is how often the fourth mood comes up.
     `gifts` is for one who loves to give pieces away when he calculates: how likely he is to see a sacrifice (`see`, and `knight` for a knight's), how much
     worse than the best move it may be (`room`) and how much he likes it (`love`). He only gives a piece where taking it is poison: with check, or close to
     the other king (`near` squares at most, 3 if not said). Anywhere else it would simply be lost. `counter` is how often he first asks whether the other
     side could give something back and turn the attack round. He sees fewer sacrifices than a strong engine would, but one he sees that costs him next to nothing he always plays, even
     where a plain move is a little better.
     `queens` is how much he minds a queen trade: a move that trades them, or lets them be traded, has to be worth that much more to him (less when he is well
     ahead). `book` is how much worse than the best a move from his habits may look before he leaves them (130 if not said), `smother` how likely he is to look
     two, three, four and five moves ahead for a smothered mate, each only if he looked one move less, and `sense` how likely he is to notice, before he moves, a shot the other side would have:
     a check or a capture that is poison to answer.
     `tricks` is the easy sacrifice a player of his strength can find (see bot()), `forks` how likely he is to notice a fork without calculating, and
     `fury` how he plays on after a sacrifice of his own: how often he goes all in (`go`), how deep he looks then and with how much more time. */
  const MINDS = {
    pokpong: {
      taste, share: [0.24, 0.66], mate: 0.86, reach: [0, 0.5, 0.8], depth: [3, 3], care: 24, tricks: { see: 0.5, depth: 3, gain: 60, lead: 80 }, forks: 0.35,
      moods: { focused: { eye: 0.91, greed: 0.945, net: 0.79, whim: 34, likes: 1 }, playful: { eye: 0.81, greed: 0.885, net: 0.52, whim: 50, likes: 1.25 }, dreamy: { eye: 0.67, greed: 0.78, net: 0.31, whim: 67, likes: 1.5 } }
    },
    hobbes: {
      taste: london, share: [0.5, 0.86], mate: 0.95, reach: [0.3, 0.55, 0.82], depth: [3, 4], care: 30, rush: 0.26, tricks: { see: 0.6, depth: 4, gain: 60, lead: 80, rook: true }, forks: 0.5,
      moods: { focused: { eye: 0.94, greed: 0.96, net: 0.86, whim: 28, likes: 1 }, playful: { eye: 0.87, greed: 0.92, net: 0.68, whim: 42, likes: 1.2 }, dreamy: { eye: 0.76, greed: 0.85, net: 0.48, whim: 58, likes: 1.3 }, rushed: { eye: 0.7, greed: 0.82, net: 0.42, whim: 84, likes: 1.6 } }
    },
    shin: {
      taste: artist, share: [0.62, 0.92], mate: 0.98, reach: [0.86, 0.9, 0.95], depth: [4, 5], care: 16, gifts: { see: 0.55, knight: 0.42, room: 80, love: 55, counter: 0.8, near: 2 },
      queens: 120, book: 320, smother: [0.94, 0.72, 0.34, 0.1], sense: 0.8, fury: { go: 0.75, depth: 6, time: 2.4 }, forks: 0.85,
      moods: { focused: { eye: 0.97, greed: 0.98, net: 0.93, whim: 18, likes: 0.9 }, playful: { eye: 0.94, greed: 0.96, net: 0.84, whim: 28, likes: 1.1 }, dreamy: { eye: 0.88, greed: 0.92, net: 0.7, whim: 40, likes: 1.2 } }
    }
  };
  // Pieces that are neither pawn nor king, in pawns, for one side.
  const army = (c, us) => { let v = 0; for (const s of C.SQUARES) { const p = c.b[s], t = p & 7; if (t > 1 && t < 6 && (p & 8) === us) v += VAL[t]; } return v; };
  const far = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 4) - (b >> 4)));
  // How easily the eye catches that the piece on `a` attacks `t`.
  const plain = (c, a, t) => { const k = c.b[a] & 7; return k === 1 ? 0.16 : k === 2 ? -0.06 : far(a, t) > 3 ? -0.12 : 0.02; };
  /* Smothered mates: a knight mates a king that its own pieces wall in, and every move on the way is a check. Nf7# at once, the queen given on g8 first so
     that a rook has to take her, or the whole dance of Philidor's legacy. `n` is how many of his own moves he looks ahead. Gives the first move, or null. */
  let budget = 0;
  const gives = c => c.legal().filter(m => { c.make(m); const x = c.inCheck(); c.undo(); return x; });
  function walled(c) { const k = c.kings[c.turn >> 3]; for (const d of [-17, -16, -15, -1, 1, 15, 16, 17]) { const s = k + d; if (s & 0x88) continue; if (!c.b[s] || (c.b[s] & 8) !== c.turn) return false; } return true; }
  function boxed(c, n, last) {
    if (--budget < 0) return false;
    const replies = c.legal();
    if (!replies.length) return c.inCheck() && (c.b[last >> 7 & 127] & 7) === 2 && walled(c);
    if (n <= 0) return false;
    for (const r of replies) { c.make(r); let win = false; for (const m of gives(c)) { c.make(m); win = boxed(c, n - 1, m); c.undo(); if (win) break; } c.undo(); if (!win) return false; }
    return true;
  }
  function smother(c, n) {
    budget = 40000;
    for (const m of gives(c)) { c.make(m); const ok = boxed(c, n - 1, m); c.undo(); if (ok) return m; }
    return null;
  }
  // Can the side to move mate at once?
  const mate1 = c => { for (const x of c.legal()) { c.make(x); const dead = c.inCheck() && !c.legal().length; c.undo(); if (dead) return true; } return false; };
  /* A shot for the side to move: a check or a capture that is poison to answer, the brilliant move a player would love to find. A check that mates
     whatever the answer, or a capture where every way to take back walks into mate. Gives what it would cost the other side: 5000 for the mate, the piece
     that was taken for the other, or 0. */
  function shot(c) {
    let worst = 0;
    for (const x of c.legal()) {
      const t = x >> 7 & 127, took = VAL[c.b[t] & 7];
      c.make(x);
      if (c.inCheck()) {
        const replies = c.legal();
        if (replies.length && replies.every(r => { c.make(r); const m = mate1(c); c.undo(); return m; })) worst = 5000;
      }
      if (!worst && took >= 100) {
        const back = c.legal().filter(r => (r >> 7 & 127) === t);
        if (back.length && back.every(r => { c.make(r); const m = mate1(c); c.undo(); return m; })) worst = Math.max(worst, took);
      }
      c.undo();
      if (worst >= 5000) break;
    }
    return worst;
  }
  // After a gift: can the other side give something back and come out of it better? `s` is what the gift is worth to the giver, `d` how deep he looks.
  // Only a real counter-sacrifice counts: a plain check is no reason to keep the gift.
  function returned(c, s, d) {
    for (const x of c.legal()) {
      const back = given(c, x) >= 110;
      c.make(x);
      if (back) {
        stopped = false; deadline = now() + 60;
        const v = search(c, d, -MATE * 2, MATE * 2, 2), cut = stopped;
        stopped = false;
        if (!cut && v < s - 140) { c.undo(); return true; }
      }
      c.undo();
    }
    return false;
  }
  /* A fork: after a move the piece on `t` attacks two things at once that the other side cannot both save, the king or a piece it wins, and it cannot
     simply be taken itself. From the side that has to answer. Gives what the smaller of the two is worth, or 0. */
  function fork(c, t) {
    if (!c.b[t]) return 0;
    const ep = c.ep; c.ep = -1;
    if (exchange(c, t) > 50) { c.ep = ep; return 0; }
    c.turn ^= 8;
    const gains = [];
    for (const x of c.pseudo(true)) { if ((x & 127) !== t) continue; const q = x >> 7 & 127; gains.push((c.b[q] & 7) === 6 ? 2000 : exchange(c, q)); }
    c.turn ^= 8; c.ep = ep;
    const good = gains.filter(g => g >= 200).sort((a, b) => b - a);
    return good.length >= 2 ? Math.min(good[1], 900) : 0;
  }
  // `seen` counts earlier positions, so he does not shuffle a winning game into a draw. `last` is the square the other side just moved to: he always looks there.
  function* bot(who, c, rnd, o) {
    o = o || {};
    const legal = c.legal(), us = c.turn, I = MINDS[who];
    if (legal.length === 1) return { m: legal[0], how: 'forced' };
    // A position from one of his own games: he knows what he did here, and he does it again.
    const again = known(memory[who], c, rnd);
    if (again !== null) return { m: again, how: 'memory' };
    const base = evaluate(c), r = rnd(), hasty = I.rush && base > 260 && rnd() < I.rush, how = hasty ? 'rushed' : r < I.share[0] ? 'focused' : r < I.share[1] ? 'playful' : 'dreamy', M = I.moods[how];
    const mates = legal.filter(m => { c.make(m); const x = c.inCheck() && !c.legal().length; c.undo(); return x; });
    // The finish is what he plays for. Now and then he misses it all the same.
    if (mates.length && rnd() < I.mate) return { m: mates[0], how: 'mate' };
    // Smothered mates he knows by heart: the short ones nearly always, the long dance now and then.
    if (I.smother) {
      let n = 1;
      for (const p of I.smother) { if (rnd() < p) n++; else break; }
      for (let k = 2; k <= n; k++) { const m = smother(c, k); if (m !== null) return { m, how: 'smother' }; }
    }
    /* After a sacrifice of his own, while he is still behind for it (`o.fury`), the attack is everything: he looks as deep as he can and plays the best
       move he finds, without a slip, as long as it still wins. Now and then (`fury.go`), not always. */
    if (I.fury && o.fury && rnd() < I.fury.go) {
      const r = yield* seek(c, I.fury.depth, (o.ms || 450) * I.fury.time);
      if (r.m !== null && r.m !== undefined && r.s >= 100) return { m: r.m, how: 'attack', line: yield* ahead(c, r.m, 4, (o.ms || 450) / 8) };
    }
    /* A trick he can find: a piece given away that, as far as he looks (`tricks.depth`), wins clearly more than any plain move (`gain`) and leaves him
       ahead (lead): the easy brilliant move of a player of his strength. Hobbes only looks for ones that give a rook (`rook`). He looks now and then (`see`). */
    if (I.tricks && !hasty && c.full >= 5 && rnd() < I.tricks.see) {
      const T = I.tricks, all = yield* rank(c, T.depth, (o.ms || 450) * 0.7, 700), top = all[0];
      if (top && all.depth >= T.depth - 1 && top.s >= T.lead && offer(c, top.m)) {
        const plainest = all.slice(1, 10).find(l => !offer(c, l.m));
        let piece = 0;
        if (T.rook) { const at = bait(c, top.m, 0); c.make(top.m); piece = at >= 0 ? c.b[at] & 7 : 0; c.undo(); }
        if ((!plainest || top.s - plainest.s >= T.gain) && (!T.rook || piece === 4)) return { m: top.m, how: 'gift', line: yield* ahead(c, top.m, 4, (o.ms || 450) / 8) };
      }
    }
    /* A plan he made a move ago. The other side answered the way he expected, so he goes on with it, as long as it still holds up when he looks again. A
       move he only liked the look of carries no plan: that one was luck, and he moves on. */
    if (o.plan) {
      const m = legal.find(x => C.uci(x) === o.plan);
      if (m !== undefined) {
        const all = yield* rank(c, I.depth[0], (o.ms || 450) / 2, 120), l = all.find(x => x.m === m);
        if (l && l.s >= all[0].s - 35) return { m, how: 'plan', line: o.rest || [] };
      }
    }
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
        // What the other side's last move attacks he always sees, and his queen in danger nearly always.
        if (!all && a !== o.last && !notice(a << 7 | q, M.eye + plain(c, a, q) + (q === t ? 0.09 : 0) + (v === 5 ? 0.18 : 0))) continue;
        done.add(q); worst = Math.max(worst, exchange(c, q));
      }
      s -= worst;
      // A fork he notices: two things attacked at once, and only one of them can be saved.
      if (I.forks && worst < 200) { const k = fork(c, t); if (k && (all || notice(1 << 23 | m & 16383, I.forks))) s += k * 0.7; }
      for (const x of c.legal()) { c.make(x); const dead = c.inCheck() && !c.legal().length; c.undo(); if (dead && (all || notice(1 << 21 | x & 16383, M.net))) { s -= 5000; break; } }
      // Something to take next time is nice to have, and the pieces should stand well.
      c.turn ^= 8; const ep = c.ep; c.ep = -1; s += Math.min(330, risk(c)) * 0.13; c.ep = ep; c.turn ^= 8;
      s += (-evaluate(c) - base - won) * 0.4;
      if (!c.legal().length && !c.inCheck()) s = base > 0 ? -900 : 300;
      if (o.seen && base > 80 && o.seen.get(c.key())) s -= 160;
      c.undo();
      return s;
    }
    const mine = army(c, us), theirs = army(c, us ^ 8), swap = (I.queens || 0) * (base > 300 ? 0.4 : 1);
    if (c.full < 14) {
      let best = -1e9; const worth = new Map();
      for (const m of legal) { const s = look(m, true); worth.set(m, s); best = Math.max(best, s); }
      const habit = known(book[who], c, rnd, m => worth.get(m) >= best - (I.book || 130));
      if (habit !== null) return { m: habit, how: 'book' };
    }
    yield;
    /* Before he moves he looks once more at the move he likes best: does it leave the other side a shot? What he notices he steers clear of, and he looks
       at the next one instead. */
    const decide = (list, how) => {
      const checked = new Set();
      for (let k = 0; k < 6; k++) {
        list.sort((a, b) => b.s - a.s);
        const l = list[0];
        if (!I.sense || checked.has(l)) break;
        checked.add(l);
        if (rnd() < I.sense) { c.make(l.m); l.s -= shot(c); c.undo(); }
      }
      list.sort((a, b) => b.s - a.s);
      return { m: list[0].m, how };
    };
    /* A gift: a move that offers a piece where taking it is poison, with check or close to the other king, or anywhere at all when his own reckoning says it is as
       good as the best move (sound). Gives how much it offers, 0 for no gift, and -1 for one he does not see. */
    const poison = (m, sound) => {
      const G = I.gifts; if (!G) return 0;
      const v = offer(c, m); if (!v) return 0;
      c.make(m); const check = c.inCheck(); c.undo();
      if (!check && !sound && far(m >> 7 & 127, c.kings[(us ^ 8) >> 3]) > (G.near || 3)) return 0;
      return notice(1 << 22 | m & 16383, (c.b[m & 127] & 7) === 2 ? G.knight : G.see) ? v : -1;
    };
    // Few pieces, clear lines: this is where they are at their sharpest.
    if (!hasty && rnd() < I.reach[mine + theirs <= 1400 ? 2 : mine + theirs <= 2700 ? 1 : 0]) {
      const all = yield* rank(c, I.depth[mine + theirs <= 1400 ? 1 : 0], o.ms || 450, 450), alone = !theirs && mine >= 500, king = us ? 8 >> 3 : 0;
      // A sacrifice he does not see is not there for him. What he does see he measures against the best of the rest.
      const best = Math.max(...all.map(l => l.s)), pure = !!all.length && !!offer(c, all[0].m);
      for (const l of all) l.g = poison(l.m, l.s >= best - 30);
      // Before he gives something away he sometimes asks whether it can be given back, and leaves the gift where it can.
      if (I.gifts) for (const l of all) if (l.g > 0 && rnd() < I.gifts.counter) { c.make(l.m); if (returned(c, l.s, 2)) l.g = -1; c.undo(); }
      // A sacrifice he has seen that costs him next to nothing is the move he was looking for: he plays it rather than the plain best one.
      const gems = all.filter(l => l.g > 0 && l.s >= best - 30).sort((a, b) => b.s - a.s);
      if (gems.length) return { m: gems[0].m, how: 'gift', pure, line: yield* ahead(c, gems[0].m, 4, (o.ms || 450) / 8) };
      // He wants the queens on the board.
      if (I.queens) for (const l of all) if (trades(c, l.m)) l.s -= swap;
      const lines = all.some(l => l.g >= 0) ? all.filter(l => l.g >= 0) : all, top = Math.max(...lines.map(l => l.s)), list = [];
      for (const l of lines) {
        if (l.s < top - (l.g > 0 ? I.gifts.room : 60)) continue;
        let s = (l.s - top) * (l.g > 0 ? 0.55 : 0.8) + I.taste(c, l.m) * (alone ? 0.2 : 0.7) + (l.g > 0 ? I.gifts.love : 0) + gauss(rnd) * (alone ? 6 : I.care);
        c.make(l.m);
        // Alone against his pieces, a king is driven to the edge, and his own king comes along to help.
        if (alone) { const k = c.kings[(us ^ 8) >> 3], box = Math.max(Math.abs((k & 7) - 3.5), Math.abs((k >> 4) - 3.5)); let room = 0; for (const x of c.legal()) if ((x & 127) === k) room++; s += box * 22 - room * 9 - far(k, c.kings[king]) * 12; }
        if (o.seen && base > 80 && o.seen.get(c.key())) s -= 160;
        c.undo();
        list.push({ m: l.m, s });
      }
      // He calculated this one, so it comes with an idea: what he expects next, and what he means to play then.
      const r = decide(list, 'sharp'); r.pure = pure; r.line = yield* ahead(c, r.m, 4, (o.ms || 450) / 8);
      return r;
    }
    const list = [];
    for (const m of legal) { list.push({ m, s: look(m, false) + I.taste(c, m) * M.likes + gauss(rnd) * M.whim - (I.queens && trades(c, m) ? swap : 0) }); yield; }
    return decide(list, how);
  }
  // The line he expects after his move `m`: the best answer, his best move after that, and so on, `n` moves in all, in letters.
  function* ahead(c, m, n, ms) {
    const line = []; let made = 0;
    c.make(m);
    for (let i = 0; i < n; i++) { const r = yield* seek(c, 3, ms); if (r.m === null || r.m === undefined) break; line.push(C.uci(r.m)); c.make(r.m); made++; }
    for (; made > 0; made--) c.undo();
    c.undo();
    return line;
  }
  // What he is about to do, for the one who speaks for him: does this move offer a piece (`offer`), and how does he think he stands (`s`)?
  function* play1(who, c, rnd, o) {
    const s = evaluate(c), r = yield* bot(who, c, rnd, o), cap = VAL[c.b[r.m >> 7 & 127] & 7];
    c.make(r.m); r.offer = !!c.legal().length && risk(c) - cap >= 200; c.undo(); r.s = s;
    return r;
  }
  const pokpong = (c, rnd, o) => play1('pokpong', c, rnd, o), hobbes = (c, rnd, o) => play1('hobbes', c, rnd, o), shin = (c, rnd, o) => play1('shin', c, rnd, o);

  return { rush(ms) { patience = ms; }, evaluate, rank, analyse, seek, bestMove, exchange, offer, counter, smother, shot, trades, wing, pinner, artist, facts, brilliant, capped, great, lever, bulk, deficit, bait, NONE, weigh, assess, grade, chance, pokpong, hobbes, shin, finish, HABITS, MINDS, memory, book, MATE, VAL };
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
      *bot(d) {
        const g = setup(d), seen = new Map(), last = g.moves[g.moves.length - 1];
        for (const k of g.keys) seen.set(k, (seen.get(k) || 0) + 1);
        // Did he give a piece away in one of his last three moves, and is he still behind for it? Then he is in the middle of an attack.
        let fury = false;
        if (E.deficit(g.pos) >= 150) { const h = new C.Game(d.start), n = g.moves.length; for (let i = 0; i < n; i++) { if (i >= n - 6 && (n - i) % 2 === 0 && E.offer(h.pos, g.moves[i].m) >= 110) fury = true; h.play(g.moves[i].m); } }
        const r = yield* E[d.who](g.pos, Math.random, { seen, last: last ? last.to : -1, ms: d.ms, plan: d.plan, rest: d.rest, fury });
        return { uci: C.uci(r.m), how: r.how, offer: r.offer, s: r.s, line: r.line || null };
      },
      *hint(d) {
        const r = yield* E.seek(setup(d).pos, 6, d.ms || 600);
        return { uci: r.m === null ? null : C.uci(r.m), s: r.s };
      },
      // Rate the last move that was played.
      *grade(d) {
        const g = setup(d), last = g.undo(), prev = g.moves[g.moves.length - 1];
        const r = yield* E.grade(g.pos, last.m, prev && prev.captured ? prev.to : -1, d), name = m => { const u = C.uci(m), san = g.playUci(u).san; g.undo(); return [u, san]; };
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
    const src = `const BOT_GAMES=${JSON.stringify(BOT_GAMES)};const CC=(${ChessCore})();const H=(${handlers})(CC,(${EngineCore})(CC));` +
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
    /* Many questions at once, shared out among a few helpers that are sent home afterwards, so the bot himself stays free to play. The last one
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
