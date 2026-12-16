/* What is the other side about to do? `Threats.of(position)` looks at a position as if the side to move passed, and gives back arrows for the board: a mate on the
   next move, a piece or a pawn that could be won, a pawn about to become a queen. In check it is the check itself. At most three, the worst one first.
   The setting "Threat arrows" decides whether anybody sees them. */
const Threats = (() => {
  const VAL = [0, 1, 3, 3, 5, 9, 99], MOST = 3;
  // What can be won by taking on one square, if both sides keep taking back with their cheapest piece, and the move that starts it.
  function swap(c, sq) {
    let low = null, v = 1e9;
    for (const m of c.pseudo(true)) {
      if (CC.to(m) !== sq) continue;
      const w = VAL[c.b[CC.from(m)] & 7];
      if (w >= v) continue;
      const us = c.turn;
      c.make(m); const ok = !c.attacked(c.kings[us >> 3], us ^ 8); c.undo();
      if (ok) { low = m; v = w; }
    }
    if (low === null) return { gain: 0, m: null };
    const win = VAL[c.b[sq] & 7];
    c.make(low); const gain = win - swap(c, sq).gain; c.undo();
    return { gain: Math.max(0, gain), m: low };
  }
  function of(pos) {
    const c = new CC.Chess(pos.fen()), me = c.turn, king = c.kings[me >> 3], found = new Map();
    const add = (f, t, worth) => { const k = f << 7 | t, old = found.get(k); if (!old || old.worth < worth) found.set(k, { from: f, to: t, worth }); };
    const checked = c.inCheck();
    c.turn ^= 8; c.ep = -1;
    if (checked) { for (const m of c.pseudo(true)) if (CC.to(m) === king) add(CC.from(m), king, 100); }
    else {
      for (const m of c.legal()) {
        c.make(m);
        if (c.inCheck() && !c.legal().length) add(CC.from(m), CC.to(m), 200);
        else if (CC.promo(m) === 5 && !c.attacked(CC.to(m), me)) add(CC.from(m), CC.to(m), 8);
        c.undo();
      }
      for (const s of CC.SQUARES) if (c.b[s] && (c.b[s] & 8) === me && s !== king) { const r = swap(c, s); if (r.m !== null && r.gain > 0) add(CC.from(r.m), s, r.gain); }
    }
    return [...found.values()].sort((a, b) => b.worth - a.worth).slice(0, MOST).map(({ from, to }) => ({ from, to, col: 'coral', slim: true }));
  }
  return { of, on: () => Prefs.arrowThreats };
})();
