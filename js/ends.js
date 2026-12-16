/* The end of a game, played by the two kings themselves, see acts.js: whoever resigns waves a white flag, whoever runs out of time holds a ringing alarm clock,
   a king that is mated tips over, the winner jumps for joy, and after a draw both hold up a half. Each of them wears a mark of its own, made like the badges of
   the moves: a green crown, a red flag, a clock, a king that has fallen, and a half in black and white. */
const Ends = (() => {
  const NAME = { win: 'Victory', resign: 'Resigned', time: 'Out of time', mate: 'Checkmated', draw: 'Draw' }, on = new Map(), REST = 12000;
  // What each side does and which mark it gets. `end` is { winner: 0, 8 or null, reason }.
  const role = (end, colour) => end.winner === null ? ['even', 'draw'] : end.winner === colour ? ['win', 'win'] : /resign/.test(end.reason) ? ['flag', 'resign'] : /time/.test(end.reason) ? ['late', 'time'] : ['fall', 'mate'];
  // The mark of the game as a whole: how it was decided.
  const mark = end => end.winner === null ? 'draw' : /resign/.test(end.reason) ? 'resign' : /time/.test(end.reason) ? 'time' : 'win';

  function clear(board) {
    const run = on.get(board);
    if (!run) return;
    on.delete(board); clearTimeout(run.timer); cancelAnimationFrame(run.raf);
    for (const k of run.kings) { k.suit.off(); if (k.box.firstElementChild && k.box.isConnected) k.box.replaceWith(k.box.firstElementChild); k.tag.remove(); k.el.classList.remove('pc-star'); }
  }

  /* Puts the two kings of `board` on stage. `quiet` is for coming back to the last move of a game that ended before: no sound and no waiting. Asking again
     for what is already being played changes nothing. */
  function play(board, end, quiet) {
    const key = [end.winner, end.reason].join(), was = on.get(board);
    if (was && was.key === key && was.kings.every(k => k.el.isConnected && k.box.isConnected)) return;
    clear(board);
    const run = { key, kings: [], raf: 0, timer: 0 };
    on.set(board, run);
    const start = () => {
      for (const [s, e] of board.els) {
        if ((e.p & 7) !== 6) continue;
        const [act, badge] = role(end, e.p & 8), art = e.el.querySelector('.pc-art');
        if (!art) continue;
        if (e.el.act) { e.el.act.cancel(); e.el.act = null; }
        const box = document.createElement('i'), tag = document.createElement('i');
        box.className = 'ak-box'; art.replaceWith(box); box.append(art);
        tag.className = 'ak-mark'; tag.innerHTML = Rate.badge(badge) + `<span class="sr">${NAME[badge]}</span>`;
        e.el.append(tag); e.el.classList.add('pc-star');
        run.kings.push({ s, p: e.p, el: e.el, box, tag, act, suit: Acts.dress(box, e.p) });
        if (!quiet) for (const [t, name] of Acts.CUES[act]) Sound.play(name, t);
      }
      const t0 = performance.now() - (quiet ? 900 : 0), still = !Motion.on;
      const step = () => {
        if (on.get(board) !== run) return;
        const l = performance.now() - t0, done = still || l > REST;
        for (const k of run.kings) {
          // Near the right edge everything is held out to the left, and the mark changes sides with it.
          const left = board.xy(k.s)[0] > 5, w = Acts.pose(k.act, done ? Acts.STILL[k.act] : l, k.p, Acts.ways(0, left)), flat = done && k.act !== 'fall', v = done ? 1 : Math.max(0, 1 - Math.exp(-(l - 420) / 95) * Math.cos((l - 420) / 66));
          k.suit.paint(w);
          k.box.style.transform = flat ? 'none' : `translate(${(w.x * 100).toFixed(2)}%,${(-w.y * 100).toFixed(2)}%) rotate(${w.r.toFixed(2)}deg)${w.flip ? ` rotateY(${w.flip.toFixed(1)}deg)` : ''} scale(${w.sx.toFixed(4)},${w.sy.toFixed(4)})`;
          k.tag.classList.toggle('ak-right', left); k.tag.style.transform = `scale(${done || l > 420 ? v.toFixed(3) : 0})`;
        }
        if (!done) run.raf = requestAnimationFrame(step);
      };
      step();
    };
    // The last piece lands first, and a mate is allowed its thunder.
    if (quiet || !Motion.on) start(); else run.timer = setTimeout(start, board.lag + (/mate/.test(end.reason) && end.winner !== null ? 620 : 160));
  }
  // New pieces mean new drawings, so the scene is set up again.
  addEventListener('prefs', e => { if (e.detail === 'pieces' || e.detail === 'motion') for (const [b, r] of [...on]) { const [w, reason] = r.key.split(','); clear(b); play(b, { winner: w === '' ? null : +w, reason }, true); } });

  return { play, clear, mark, role, NAME, active: b => on.has(b), time: () => Motion.on ? 2900 : 1100 };
})();
