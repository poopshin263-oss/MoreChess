/* A hurried player who only clicks. Loaded into the running site by the checks, never published.
   `Clicks.storm(n)` plays random premoves, captures, promotions and slips of the hand while a stand-in for Pokpong answers at random moments,
   and looks at the board after each one: is every piece where it belongs, is nothing left behind, does the picker belong to a real move? */
const Clicks = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, any = l => l[Math.floor(rnd() * l.length)];
  const P = () => Play.peek(), B = () => P().board, wait = ms => new Promise(r => setTimeout(r, ms));
  const at = s => B().spot(s);
  function send(type, target, x, y, kind) {
    target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: type === 'pointerup' ? 0 : 1, isPrimary: true, pointerId: 1, pointerType: kind || 'mouse' }));
  }
  // One click on a square. `shaky` moves the pointer a little between down and up. A finger is followed by the click a browser adds by itself.
  async function tap(s, o) {
    o = o || {};
    const [x, y] = at(s), dx = o.shaky ? rnd() * 12 - 6 : 0, dy = o.shaky ? rnd() * 12 - 6 : 0, root = B().root;
    send('pointermove', root, x, y, o.kind);
    send('pointerdown', root, x, y, o.kind);
    if (o.hold) await wait(o.hold);
    if (o.shaky) send('pointermove', root, x + dx, y + dy, o.kind);
    send('pointerup', root, x + dx, y + dy, o.kind);
    if (o.kind === 'touch') { const n = document.elementFromPoint(x, y); if (n) n.click ? n.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y, detail: 1 })) : 0; }
  }
  // A choice in the promotion picker, the way a mouse makes it.
  function choose(q) {
    const b = B().promoEl.querySelector(`[data-q="${q}"]`), r = b.getBoundingClientRect();
    send('pointerdown', b, r.left + 5, r.top + 5); send('pointerup', b, r.left + 5, r.top + 5);
    b.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
  }
  // Everything that could be wrong with the picture, in words.
  function faults() {
    const b = B(), out = [], men = [...b.pcsEl.children], want = b.pieces.slice();
    if (b.pending) { want[b.pending.to] = want[b.pending.from]; want[b.pending.from] = 0; }
    const n = want.filter(Boolean).length;
    if (men.length !== n) out.push(`${men.length} pieces on the screen, ${n} on the board`);
    for (const s of CC.SQUARES) {
      const e = b.els.get(s);
      if (!!e !== !!want[s]) { out.push(`${CC.name(s)} is ${e ? 'not empty' : 'empty'}`); continue; }
      if (!e) continue;
      const [x, y] = b.xy(s), t = e.el.style.transform.match(/-?[\d.]+(?=%)/g) || [], use = e.el.querySelector('use'), svg = e.el.querySelector('svg');
      if (e.p !== want[s]) out.push(`${CC.name(s)} holds the wrong piece`);
      if (+t[0] !== x * 100 || +t[1] !== y * 100) out.push(`${CC.name(s)} is drawn somewhere else: ${e.el.style.transform}`);
      if (use.getAttribute('href') !== '#pc' + (e.p & 7) || svg.classList.contains('blk') !== !!(e.p & 8)) out.push(`${CC.name(s)} looks like another piece`);
    }
    const up = b.pcsEl.querySelectorAll('.pc-up').length;
    if (up > (b.sel === null ? 0 : 1)) out.push(`${up} pieces are lifted`);
    if (b.promoEl.hidden !== !b.pending) out.push('the picker does not belong to a move');
    if (b.root.classList.contains('grab')) out.push('the board still thinks something is held');
    return out;
  }
  // Pokpong's place is taken by somebody who plays any legal move after `lo` to `hi` milliseconds.
  let real = null;
  function stub(lo, hi) {
    if (!real) real = Brain.ask;
    Brain.ask = async (kind, d) => {
      if (kind !== 'bot') return { great: false, s: 0, uci: null };
      const g = new CC.Game(d.start); for (const u of d.moves) g.playUci(u);
      await wait(lo + rnd() * (hi - lo));
      const l = g.pos.legal(); return { uci: l.length ? CC.uci(any(l)) : null, how: 'book' };
    };
  }
  const unstub = () => { if (real) Brain.ask = real; real = null; };
  const FENS = ['r1bqk1nr/1PPn1ppp/8/8/8/5N2/1pp2PPP/R1BQK2R w KQkq - 0 1', '4k3/1P1P1P2/2r1r3/8/8/2R1R3/1p1p1p2/4K3 w - - 0 1', 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 3'];

  async function storm(rounds, ms) {
    const bad = [], t0 = performance.now(), done = { pre: 0, move: 0, promo: 0, cancel: 0, rounds: 0 };
    stub(40, 420);
    for (let r = 0; r < rounds && performance.now() - t0 < (ms || 36000); r++) {
      done.rounds++;
      Play.begin({ colour: r % 4 === 3 ? 'b' : 'w', clock: 'none', quiet: true, start: FENS[r % 3] });
      const trail = [];
      for (let k = 0; k < 14 && P().phase === 'game'; k++) {
        const b = B(), me = P().human, kind = rnd() < 0.3 ? 'touch' : 'mouse', own = CC.SQUARES.filter(s => b.pieces[s] && (b.pieces[s] & 8) === me && b.ctl.pick(s) && b.ctl.targets(s).length);
        if (b.pending) {
          const q = any([5, 2, 4, 3, 5, 0, -1]);
          trail.push('pick ' + q);
          if (q < 0) { await tap(any(CC.SQUARES), { kind }); done.cancel++; } else { choose(q); done.promo++; }
        } else if (own.length) {
          // Pawns about to promote come first, then anything.
          const ripe = own.filter(s => (b.pieces[s] & 7) === 1 && (s >> 4) === (me ? 1 : 6)), s = ripe.length && rnd() < 0.6 ? any(ripe) : any(own), t = any(b.ctl.targets(s)).to, waiting = P().queue.length;
          trail.push(CC.name(s) + CC.name(t) + (kind === 'touch' ? ' touch' : ''));
          if (b.sel !== s) await tap(s, { kind, shaky: rnd() < 0.4, hold: rnd() < 0.3 ? 60 : 0 });
          await wait(rnd() * 90);
          const was = P().queue.length + P().moves.length;
          await tap(t, { kind, shaky: rnd() < 0.3 });
          if (kind === 'touch' && b.pending && false) trail.push('!');
          if (P().queue.length > waiting) done.pre++; else if (P().queue.length + P().moves.length > was) done.move++;
        }
        if (rnd() < 0.1) await tap(any(CC.SQUARES), { kind });
        if (rnd() < 0.07) b.ctl.cancel();
        await wait(rnd() < 0.5 ? rnd() * 120 : 240);
      }
      await wait(760);
      const f = faults();
      if (f.length) bad.push({ round: r, f: f.slice(0, 4), trail: trail.slice(-8).join(', ') });
      await wait(10);
    }
    unstub();
    return { done, broken: bad.length, bad: bad.slice(0, 5) };
  }
  return { storm, tap, choose, faults, stub, unstub, wait, send, FENS };
})();
