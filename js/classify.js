/* What was a move worth? Stockfish (stock.js) looks at the position before it and the one after it; this file compares the two, decides about a mark and puts
   it into words. Without Stockfish the engine of the site does the looking, see grade() in engine.js, and everything else stays the same. */
const Classify = (() => {
  const key = game => game.keys[game.keys.length - 1], MATE = 100000;
  const E = EngineCore(CC), { VAL, exchange } = E;

  // How likely a position is to be won, from 0 to 100, for the side that `s` is about.
  const chance = s => s > MATE - 200 ? 100 : s < 200 - MATE ? 0 : 100 / (1 + Math.exp(-0.00368 * s));
  const drop = r => Math.max(0, chance(r.s) - chance(r.p)), bad = k => k === 'mistake' || k === 'blunder';

  /* The rest of a game is a better judge than any search: it is already played. A mark that the next moves prove wrong is taken back.
     A blunder was none if the player stands as well as before a few moves later, though the other side made no mistake worth naming. A great move
     was none if its promise melts away, though the player did nothing wrong. `R` holds the plain answers, `i` is the move in question. */
  function stands(R, i) {
    const r = R[i], wrong = bad(r.kind), claim = chance(wrong ? r.s : r.p);
    let slack = wrong ? drop(r) * 0.5 : 10;
    for (let j = i + 1; j < Math.min(R.length, i + 25); j++) {
      const q = R[j], own = (j - i) % 2 === 0;
      if (!q || !q.depth) continue;
      const now = own ? chance(q.s) : 100 - chance(q.s);
      if (wrong ? now >= claim - 4 : now <= claim - 18) return false;
      // From here on it may be somebody's fault.
      if (own !== wrong && (bad(q.kind) || (slack -= drop(q)) < 0)) return true;
    }
    return true;
  }

  /* ---------- one move ---------- */
  /* `A` is what Stockfish says about the position before the move, `B` about the one after it, or null if the game is over there.
       blunder, mistake  it throws away a large part of the chance to win. A game that is still won, or was lost already, is judged more mildly
       great             the one good move in a position where that mattered: the right capture, the right pawn break, a mating net, a pawn sacrifice,
                         the move of a gambit or a famous trap from the books, and more: see great() in engine.js
       brilliant         a sound sacrifice of a piece, a promotion to less than a queen that does more than a queen, or a pawn given up so a passed pawn
                         runs: see brilliant() in engine.js
     `maybe` is true while a closer look could change the answer.                                                                                       */
  function weigh(c, m, A, B, o) {
    const u = CC.uci(m), top = A.lines[0], legal = c.legal(), many = legal.length, to = CC.to(m), cap = VAL[c.b[to] & 7];
    const out = { kind: null, best: top.uci, s: top.s, p: 0, depth: A.depth, reply: B ? B.lines[0].uci : null, lost: 0, won: 0, mates: false, allows: false, missed: false, maybe: false };
    c.make(m);
    const ended = !c.legal().length, mate = ended && c.inCheck(), kept = cap - exchange(c, to);
    c.undo();
    const f = ended ? E.NONE : E.facts(c, m);
    const own = A.lines.find(l => l.uci === u), rest = A.lines.find(l => l.uci !== u);
    let p = mate ? MATE - 1 : ended || !B ? 0 : -B.lines[0].s;
    // The same search has looked at both moves: that is the fairest comparison there is.
    if (top.uci === u) { if (o.close || Math.abs(chance(p) - chance(top.s)) < 8) p = Math.max(p, top.s); else out.maybe = true; } else if (own && o.close) p = Math.min(Math.max(p, own.s), top.s);
    out.p = p; out.s = Math.max(top.s, p);
    // A move worth the same as Stockfish's choice, to a tenth of a pawn, is as good as best: no other move is shown in its place.
    if (p >= top.s - 12) out.best = u;
    // A mate needs no mark. A stalemate is judged like any other move: it may throw a win away, or save a lost game.
    if (many < 2 || mate) return out;
    out.drawn = ended;
    const fall = chance(out.s) - chance(p), other = rest ? rest.s : null, gap = other === null ? 0 : chance(p) - chance(other), won = chance(p) >= 75;
    const allows = p < 200 - MATE, missed = top.s > MATE - 200 && p < MATE - 200;
    // Lost for good already: no marks. Allowing a mate there is no news either, when the game was all but lost anyway.
    if (chance(out.s) < (allows ? 25 : 14)) return out;
    if ((fall >= 8 || (missed && fall >= 6)) && (fall < 40 || !o.close)) out.maybe = fall >= 14 || !o.book || missed;
    if (fall >= 20 || (fall >= 12 && !o.book) || (missed && fall >= 6)) {
      out.missed = missed; out.allows = allows;
      // Still clearly winning, or still mating: no mark. Letting a forced mate go is one, a mistake at most while the game stays won.
      if (won && !missed) return out;
      // What it costs: the piece the best answer wins, or the one the better move would have won.
      const r = out.reply && (c.make(m), c.fromUci(out.reply));
      if (r !== null) { const t = CC.to(r), w = c.b[t] & 7; c.make(r); if (w > 1 && VAL[w] - exchange(c, t) >= 200) out.lost = w; c.undo(); c.undo(); }
      const b = c.fromUci(top.uci), t = CC.to(b), w = c.b[t] & 7;
      if (w > 1) { c.make(b); if (VAL[w] - exchange(c, t) >= 200) out.won = w; c.undo(); }
      if (fall < 15 && !out.lost && !out.won && !out.allows && !out.missed) return out;
      out.kind = !won && (fall >= 20 || (fall >= 14 && (out.lost || out.allows))) ? 'blunder' : 'mistake';
      return out;
    }
    if (many < 4 || other === null) return out;
    // A first look is never enough for praise; it only says where to look again.
    const ease = o.close ? 0 : 1, recapture = !!cap && to === o.prevTo;
    // What a line not among the ones Stockfish looked at is worth: at most what the weakest of them is worth.
    const worth = x => { const q = A.lines.find(l => l.uci === CC.uci(x)); return q ? q.s : A.lines.length >= 3 ? A.lines[A.lines.length - 1].s : null; };
    let held = '';
    if (!recapture) {
      // What a queen would have been worth in place of a smaller piece: nothing if she stalemates.
      const queen = f.queen === null ? null : f.stale ? 0 : worth(f.queen);
      // Whether the best answer takes what was offered, for a move that also threatens mate in one.
      let taken = false;
      if (f.given && f.threat && out.reply) { c.make(m); const r = c.fromUci(out.reply); if (r !== null) { const t = c.b[CC.to(r)] & 7; taken = t > 1 && t < 6; } c.undo(); }
      const v = { p, best: out.s, fall, other, queen, taken }, why = E.brilliant(v, f, o, ease);
      held = E.capped(v, f, o, ease);
      if (why) {
        if (!o.close) { out.maybe = true; return out; }
        return Object.assign(out, { kind: 'brilliant', why, gambit: why === 'gambit' ? o.gambit : null, under: why === 'under' ? CC.promo(m) : 0, stale: why === 'under' && f.stale });
      }
    }
    if (fall > 12) return out;
    // How long it took to see it: the first step from which this move stayed the best one to the end.
    let found = A.early.length; while (found > 1 && (A.early[found - 1] === undefined || A.early[found - 1] === u)) found--;
    out.found = found;
    // Was the piece simply running away? `hung` is what the other side could have won by taking it where it stood.
    const ep = c.ep; c.turn ^= 8; c.ep = -1; const hung = exchange(c, CC.from(m)); c.turn ^= 8; c.ep = ep;
    const s = { f, fall, many, check: c.inCheck(), cap: !!cap, kept, recapture, fled: hung >= 200 && !(cap && kept >= 200) && p < MATE - 200 && p - other < hung + 150, down: E.deficit(c), few: E.bulk(c) <= 1800, lever: E.lever(c, m),
      book: o.book, gambit: o.gambit, plain: o.plain, hidden: found >= 5 - ease * 2, bigger: cap && f.big !== null ? worth(f.big) : null,
      // What taking the piece that was left standing is worth, and whether the move gives check.
      declined: !cap && f.free ? worth(f.free) : null, checks: f.checks,
      // Only the engine's own first choice can be great. A first look only says where to look again.
      // A move worth the same as Stockfish's choice, to a tenth of a pawn, counts as its choice too.
      first: top.uci === u || p >= top.s - 12 || (!o.close && fall < 3), capped: held };
    const why = E.great(p, other, s, ease);
    if (why) {
      if (!o.close) out.maybe = true;
      else Object.assign(out, { kind: 'great', why, mates: p > MATE - 200, gambit: why === 'gambit' ? o.gambit : why === 'trap' ? o.plain : null, took: cap ? c.b[to] & 7 : 0, over: f.big !== null ? c.b[CC.to(f.big)] & 7 : 0, free: why === 'decline' && f.free ? c.b[CC.to(f.free)] & 7 : 0 });
    }
    return out;
  }

  /* Judge move `i` of a game. First a quick look at both positions, then, if anything about the move is special, a long one. */
  async function one(game, i, o) {
    o = Object.assign({ rank: 1, quick: 60000, long: 320000, alive: () => true }, o);
    const g = new CC.Game(game.start), moves = game.moves.map(m => m.uci);
    for (const u of moves.slice(0, i)) g.playUci(u);
    const m = g.pos.fromUci(moves[i]), prev = game.moves[i - 1], ctx = Object.assign({ ply: i, prevTo: prev && prev.captured ? prev.to : -1 }, o.ctx || about(game, i));
    const after = new CC.Game(game.start); for (const u of moves.slice(0, i + 1)) after.playUci(u);
    const ended = after.status().over, ask = (n, nodes, fresh) => Stock.look({ start: game.start, moves: moves.slice(0, n), nodes, lines: 3, rank: o.rank, fresh });
    const pair = async (nodes, fresh) => { const [A, B] = await Promise.all([ask(i, nodes, fresh), ended ? null : ask(i + 1, nodes, false)]); return A && (B || ended) && o.alive() ? [A, B] : null; };
    let two = await pair(o.quick, false);
    if (!two) return null;
    let r = weigh(g.pos, m, two[0], two[1], ctx);
    if (r.maybe) { two = await pair(o.long, true); if (!two) return null; r = weigh(g.pos, m, two[0], two[1], Object.assign(ctx, { close: true })); }
    const name = (c, u) => { const x = u ? c.fromUci(u) : null; return x === null ? null : c.san(x); };
    r.bestSan = name(g.pos, r.best); r.replySan = name(after.pos, r.reply);
    return r;
  }
  // Which moves come out of a book, which belong to a famous slip, which one is the books' answer to the slip just before it, which one gives something away
  // in a gambit (its name), and which one is the sacrifice of a famous trap (its name).
  function about(game, i) {
    let book = false, slip = null;
    for (let n = 0; n <= i; n++) { const k = game.keys[n + 1]; book = OPENING_INDEX.book.has(k) || TRAPS.has(k); slip = OPENING_INDEX.slips.get(k) || null; }
    const k = game.keys[i + 1], was = OPENING_INDEX.slips.get(game.keys[i]), move = game.moves[i];
    return { book, slip, answer: was && was.answer && move && move.uci === was.answer ? was : null, gambit: GAMBITS.get(k) || null, plain: PLAIN_TRAPS.get(k) || null, sacked: sacks(game, i) };
  }
  // Where the player left a piece to be taken with their last move: a sacrifice right after that one is a second one, see sac() in engine.js.
  function sacks(game, i) {
    const out = [], g = new CC.Game(game.start);
    for (let j = 0; j < i; j++) {
      const u = game.moves[j].uci;
      const s = j === i - 2 ? E.bait(g.pos, g.pos.fromUci(u), 110) : -1;
      g.playUci(u);
      // The square of what was offered, and what it is worth.
      if (s >= 0) out.push([s, VAL[g.pos.b[s] & 7]]);
    }
    return out;
  }
  // The books have the last word on a famous slip, and on what should have been played. `best` is drawn as an arrow, so it is never the slip itself.
  // They also know the answer that punishes it (`a`): finding that is great, a checkmate too, and a book move too.
  function famous(game, i, r, s, a) {
    if (a && r && !bad(r.kind) && drop(r) < 1) return Object.assign({}, r, { kind: 'great', why: 'answer', famous: true, slip: a.slip, mates: r.p > MATE - 200, best: game.moves[i].uci, bestSan: null });
    if (!s || !r || r.kind === 'blunder') return r;
    const move = san => { const c = new CC.Game(game.start); for (const m of game.moves.slice(0, i)) c.playUci(m.uci); const m = c.pos.fromSan(san); return m === null ? null : CC.uci(m); };
    return Object.assign({}, r, { kind: s.kind, famous: true, ...(s.better ? { bestSan: s.better, best: move(s.better) } : r.best === game.moves[i].uci ? { bestSan: null, best: null } : {}) });
  }

  /* ---------- a whole game ---------- */
  /* `tell(i, r)` gets the answer for move `i`, from the last move to the first. A move that is part of a known opening is never called a mistake, nor great: the
     book found it first. A sacrifice of a piece that works is brilliant all the same, even out of a book; the pawn of a gambit and the sacrifice of a famous trap
     are great. */
  async function run(game, alive, tell) {
    const n = game.moves.length, raw = new Array(n), books = game.moves.map((m, i) => about(game, i));
    let at = n - 1;
    const hear = (i, a) => { raw[i] = a || {}; for (; at >= 0 && raw[at]; at--) pass(at, raw[at]); };
    const pass = (i, r) => { if (r.kind && !stands(raw, i)) r = Object.assign({}, r, { kind: null, withdrawn: r.kind }); tell(i, famous(game, i, r, books[i].slip, books[i].answer)); };
    if (!await Stock.best()) return old(game, alive, hear);
    let next = n - 1;
    const lane = async () => { while (next >= 0 && alive()) { const i = next--, r = await one(game, i, { rank: 0, alive }).catch(() => null); if (alive()) hear(i, r); } };
    await Promise.all(Array.from({ length: Stock.lanes + 1 }, lane));
  }
  function old(game, alive, hear) {
    const moves = game.moves.map(m => m.uci);
    return Brain.many('grade', moves.map((u, i) => { const { book, gambit, plain, sacked } = about(game, i); return { start: game.start, moves: moves.slice(0, i + 1), ply: i, book, gambit, plain, sacked, ms: Brain.threaded ? 160 : 90, deep: Brain.threaded ? 1100 : 900 }; }), hear, alive);
  }
  // The last move of a game that is still going on, for the marks on the board.
  async function last(game, alive) {
    const i = game.moves.length - 1, a = about(game, i);
    if (i < 0) return null;
    if (!await Stock.load()) { const r = await Brain.ask('grade', { start: game.start, moves: game.moves.map(m => m.uci), ply: i, book: a.book, gambit: a.gambit, plain: a.plain, sacked: a.sacked, ms: 90, deep: 400 }); return alive() ? famous(game, i, r, a.slip, a.answer) : null; }
    const g = { start: game.start, moves: game.moves.slice(), keys: game.keys.slice() }, r = await one(g, i, { rank: 2, quick: 50000, long: 240000, alive, ctx: a });
    return r && alive() ? famous(g, i, r, a.slip, a.answer) : null;
  }

  const count = (grades, game, colour, kind) => grades.reduce((n, r, i) => n + (r && r.kind === kind && game.moves[i].colour === colour ? 1 : 0), 0);
  // How close somebody came to the best moves, from 0 to 100. One bad move weighs more than one good one.
  function accuracy(grades, game, colour) {
    const all = grades.map((r, i) => r && r.depth && game.moves[i].colour === colour ? Math.max(2, Math.min(100, 103.17 * Math.exp(-0.04354 * drop(r)) - 3.17)) : null).filter(x => x !== null);
    return all.length ? (all.reduce((a, b) => a + b) / all.length + all.length / all.reduce((a, b) => a + 1 / b, 0)) / 2 : null;
  }

  // One or two plain sentences about a rated move. They stay true whoever played it.
  function words(r, rec) {
    const K = Rate.KINDS[r.kind];
    let text;
    const wins = r.p >= 150;
    if (r.kind === 'brilliant') text = r.why === 'gambit' ? `The <b>${r.gambit}</b>: a whole piece is given for the attack, and it holds up.` : r.why === 'under' ? (r.stale ? `A queen would have been stalemate. The ${Art.WORDS[r.under]} wins.` : `A ${Art.WORDS[r.under]} does more here than a queen would.`) : r.why === 'passer' ? 'A pawn given up so a passed pawn can run. Nothing else wins.' : 'A real sacrifice, and it works.';
    else if (r.kind === 'great') text = ({
      trap: `The famous sacrifice of the <b>${r.gambit}</b>. It works, but every book teaches it.`,
      answer: `The answer every book gives to <b>${r.slip}</b>${r.mates ? ': checkmate!' : ', and it wins.'}`,
      gambit: `The <b>${r.gambit}</b>: a pawn for quick development and an attack.`,
      mate: 'This starts a checkmate that cannot be stopped.',
      pawn: 'A pawn given up, and nothing else comes close.',
      smaller: r.took && r.over ? `Taking the ${Art.WORDS[r.took]} is right here. Taking the ${Art.WORDS[r.over]} would be worse.` : 'The smaller capture is the right one here.',
      capture: 'The right capture out of several.',
      break: 'The right pawn break, at the right moment.',
      ending: wins ? 'The one move that wins this ending.' : 'The one move that holds this ending.',
      cage: 'The queen is trapped. Wherever she goes, she is lost.',
      decline: r.free ? `The ${Art.WORDS[r.free]} could be taken, but this is even better.` : 'A free piece could be taken, but this is even better.',
      quiet: 'A quiet move, and clearly the strongest one. Not easy to find.',
      kick: 'It chases a piece back: every safe square it has lies behind it.',
      lift: 'A rook lift. The rook swings up to join the attack.',
      retreat: 'Back to the one right square. Every other one was worse.',
      resac: 'Another piece thrown in, and the attack rolls on.',
      press: 'The attack goes on with check, and the piece is still on offer.',
      attack: 'Check, and the attack goes on. Nothing else keeps it alive.',
      trade: 'A piece for a piece, at exactly the right moment.',
      danger: 'A piece is left hanging, but the threat is bigger. Danger levels!'
    })[r.why] || (r.mates ? 'This starts a checkmate that cannot be stopped.' : wins ? 'The one move that wins here.' : 'The one move that holds everything together.');
    else {
      text = r.famous ? 'Every opening book warns about this move.' : r.drawn ? 'That is stalemate, so the game ends in a draw.' : r.allows ? 'This allows a checkmate that cannot be stopped.' : r.missed ? 'There was a forced checkmate here.' : r.lost && r.replySan ? `Now ${r.replySan} wins the ${Art.WORDS[r.lost]}.` : r.best && r.won ? `A ${Art.WORDS[r.won]} could be won here.` : 'It gives away a good part of the position.';
      if (r.bestSan) text += ` Better was <b>${r.bestSan}</b>.`;
    }
    return { title: `${rec.san}: <span class="mk">${K.name}</span>`, text };
  }
  return { run, one, last, count, accuracy, words, stands, chance, weigh };
})();
