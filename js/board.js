/* The chessboard on screen: drawing, animation, dragging, clicking, keyboard play, arrows and the promotion picker.
   It knows nothing about whose turn it is. A controller (`ctl`) answers three questions:
     pick(sq)            may this piece be picked up?
     targets(sq)         which squares should light up?  -> [{ to, cap }]
     drop(from, to, promo, how)   try the move; return true if it was accepted
   and may offer cancel() (right-click: cancel premoves, true if there were any) and wantsPromo(from, to). For setting up a position there are three more:
   press(sq) gets every press first and returns true if that was all, off(sq) takes a piece that was carried off the board, and `quiet` hides the dots. */
class Board {
  constructor(host, ctl, opts) {
    this.ctl = ctl || null;
    this.opts = Object.assign({ flipped: false, coords: true, label: 'Chess board' }, opts);
    this.flipped = this.opts.flipped;
    this.pieces = new Uint8Array(128);
    this.els = new Map();
    this.state = { last: null, check: null, pre: [] };
    this.marks = new Map();
    this.arrows = [];
    this.red = new Set();
    this.sel = null; this.drag = null; this.pending = null; this.rc = null;
    this.cursor = null;

    const root = this.root = document.createElement('div');
    root.className = 'board' + (ctl ? ' live' : '');
    // From the bottom up: squares with their marks, everything that happens on the floor (a check, the glow of a rating), pieces, arrows, the badges of
    // the ratings, the promotion picker. A mark is never drawn over a piece; only arrows and badges may be, because they are what somebody asked to see.
    root.innerHTML = '<div class="sqs"></div><div class="fx"></div><div class="pcs"></div><svg class="arr" viewBox="0 0 800 800" aria-hidden="true"></svg><div class="rts"></div><div class="promo" hidden></div>';
    host.append(root);
    [this.sqsEl, this.fxEl, this.pcsEl, this.arrEl, this.tagsEl, this.promoEl] = root.children;
    this.drawn = new Map();   // arrows on screen, by name
    this.busy = new Set();    // the ones that are still moving
    this.lag = 0;             // how long until the piece now moving lands; sounds wait for it
    this.cells = new Map();
    for (const s of CC.SQUARES) {
      const d = document.createElement('div');
      d.className = 'sq ' + ((s >> 4) + (s & 7) & 1 ? 'l' : 'd');
      this.cells.set(s, d);
      this.sqsEl.append(d);
    }
    this.layout();
    Board.all.add(this);
    if (ctl) this.listen();
    else root.setAttribute('role', 'img');
    root.setAttribute('aria-label', this.opts.label);
  }

  xy(s) { const f = s & 7, r = s >> 4; return this.flipped ? [7 - f, r] : [f, 7 - r]; }

  layout(turn) {
    for (const [s, d] of this.cells) {
      const [x, y] = this.xy(s);
      d.style.left = x * 12.5 + '%'; d.style.top = y * 12.5 + '%';
      d.innerHTML = (x === 0 ? `<i class="rk">${(s >> 4) + 1}</i>` : '') + (y === 7 ? `<i class="fl">${'abcdefgh'[s & 7]}</i>` : '');
    }
    for (const [s, e] of this.els) this.place(e.el, s, turn ? 340 : 0);
    this.paint(); this.drawArrows(true);
    if (this.tag) this.rate(this.tag.s, this.tag.kind);
  }

  flip(v) {
    v = v === undefined ? !this.flipped : v;
    if (v === this.flipped) return;
    this.dropDrag();
    if (this.pending) { this.closePromo(); this.redraw(false); }
    this.flipped = v;
    this.layout(this.speed > 0 && !!this.ctl);
  }

  // Send a piece to a square, over `ms` milliseconds (0 puts it there at once). `type` gives it the gait of that piece.
  place(el, s, ms, spring, type) {
    const [x, y] = this.xy(s);
    // Every state class of a piece starts with `pc-`. A plain word here once matched the site's Back button and squeezed the piece.
    el.classList.toggle('pc-home', !!spring);
    el.style.transition = ms ? '' : 'none';
    if (ms) el.style.setProperty('--ms', Math.round(ms) + 'ms');
    if (type) el.style.setProperty('--ease', Board.STEP[type].ease); else el.style.removeProperty('--ease');
    el.style.transform = `translate(${x * 100}%,${y * 100}%)`;
  }

  get speed() { return Prefs.anim; }

  /* Show a position. `animate: false` snaps; the piece just dropped by hand only settles. */
  set(pieces, state, animate) {
    const { check: before, last: prev, pre: old } = this.state, real = animate !== false && this.speed > 0;
    this.pieces = pieces.slice();
    this.state = Object.assign({ last: null, check: null, pre: [] }, state);
    // A premove that was just laid down goes to its square almost at once, and while premoves are waiting the other side moves in half the time.
    const { pre } = this.state;
    this.hurry = pre.length > old.length ? 'plan' : pre.length ? 'wait' : '';
    if (this.pending) {
      const p = this.pieces[this.pending.from];
      if (p !== this.pending.piece) this.closePromo();
    }
    this.hit = null; this.taken = null; this.lag = 0;
    const moved = this.draw(animate !== false);
    // When the piece now moving touches down: a rating that arrives while it is still in the air waits for exactly that moment.
    if (this.lag) this.landsAt = performance.now() + this.lag;
    this.hurry = '';
    if (animate === false) this.sweep();
    if (this.sel !== null && !(this.ctl && this.pieces[this.sel] && this.ctl.pick(this.sel))) this.unlift();
    this.paint();
    this.drawArrows();
    if (!real) return;
    const { last, check } = this.state, fresh = last && !(prev && prev[0] === last[0] && prev[1] === last[1]);
    if (this.taken) { if (fresh) this.strike(this.taken, this.lag); else this.taken.remove(); }
    // A premove is already standing where it goes. When its turn comes the piece only sits down, so nothing jumps.
    if (fresh && !moved && this.els.has(last[1])) { const e = this.els.get(last[1]); this.land(e, 0, true, false, 0, 0); }
    if (check !== null && check !== before) this.alarm(check, this.lag);
  }

  /* The same position again, after the promotion picker opened or closed. A piece that was standing on the last rank goes the way every taken piece
     goes; if the move is taken back it comes back. */
  redraw(animate) {
    this.hit = null; this.taken = null; this.lag = 0;
    this.draw(animate);
    if (this.taken) { this.strike(this.taken, this.lag); this.taken = null; }
  }
  // Nothing may stay on the board that does not belong to the position.
  sweep() {
    const here = new Set([...this.els.values()].map(e => e.el));
    for (const n of [...this.pcsEl.children]) if (!here.has(n) && !(this.drag && this.drag.el === n)) n.remove();
  }
  draw(animate) {
    let next = this.pieces;
    if (this.pending) { next = next.slice(); next[this.pending.to] = next[this.pending.from]; next[this.pending.from] = 0; }
    const ms = animate ? this.speed : 0;
    const gone = [], come = [];
    for (const s of CC.SQUARES) {
      const cur = this.els.get(s), now = cur ? cur.p : 0;
      if (now === next[s]) continue;
      if (now) { gone.push({ s, p: now, el: cur.el }); this.els.delete(s); }
      if (next[s]) come.push({ s, p: next[s] });
    }
    const hand = this.hand;
    const near = (a, b) => Math.abs((a & 7) - (b & 7)) + Math.abs((a >> 4) - (b >> 4));
    for (const c of come) {
      let best = -1, d = 99;
      gone.forEach((g, i) => {
        if (g.used) return;
        // A pawn that vanished next to the last rank became this new piece.
        const became = (g.p & 7) === 1 && (g.p & 8) === (c.p & 8) && ((c.s >> 4) === (g.p & 8 ? 0 : 7)) && near(g.s, c.s) <= 2;
        if (g.p !== c.p && !became) return;
        const n = near(g.s, c.s) + (g.p === c.p ? 0 : 20) - (hand && hand.from === g.s && hand.to === c.s ? 50 : 0);
        if (n < d) { d = n; best = i; }
      });
      if (best >= 0) {
        const g = gone[best]; g.used = true;
        const turned = g.p !== c.p;
        const byHand = hand && hand.from === g.s && hand.to === c.s;
        this.els.set(c.s, { p: c.p, el: g.el });
        if (this.drag && this.drag.el === g.el) this.dropDrag(true);
        // Longer trips take a touch longer; a piece let go by hand only has to find the middle of the square.
        const span = this.travel(g.el, g.p, g.s, c.s, ms, byHand);
        if (turned) this.become(g.el, c.s, span, ms > 0);
      } else {
        const el = document.createElement('div');
        el.className = 'pc';
        el.innerHTML = this.glyph(c.p);
        this.place(el, c.s, 0);
        this.pcsEl.append(el);
        this.els.set(c.s, { p: c.p, el });
        if (ms) this.act(el, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: Motion.SOFT });
      }
    }
    const { last, pre } = this.state, lost = gone.filter(g => !g.used);
    // A piece that moves onto a square where a premove is already waiting still makes its move. It is taken there, under the one that takes it.
    const under = ms && last && pre.length ? lost.findIndex(g => g.s === last[0] && this.els.has(last[1])) : -1;
    if (under >= 0) {
      const [g] = lost.splice(under, 1), span = this.travel(g.el, g.p, g.s, last[1], ms);
      g.el.classList.add('pc-gone');
      this.strike(g.el, span);
    }
    // Exactly one piece left over means it was just captured; more than that is a jump between positions.
    if (lost.length === 1 && last) this.hit = lost[0].s;
    for (const g of lost) {
      if (this.drag && this.drag.el === g.el) this.dropDrag(true);
      g.el.classList.add('pc-gone');
      // `set` decides how a taken piece leaves; anything else just goes.
      if (ms && this.hit !== null) this.taken = g.el; else g.el.remove();
    }
    if (come.length || gone.length) this.hand = null;
    return come.length + gone.length > 0;
  }
  // One piece goes from `a` to `b`. Longer trips take a touch longer; a piece let go by hand only has to find the middle of the square.
  travel(el, p, a, b, ms, byHand) {
    if (a === b) { this.place(el, b, 0); return 0; }
    const [ax, ay] = this.xy(a), [bx, by] = this.xy(b), far = Math.max(Math.abs(bx - ax), Math.abs(by - ay)), type = p & 7;
    const plan = this.hurry === 'plan', tap = this.tap && this.tap.from === a && this.tap.to === b;
    const span = !ms ? 0 : byHand ? Math.min(80, ms) : plan ? Math.min(90, ms * 0.5) : ms * Board.STEP[type].pace * (0.8 + 0.055 * far) * (this.hurry ? 0.5 : tap ? 0.82 : 1);
    if (span) {
      el.classList.add('pc-moving');
      setTimeout(() => el.classList.remove('pc-moving'), span + 60);
      void el.offsetWidth;
      if (plan && !byHand) this.act(el, [{ transform: 'none' }, { transform: 'scale(1.09,1)', offset: span / (span + 110) }, { transform: 'none' }], { duration: span + 110 });
      else this.land({ p, el }, span, byHand, false, Math.sign(bx - ax), Math.sign(by - ay));
      if (!byHand) this.lag = Math.max(this.lag, span * 0.74);
    }
    this.place(el, b, span, false, byHand ? 0 : type);
    return span;
  }

  /* A pawn becomes another piece once it stands on the last rank, not on the way there: it sinks, the new piece shoots up in its place and a ring of
     gold runs out from under it. Whatever the board has moved on to by then, the element takes the shape it should have at that moment. */
  become(el, s, wait, lively) {
    const change = () => {
      for (const e of this.els.values()) if (e.el === el) { el.innerHTML = this.glyph(e.p); break; }
      if (!lively || !el.isConnected) return;
      el.act = null;
      this.act(el, [{ transform: 'translateY(6%) scale(1.16,.5)' }, { transform: 'translateY(-13%) scale(1.1,1.24)', offset: 0.36, easing: 'cubic-bezier(.4,0,.7,1)' }, { transform: 'scale(1.12,1)', offset: 0.66 }, { transform: 'translateY(-2%) scale(1,1.04)', offset: 0.84 }, { transform: 'none' }], { duration: 430, easing: 'cubic-bezier(.2,.7,.3,1)' });
      const [x, y] = this.xy(s), n = document.createElement('i');
      n.className = 'crowned'; n.style.cssText = `left:${x * 12.5}%;top:${y * 12.5}%`;
      n.innerHTML = '<b></b>' + Array.from({ length: 8 }, (_, i) => `<s style="--a:${i * 45 + 22}deg"></s>`).join('');
      this.fxEl.append(n);
      setTimeout(() => n.remove(), 620);
    };
    if (wait > 20) setTimeout(change, wait * 0.9); else change();
  }

  /* ---------- weight and impact ---------- */
  /* Every animation of a piece goes through here. A new one replaces the old one, and a piece in the hand takes none at all,
     so its size while it is carried is set in one place only: `.pc.pc-drag` in the stylesheet. */
  act(el, frames, opts) {
    if (el.act) { el.act.cancel(); el.act = null; }
    if (!frames || (this.drag && this.drag.far && this.drag.el === el)) return;
    el.act = Motion.run(el.firstElementChild, frames, opts, true);
  }
  /* What the body of a piece does on its way, see Board.STEP: `x`, `y` is the way it is heading, -1, 0 or 1 each. It stretches and it widens, but
     no side of it is ever drawn smaller than it is. A piece set down by hand skips the journey and only plays the last beat of it. */
  land(e, span, byHand, turned, x, y) {
    const S = Board.STEP[e.p & 7], lean = x || (y < 0 ? 0.5 : -0.5), T = span, big = turned ? 1.22 : 1;
    const beats = byHand ? [[0, T ? `scale(${Board.HELD})` : 'none'], [T || 70, T ? 'scale(1.12,1)' : S.sit], [(T || 70) + 75, T ? S.sit : 'scale(1.07,1)'], [(T || 70) + 170, 'none']] : S.beats(T, x, y, lean);
    if (turned) beats.splice(-1, 0, [T + 60, `scale(${big})`]);
    beats.sort((a, b) => a[0] - b[0]);
    const all = beats[beats.length - 1][0];
    this.act(e.el, beats.map(([t, transform], i) => ({ transform, offset: t / all, easing: i % 2 ? 'cubic-bezier(.5,0,.8,.6)' : 'cubic-bezier(.2,.6,.35,1)' })), { duration: all });
  }

  // The middle of a square, in screen coordinates.
  spot(s) { const r = this.root.getBoundingClientRect(), [x, y] = this.xy(s); return [r.left + (x + 0.5) * r.width / 8, r.top + (y + 0.5) * r.height / 8]; }
  // The knock of a move, timed to the landing. It carries the weight of the piece and comes from its side of the board.
  hear(rec, status) { Sound.play(Sound.forMove(rec, status) || 'move', this.lag, false, { piece: rec.piece, x: (this.xy(rec.to)[0] - 3.5) / 3.5 }); }

  // A taken piece fades the moment the other one lands on it, `wait` milliseconds from now. Nothing flies; the knock is in the board.
  strike(el, wait) {
    const late = (wait || 0) * 0.8;
    Motion.run(el.firstElementChild, [{ opacity: 1 }, { opacity: 0 }], { duration: 130, delay: late, easing: 'ease-out', fill: 'both' }, true);
    setTimeout(() => el.remove(), late + 140);
    this.bump(wait);
  }
  // The whole board gives a little. It would move a piece in the hand away from the pointer, so it waits for empty hands.
  bump(wait) { if (!this.drag) Motion.run(this.root, [{ transform: 'none' }, { transform: 'scale(1.009)' }, { transform: 'none' }], { duration: 170, delay: wait || 0 }, true); }
  /* Check. The king's square turns red (`.chk`), its outline opens twice like a ring on water, and the king gives one short shiver. All of it lies on the floor, under
     the pieces, and it is over in half a second; after that only the square is left, breathing slowly until the check is over. */
  alarm(s, wait) {
    const [x, y] = this.xy(s), late = wait || 0, n = document.createElement('i');
    n.className = 'alert'; n.dataset.kind = 'check'; n.style.cssText = `left:${x * 12.5}%;top:${y * 12.5}%`; n.innerHTML = '<b></b><b></b>';
    this.fxEl.append(n);
    n.querySelectorAll('b').forEach((w, i) => Motion.run(w, [{ transform: 'scale(1)', opacity: 0.9 }, { transform: `scale(${i ? 1.5 : 1.95})`, opacity: 0 }], { duration: i ? 460 : 540, delay: late + 40 + i * 130, fill: 'both', easing: 'cubic-bezier(.15,.7,.3,1)' }, true));
    setTimeout(() => n.remove(), 800 + late);
    const e = this.els.get(s);
    if (e) this.act(e.el, [['none', 0], ['translateX(-4%) rotate(-3deg)', 0.2], ['translateX(4%) rotate(3deg)', 0.45], ['translateX(-2%) rotate(-1.5deg)', 0.7], ['none', 1]].map(([transform, offset]) => ({ transform, offset })), { duration: 300, delay: late + 60 });
  }
  // A piece in the air passes in front of the others.
  raise(el, ms) { el.classList.add('pc-moving'); setTimeout(() => el.classList.remove('pc-moving'), ms); }
  // No, not there.
  shake(s) {
    const e = this.els.get(s);
    if (e && this.speed) this.act(e.el, ['none', 'translateX(-9%)', 'translateX(8%)', 'translateX(-5%)', 'none'].map(transform => ({ transform })), { duration: 260, delay: 200 });
  }

  glyph(p) { return Art.piece(p, (this.opts.pieces || Prefs.pieces) === 'letters'); }
  restyle() { for (const e of this.els.values()) e.el.innerHTML = this.glyph(e.p); }

  // Square colours and dots.
  paint() {
    const { last, check, pre } = this.state;
    this.root.classList.toggle('kbd', !!this.kb);
    this.root.classList.toggle('grab', !!this.drag);
    this.aim(this.over);
    const tg = new Map();
    if (this.sel !== null && this.ctl && Prefs.hints && !this.ctl.quiet) for (const t of this.ctl.targets(this.sel)) tg.set(t.to, t.cap);
    const preSet = new Set();
    for (const q of pre) { preSet.add(q.from); preSet.add(q.to); }
    for (const [s, d] of this.cells) {
      const c = d.classList;
      c.toggle('last', !!last && Prefs.last && (last[0] === s || last[1] === s));
      c.toggle('pre', preSet.has(s));
      c.toggle('chk', check === s);
      c.toggle('sel', this.sel === s);
      c.toggle('red', this.red.has(s));
      c.toggle('dot', tg.has(s) && !tg.get(s));
      c.toggle('ring', tg.has(s) && !!tg.get(s));
      c.toggle('cur', this.cursor === s && this.kb);
      const m = this.marks.get(s);
      for (const k of ['good', 'bad', 'tip']) c.toggle(k, m === k);
    }
  }

  mark(s, kind) { if (s === null) this.marks.clear(); else this.marks.set(s, kind); this.paint(); }

  // Only the square under the pointer changes while dragging, so only that square is touched.
  aim(s) {
    if (s === undefined) s = null;
    if (this.aimed === s) return;
    if (this.aimed != null) this.cells.get(this.aimed).classList.remove('over');
    if (s !== null) this.cells.get(s).classList.add('over');
    this.aimed = s;
  }

  /* The rating of a move, on the corner of the piece that made it. `flash` plays its entrance, once the piece has landed. */
  rate(s, kind, flash) {
    if (this.tag) { clearTimeout(this.tag.timer); this.tag.r.remove(); this.tag = null; }
    if (s === null || !kind) return;
    const [x, y] = this.xy(s), r = Rate.make(this.tagsEl, x, y, kind, { low: this.fxEl }), tag = this.tag = { s, kind, r };
    if (!flash) { Rate.play(r, true); return; }
    // Every rating begins as the piece touches down, a moment early so the sound and the light meet the landing. If it has landed already, at once.
    tag.timer = setTimeout(() => Rate.play(r), Math.max(0, (this.landsAt || 0) - performance.now() - 35));
  }

  setArrows(list) { this.auto = list || []; this.drawArrows(); }
  // What the other side is up to, see threats.js. These have a list of their own, so a hint never wipes them away.
  setThreats(list) { const key = JSON.stringify(list || []); if (key === this.dangerKey) return; this.dangerKey = key; this.danger = list || []; this.drawArrows(); }

  /* An arrow is four numbers more than its two squares: where its tip is right now (x2, y2), how far its middle is bent (0 straight,
     1 the corner a knight turns) and how much of its tail is gone (0 none, 1 all). The whole outline is worked out from those, so an
     arrow can follow the pointer, bend, snap and fly off without ever jumping from one picture to another. */
  static arrow(x1, y1, x2, y2, slim, bend, gone) {
    const dx = x2 - x1, dy = y2 - y1, D = Math.hypot(dx, dy) || 1;
    if (bend === undefined) bend = Math.abs(dx * dy) === 20000 ? 1 : 0;
    // A very short arrow is a small arrow, so it grows out of its square in one piece.
    const k = Math.min(1, 0.3 + D / 130), [w0, w1, hl, hw, gap] = (slim ? [6, 11, 30, 34, 30] : [10, 19, 46, 56, 34]).map((v, i) => i === 4 ? Math.min(v, D * 0.34) : v * k);
    const corner = Math.abs(dx) > Math.abs(dy) ? [x2, y1] : [x1, y2], m = ((corner[0] - x1) * dx + (corner[1] - y1) * dy) / (D * D), foot = [x1 + dx * m, y1 + dy * m];
    const c = [foot[0] + (corner[0] - foot[0]) * bend, foot[1] + (corner[1] - foot[1]) * bend], bent = bend > 0.02;
    const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
    const [vx, vy, S] = dir([x1, y1], bent ? c : [x2, y2]), [ux, uy, L] = dir(bent ? c : [x1, y1], [x2, y2]);
    const neck = [x2 - ux * hl * 0.82, y2 - uy * hl * 0.82];
    let line = [[x1 + vx * gap, y1 + vy * gap]];
    if (bent) {
      const r = Math.max(1, Math.min(40, (S - gap) * 0.9, (L - hl) * 0.9)), a = [c[0] - vx * r, c[1] - vy * r], b = [c[0] + ux * r, c[1] + uy * r];
      for (let i = 0; i <= 12; i++) { const q = i / 12, n = 1 - q; line.push([n * n * a[0] + 2 * n * q * c[0] + q * q * b[0], n * n * a[1] + 2 * n * q * c[1] + q * q * b[1]]); }
    }
    line.push(neck);
    const reach = l => { const f = [0]; for (let i = 1; i < l.length; i++) f.push(f[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return f; };
    if (gone) {
      const f = reach(line), cut = f[f.length - 1] * Math.min(0.96, gone), i = f.findIndex(v => v > cut), q = (cut - f[i - 1]) / (f[i] - f[i - 1]);
      line = [[line[i - 1][0] + (line[i][0] - line[i - 1][0]) * q, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * q], ...line.slice(i)];
    }
    const far = reach(line), left = [], right = [];
    line.forEach((p, i) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const w = (w0 + (w1 - w0) * far[i] / (far[far.length - 1] || 1)) / 2, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w;
      left.push([p[0] + nx, p[1] + ny]); right.unshift([p[0] - nx, p[1] - ny]);
    });
    // The head: a swept-back point with rounded barbs.
    const bx = x2 - ux * hl, by = y2 - uy * hl, f = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1), at = (a, s) => [bx + ux * a - uy * s, by + uy * a + ux * s];
    const h = hw / 2, pts = left.map(f).join('L');
    const head = `L${f(at(hl * 0.06, h * 0.78))}Q${f(at(-hl * 0.06, h))} ${f(at(hl * 0.12, h * 0.86))}L${f(at(hl * 0.94, h * 0.1))}Q${f([x2, y2])} ${f(at(hl * 0.94, -h * 0.1))}L${f(at(hl * 0.12, -h * 0.86))}Q${f(at(-hl * 0.06, -h))} ${f(at(hl * 0.06, -h * 0.78))}L`;
    return { d: 'M' + pts + head + right.map(f).join('L') + `A${(w0 / 2).toFixed(1)} ${(w0 / 2).toFixed(1)} 0 0 1 ${f(left[0])}z`, from: line[0] };
  }
  static knightly(a, b) { const x = Math.abs((a & 7) - (b & 7)), y = Math.abs((a >> 4) - (b >> 4)); return x * y === 2; }
  mid(s) { const [x, y] = this.xy(s); return [x * 100 + 50, y * 100 + 50]; }

  // Put an arrow on the board with its tip at `x`, `y`. Where it goes from there is up to `pull`.
  sprout(a, x, y, bend) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), id = 'aw' + (++Board.count);
    g.setAttribute('class', 'aw' + (a.slim ? ' slim' : ''));
    g.dataset.tone = a.col || 'gold';
    g.innerHTML = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="currentColor" stop-opacity=".5"/><stop offset=".45" stop-color="currentColor" stop-opacity=".92"/><stop offset="1" stop-color="currentColor"/></linearGradient><path class="aw-low"/><path class="aw-top" style="fill:url(#${id})"/>`;
    this.arrEl.append(g);
    const [x1, y1] = this.mid(a.from), n = { g, a, x1, y1, x, y, vx: 0, vy: 0, b: bend || 0, vb: 0, q: 0, grad: g.children[0], low: g.children[1], top: g.children[2] };
    n.to = a.to === undefined ? [x, y] : this.mid(a.to); n.tb = a.to !== undefined && Board.knightly(a.from, a.to) ? 1 : 0;
    this.trace(n);
    return n;
  }
  trace(n) {
    const { d } = Board.arrow(n.x1, n.y1, n.x, n.y, n.a.slim, n.b, n.q);
    n.low.setAttribute('d', d); n.top.setAttribute('d', d);
    for (const [k, v] of [['x1', n.x1], ['y1', n.y1], ['x2', n.x], ['y2', n.y]]) n.grad.setAttribute(k, v.toFixed(1));
  }
  // The tip hangs on a spring: stiff while it follows the pointer, a little looser when it lands, so it arrives with a small snap.
  pull(n, ms) {
    const T = Math.min(60, ms) / 1000, steps = Math.max(1, Math.ceil(T * 500)), h = T / steps;
    if (n.out) { n.q = Math.min(1, n.q + ms / 130); n.g.style.opacity = 1 - n.q * n.q; if (n.q >= 1) { n.g.remove(); return false; } this.trace(n); return true; }
    const K = n.live ? 2600 : 900, C = n.live ? 92 : 40;
    for (let i = 0; i < steps; i++) {
      n.vx += ((n.to[0] - n.x) * K - n.vx * C) * h; n.x += n.vx * h;
      n.vy += ((n.to[1] - n.y) * K - n.vy * C) * h; n.y += n.vy * h;
      n.vb += ((n.tb - n.b) * 1500 - n.vb * 66) * h; n.b += n.vb * h;
    }
    const far = Math.hypot(n.to[0] - n.x, n.to[1] - n.y);
    if (n.ring && far < 14) { n.ring = false; this.ping(n); }
    const still = far < 0.25 && Math.hypot(n.vx, n.vy) < 6 && Math.abs(n.tb - n.b) < 0.004;
    if (still) { [n.x, n.y] = n.to; n.b = n.tb; n.vx = n.vy = n.vb = 0; }
    this.trace(n);
    return !still;
  }
  // One frame for every arrow that is still moving. The automated checks call it directly with a time of their own.
  stepArrows(ms) {
    for (const n of this.busy) if (!this.pull(n, ms)) this.busy.delete(n);
    return this.busy.size;
  }
  stir(n) {
    this.busy.add(n);
    if (this.arrowRaf) return;
    let then = performance.now();
    const tick = t => { this.arrowRaf = 0; const ms = Math.max(1, t - then); then = t; if (this.stepArrows(ms)) this.arrowRaf = requestAnimationFrame(tick); };
    this.arrowRaf = requestAnimationFrame(tick);
  }
  // A ring that opens once where an arrow lands.
  ping(n) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('class', 'aw-ping'); c.dataset.tone = n.a.col || 'gold';
    c.setAttribute('cx', n.to[0]); c.setAttribute('cy', n.to[1]); c.setAttribute('r', 46);
    this.arrEl.prepend(c);
    Motion.run(c, [{ transform: 'scale(.35)', opacity: 0.9 }, { transform: 'scale(1.06)', opacity: 0 }], { duration: 380 });
    setTimeout(() => c.remove(), 400);
  }

  // Arrows that are already there stay put; new ones shoot out of their square and old ones follow their own tip away.
  drawArrows(still) {
    const want = new Map();
    const add = (a, kind) => want.set([kind, a.from, a.to, a.col || 'gold'].join(), a);
    for (const a of this.danger || []) add(a, 'danger');
    for (const a of this.auto || []) add(a, 'auto');
    for (const a of this.arrows) add(a, 'mine');
    if (still) { for (const n of this.drawn.values()) n.g.remove(); for (const n of this.busy) if (n.out) n.g.remove(); this.drawn.clear(); this.busy.clear(); }
    const move = Motion.on && !still;
    for (const [k, n] of this.drawn) if (!want.has(k)) { this.drawn.delete(k); this.drop(n); }
    for (const [k, a] of want) {
      if (this.drawn.has(k)) continue;
      const to = this.mid(a.to), bend = Board.knightly(a.from, a.to) ? 1 : 0;
      let n;
      if (move) {
        const [x1, y1] = this.mid(a.from), l = Math.hypot(to[0] - x1, to[1] - y1);
        n = this.sprout(a, x1 + (to[0] - x1) / l * 30, y1 + (to[1] - y1) / l * 30, bend * 0.4);
        n.ring = !a.slim;
        this.stir(n);
      } else n = this.sprout(a, to[0], to[1], bend);
      this.drawn.set(k, n);
    }
  }
  drop(n) {
    if (Motion.on) { n.out = true; n.live = false; this.stir(n); } else { this.busy.delete(n); n.g.remove(); }
  }
  clearDrawings() {
    if (this.arrows.length || this.red.size) { this.arrows = []; this.red.clear(); this.drawArrows(); this.paint(); }
  }

  /* ---------- input ---------- */
  at(e) {
    const r = this.root.getBoundingClientRect();
    let x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return null;
    return this.flipped ? y * 16 + 7 - x : (7 - y) * 16 + x;
  }

  listen() {
    const r = this.root;
    r.tabIndex = 0;
    r.setAttribute('role', 'application');
    r.addEventListener('pointerdown', e => { if (e.button === 0 && e.isPrimary) this.down(e); });
    r.addEventListener('pointermove', e => { if (!e.isPrimary) return; if (this.drag) this.move(e); else if (e.pointerType === 'mouse') this.hover(this.rc ? null : this.at(e)); });
    r.addEventListener('pointerleave', () => this.hover(null));
    r.addEventListener('pointerup', e => { if (e.isPrimary && e.button === 0) this.up(e); });
    r.addEventListener('pointercancel', () => this.dropDrag());
    // Right button. Mouse events are used because they still fire while the left button is held.
    r.addEventListener('mousedown', e => { e.preventDefault(); if (e.button === 2) this.rightDown(e); });
    r.addEventListener('contextmenu', e => {
      e.preventDefault();
      if (e.ctrlKey && e.button === 0 && this.ctl.cancel) this.ctl.cancel();
    });
    r.addEventListener('keydown', e => this.key(e));
    r.addEventListener('focus', () => { if (Board.byKey) { this.kb = true; if (this.cursor === null) this.cursor = this.flipped ? 0x63 : 0x14; this.paint(); } });
    r.addEventListener('blur', () => { this.kb = false; this.paint(); });
  }

  unlift() { if (this.lifted) { this.lifted.classList.remove('pc-up'); this.lifted = null; } this.sel = null; }
  select(s) {
    this.unlift();
    this.sel = s;
    const e = s === null ? null : this.els.get(s);
    if (e && this.speed) { this.lifted = e.el; e.el.classList.add('pc-up'); }
    this.paint();
  }

  // Your own pieces rise a little to meet the pointer.
  hover(s) {
    if (s === this.hov) return;
    this.hov = s;
    if (this.raised) { this.raised.classList.remove('pc-hov'); this.raised = null; }
    const e = s === null || !this.speed ? null : this.els.get(s);
    if (e && this.pieces[s] && this.ctl.pick(s)) { this.raised = e.el; e.el.classList.add('pc-hov'); }
    this.root.classList.toggle('can', !!this.raised);
  }

  down(e) {
    // Clicking away from the promotion picker takes the move back.
    const s = this.at(e);
    if (this.pending) {
      this.closePromo(); this.redraw(true); this.paint();
      // Straight on to another piece, in the same click.
      if (s === null || !this.pieces[s] || !this.ctl.pick(s)) return;
    }
    if (this.kb) this.kb = false;
    if (s === null) return;
    this.clearDrawings();
    if (this.ctl.touch && this.ctl.touch()) return;
    this.root.focus({ preventScroll: true });
    if (this.ctl.press && this.ctl.press(s)) return;
    if (this.sel !== null && s !== this.sel && Prefs.input !== 'drag' && this.ctl.targets(this.sel).some(t => t.to === s)) {
      const f = this.sel;
      this.select(null);
      this.attempt(f, s, 'click');
      return;
    }
    if (this.pieces[s] && this.ctl.pick(s)) {
      const again = this.sel === s;
      this.select(s);
      if (Prefs.input !== 'click') {
        this.hover(null);
        // Until the pointer really moves this is only a press: the piece stays exactly where it is and as large as it is.
        this.drag = { from: s, el: this.els.get(s).el, x: e.clientX, y: e.clientY, at: performance.now(), far: false, again, tilt: 0 };
        this.root.classList.add('grab');
        Sound.play('pick');
        try { this.root.setPointerCapture(e.pointerId); } catch (_) {}
      } else if (again) this.select(null);
    } else this.select(null);
  }

  // Remember where the pointer is and draw once per frame, however often the mouse reports.
  follow(e) {
    const d = this.drag;
    d.px = e.clientX; d.py = e.clientY; d.touch = e.pointerType === 'touch';
    if (!d.raf) { d.t = performance.now(); d.raf = requestAnimationFrame(t => this.frame(d, t)); }
  }
  frame(d, t) {
    d.raf = 0;
    if (this.drag !== d) return;
    const r = this.root.getBoundingClientRect(), sz = r.width / 8, dt = Math.max(1, Math.min(50, t - d.t)), k = Math.exp(-dt / 32);
    const lift = d.touch ? sz * 0.45 : 0, vx = d.lx === undefined ? 0 : (d.px - d.lx) / dt;
    if (this.speed) { d.ox *= k; d.oy *= k; } else d.ox = d.oy = 0;
    // The piece leans into the direction it is carried and swings back when it stops.
    d.tilt += ((this.speed ? Math.max(-16, Math.min(16, vx * 11)) : 0) - d.tilt) * (1 - Math.exp(-dt / 70));
    d.lx = d.px; d.t = t;
    d.el.style.transition = 'none';
    d.el.style.transform = `translate3d(${d.px - r.left - sz / 2 + d.ox}px,${d.py - r.top - sz / 2 - lift + d.oy}px,0)`;
    d.el.firstElementChild.style.rotate = d.tilt.toFixed(2) + 'deg';
    if (Math.abs(d.tilt) > 0.15 || Math.hypot(d.ox, d.oy) > 0.4) d.raf = requestAnimationFrame(u => this.frame(d, u));
  }

  move(e) {
    const d = this.drag;
    if (!d.far) {
      // A hand in a hurry shakes. Only a real pull picks the piece up; anything less is still a click.
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < (e.pointerType === 'touch' ? 9 : 5)) return;
      d.far = true;
      const b = d.el.getBoundingClientRect();
      // `ox`, `oy`: how far the piece still has to come to sit under the pointer.
      d.ox = b.left + b.width / 2 - e.clientX; d.oy = b.top + b.height / 2 - e.clientY;
      this.act(d.el);   // whatever it was still doing, it stops now
      d.el.classList.add('pc-drag');
    }
    this.follow(e);
    const s = this.at(e);
    if (s !== this.over) { this.over = s; this.aim(s); }
  }

  up(e) {
    const d = this.drag;
    if (!d) return;
    const s = this.at(e);
    this.letGo(d);
    if (!d.far) { if (d.again || Prefs.input === 'drag') this.select(null); else this.paint(); return; }
    if (s === null && this.ctl.off && this.ctl.off(d.from)) { this.select(null); return; }
    // A quick flick that slipped over the edge of the square was meant as a click, so the piece stays chosen.
    const slip = s !== null && s !== d.from && Prefs.input !== 'drag' && performance.now() - d.at < 220 && Math.hypot(e.clientX - d.x, e.clientY - d.y) < this.root.clientWidth / 20 && !this.ctl.targets(d.from).some(t => t.to === s);
    if (s === d.from || s === null || slip) {
      this.place(d.el, d.from, this.speed ? (slip ? 120 : 240) : 0, true);
      if (Prefs.input === 'drag') this.select(null); else this.paint();
      return;
    }
    this.hand = { from: d.from, to: s };
    if (!this.attempt(d.from, s, 'drag')) {
      this.hand = null;
      this.place(d.el, d.from, this.speed ? 280 : 0, true);
      this.shake(d.from);
      Sound.play('nope');
      this.paint();
    } else this.select(null);
  }

  letGo(d) {
    this.drag = null; this.over = null;
    d.el.classList.remove('pc-drag'); this.root.classList.remove('grab');
    d.el.firstElementChild.style.rotate = '';
  }

  // Put a dragged piece back. `keep` is used when the board itself is already moving that piece.
  dropDrag(keep) {
    const d = this.drag;
    if (!d) return;
    this.letGo(d);
    if (!keep && d.far) this.place(d.el, d.from, this.speed ? 240 : 0, true);
    this.paint();
  }

  attempt(f, t, how) {
    if (this.ctl.wantsPromo && this.ctl.wantsPromo(f, t, how)) { this.askPromo(f, t, how); return true; }
    this.tap = how === 'click' ? { from: f, to: t } : null;
    const ok = this.ctl.drop(f, t, 0, how);
    this.tap = null;
    return ok;
  }

  askPromo(f, t, how) {
    const piece = this.pieces[f];
    this.pending = { from: f, to: t, piece };
    this.tap = { from: f, to: t };
    this.redraw(how !== 'drag');
    this.tap = null; this.hand = null;
    const [x, y] = this.xy(t), top = y === 0, c = piece & 8;
    const P = this.promoEl;
    P.hidden = false;
    Sound.play('pop');
    P.className = 'promo' + (top ? '' : ' up');
    P.style.left = x * 12.5 + '%';
    P.innerHTML = [5, 2, 4, 3].map(q => `<button type="button" data-q="${q}" aria-label="Promote to ${Art.WORDS[q]}">${this.glyph(q | c)}</button>`).join('') +
      `<button type="button" data-q="0" class="no" aria-label="Cancel promotion">${Art.icon('close')}</button>`;
    // A finger that opens the picker is followed by a click of its own, which lands on the queen that has just appeared under it. Only a press that
    // began on the picker, or a key, makes the choice.
    let pressed = false;
    P.onpointerdown = e => { e.stopPropagation(); pressed = true; };
    P.onclick = e => {
      const b = e.target.closest('button');
      if (!b || !(pressed || e.detail === 0)) return;
      const q = +b.dataset.q;
      this.closePromo(true);
      if (q) { if (!this.ctl.drop(f, t, q, how)) { this.redraw(true); this.shake(f); Sound.play('nope'); } }
      else this.redraw(true);
      this.paint();
      this.root.focus({ preventScroll: true });
    };
    if (how === 'key') P.querySelector('button').focus();
  }
  closePromo() { this.pending = null; this.promoEl.hidden = true; this.promoEl.innerHTML = ''; }

  rightDown(e) {
    if (this.rc) this.rightUp({ button: 2, clientX: -9e9, clientY: -9e9 });
    if (this.drag) { this.dropDrag(); this.select(null); this.ctl.cancel && this.ctl.cancel(); this.rc = null; return; }
    if (this.pending) { this.closePromo(); this.redraw(true); }
    this.select(null);
    if (this.ctl.cancel && this.ctl.cancel()) { this.rc = null; return; }
    const s = this.at(e);
    if (s === null) return;
    this.rc = { s, over: s, col: Board.tint(e) };
    // From here on the whole window is listened to, so a quick stroke that leaves the board for a moment is not lost.
    const move = v => this.rightMove(v), up = v => { if (v.button === 2) { off(); this.rightUp(v); } };
    const menu = v => { v.preventDefault(); removeEventListener('contextmenu', menu, true); };
    const off = this.rcOff = () => { removeEventListener('mousemove', move); removeEventListener('mouseup', up); setTimeout(() => removeEventListener('contextmenu', menu, true), 80); this.rcOff = null; };
    addEventListener('mousemove', move); addEventListener('mouseup', up); addEventListener('contextmenu', menu, true);
  }
  static tint(e) { return e.shiftKey ? 'violet' : e.ctrlKey ? 'coral' : e.altKey ? 'sky' : 'gold'; }
  // The arrow follows the pointer itself, and every square pulls its tip towards the middle like a magnet.
  rightMove(e) {
    const a = this.rc;
    if (!a) return;
    const r = this.root.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 800, py = (e.clientY - r.top) / r.height * 800, s = this.at(e), home = this.mid(a.s);
    a.col = Board.tint(e);
    const free = Math.hypot(px - home[0], py - home[1]);
    let n = this.ghost;
    if (!n) {
      if (s === a.s && free < 26) return;
      n = this.ghost = this.sprout({ from: a.s, col: a.col }, home[0] + (px - home[0]) / free * 20, home[1] + (py - home[1]) / free * 20, 0);
      n.live = true;
    }
    if (n.a.col !== a.col) { n.a.col = a.col; n.g.dataset.tone = a.col; }
    if (s === null) n.to = [Math.max(0, Math.min(800, px)), Math.max(0, Math.min(800, py))];
    else {
      const c = this.mid(s), off = Math.hypot(px - c[0], py - c[1]), hold = s === a.s ? 0 : 1 - 0.42 * Math.max(0, Math.min(1, (off - 16) / 48));
      n.to = [px + (c[0] - px) * hold, py + (c[1] - py) * hold];
    }
    n.tb = s !== null && Board.knightly(a.s, s) ? 1 : 0;
    n.g.classList.toggle('faint', s === a.s || s === null);
    if (s !== a.over) { a.over = s; this.lock(s === a.s ? null : s, a.col); if (s !== null && s !== a.s) Sound.play('snap'); }
    if (Motion.on) this.stir(n); else { [n.x, n.y] = n.to; n.b = n.tb; this.trace(n); }
  }
  // The square the arrow would point at if you let go now.
  lock(s, col) {
    if (this.locked != null) this.cells.get(this.locked).classList.remove('lock-on');
    this.locked = s;
    if (s != null) { const c = this.cells.get(s); c.dataset.tone = col; c.classList.add('lock-on'); }
  }
  rightUp(e) {
    const a = this.rc, s = this.at(e), n = this.ghost;
    this.rc = null; this.ghost = null; this.lock(null);
    if (this.rcOff) this.rcOff();
    if (!a) return;
    const col = a.col;   // what was on the screen when the button came up
    if (s === null || s === a.s) {
      if (n) this.drop(n);
      if (s === a.s) { this.red.has(s) ? this.red.delete(s) : this.red.add(s); Sound.play('tick'); this.paint(); }
      return;
    }
    const i = this.arrows.findIndex(x => x.from === a.s && x.to === s), same = i >= 0 && this.arrows[i].col === col;
    if (i >= 0) this.arrows.splice(i, 1);
    if (same) { if (n) { this.busy.delete(n); n.g.remove(); } Sound.play('tick'); }
    else {
      const spec = { from: a.s, to: s, col };
      this.arrows.push(spec);
      // The arrow in the hand becomes the arrow on the board, so it lands from wherever it is with the speed it has.
      if (n) {
        n.a = spec; n.g.dataset.tone = col; n.g.classList.remove('faint'); n.live = false; n.to = this.mid(s); n.tb = Board.knightly(a.s, s) ? 1 : 0;
        const key = ['mine', a.s, s, col].join();
        this.drawn.set(key, n);
        if (Motion.on) { n.ring = true; this.stir(n); } else { [n.x, n.y] = n.to; n.b = n.tb; this.trace(n); }
      }
      Sound.play('arrow');
    }
    this.drawArrows();
  }

  key(e) {
    if (e.key === 'Escape') {
      if (this.pending) { this.closePromo(); this.redraw(true); }
      else if (this.ctl.cancel && this.ctl.cancel()) { /* premoves cancelled */ }
      this.select(null); return;
    }
    if (!this.kb || this.pending) return;
    const step = { ArrowUp: 16, ArrowDown: -16, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) {
      e.preventDefault(); e.stopPropagation();
      const n = this.cursor + (this.flipped ? -step : step);
      if (!(n & 0x88)) { this.cursor = n; this.paint(); this.speak(n); }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const s = this.cursor;
      if (this.ctl.touch && this.ctl.touch()) return;
      if (this.ctl.press && this.ctl.press(s)) return;
      if (this.sel !== null && this.sel !== s && this.ctl.targets(this.sel).some(t => t.to === s)) { const f = this.sel; this.select(null); this.attempt(f, s, 'key'); }
      else if (this.sel === s) this.select(null);
      else if (this.pieces[s] && this.ctl.pick(s)) { this.select(s); this.speak(s, ' selected'); }
    }
  }
  speak(s, more) {
    const p = this.pieces[s];
    announce(CC.name(s) + (p ? ` ${p & 8 ? 'black' : 'white'} ${Art.WORDS[p & 7]}` : ' empty') + (more || ''));
  }

  destroy() { this.dropDrag(); if (this.rcOff) this.rcOff(); cancelAnimationFrame(this.arrowRaf); Board.all.delete(this); this.root.remove(); }
}
Board.all = new Set();
/* Six ways to cross a board. `ease` is the journey itself, `pace` how long it takes next to the others, `beats` what the body does meanwhile, as
   [milliseconds, transform], with `T` the moment it arrives, and `sit` the last little gesture. */
Board.STEP = {
  // The pawn skips one step ahead and lands flat.
  1: { ease: 'cubic-bezier(.3,0,.15,1)', pace: 0.9, sit: 'translateY(-5%) scale(1,1.06)',
    beats: T => [[0, 'none'], [T * 0.45, 'translateY(-11%) scale(1.02,1.13)'], [T, 'scale(1.15,1)'], [T + 75, 'translateY(-4%) scale(1,1.06)'], [T + 165, 'none']] },
  // The knight rears up and leaps over everything in its way.
  2: { ease: 'cubic-bezier(.45,.05,.35,1)', pace: 1.16, sit: 'translateY(-15%) rotate(-8deg) scale(1.03)',
    beats: (T, x, y, lean) => [[0, 'none'], [T * 0.5, `translateY(-40%) rotate(${lean * -13}deg) scale(1.2)`], [T * 0.98, `rotate(${lean * 6}deg) scale(1.2,1)`], [T + 85, `translateY(-9%) rotate(${lean * -3}deg) scale(1,1.08)`], [T + 180, 'none']] },
  // The bishop leans into its diagonal like a skater and snaps upright.
  3: { ease: 'cubic-bezier(.55,0,.1,1)', pace: 1, sit: 'rotate(8deg) scale(1.02)',
    beats: (T, x, y, lean) => [[0, 'none'], [T * 0.42, `rotate(${lean * 19}deg) scale(1.04,1.12)`], [T * 0.92, `rotate(${lean * 10}deg) scale(1.02)`], [T + 70, `rotate(${lean * -8}deg)`], [T + 140, `rotate(${lean * 3}deg)`], [T + 200, 'none']] },
  // The rook winds up, slams along its line and stops dead.
  4: { ease: 'cubic-bezier(.8,0,.15,1)', pace: 1, sit: 'translateY(-2%) scale(1.08,1)',
    beats: (T, x, y) => [[0, 'none'], [T * 0.22, `translate(${x * -10}%,${y * -10}%)`], [T * 0.62, `skewX(${x * -11}deg) scale(${x ? 1.1 : 1},${y ? 1.14 : 1})`], [T, `translate(${x * 9}%,${y * 9}%) skewX(${x * 4}deg)`], [T + 65, `translate(${x * -3}%,${y * -3}%)`], [T + 135, 'none']] },
  // The queen rises, sweeps and settles with a flourish.
  5: { ease: 'cubic-bezier(.35,0,.08,1)', pace: 1.06, sit: 'translateY(-7%) rotate(-7deg) scale(1.1)',
    beats: (T, x, y, lean) => [[0, 'none'], [T * 0.45, `translateY(-12%) rotate(${lean * -13}deg) scale(1.2)`], [T * 0.96, `rotate(${lean * 5}deg) scale(1.18,1.1)`], [T + 95, `translateY(-5%) rotate(${lean * -3}deg) scale(1.05)`], [T + 205, 'none']] },
  // The king takes two heavy steps and plants himself.
  6: { ease: 'cubic-bezier(.45,.05,.3,1)', pace: 1.1, sit: 'translateY(-4%) rotate(6deg)',
    beats: T => [[0, 'none'], [T * 0.28, 'translateY(-8%) rotate(-11deg)'], [T * 0.5, 'scale(1.06,1)'], [T * 0.76, 'translateY(-8%) rotate(11deg)'], [T, 'scale(1.16,1)'], [T + 80, 'translateY(-2%) scale(1,1.04)'], [T + 170, 'none']] }
};
/* The same gait, worked out for one single moment: where a piece is `l` milliseconds after it set out on a journey of `T`. `go` is the share of the way,
   the rest is what its body does, in squares and degrees. The videos use it, because they have to be able to show any moment. */
Board.pose = (() => {
  const curve = {}, plain = { x: 0, y: 0, r: 0, sx: 1, sy: 1, kx: 0 };
  function bend(css, p) {
    const [a, b, c, d] = curve[css] || (curve[css] = css.match(/-?[\d.]+(?=[,)])/g).map(Number));
    if (p <= 0) return 0; if (p >= 1) return 1;
    let lo = 0, hi = 1, t = p;
    for (let i = 0; i < 18; i++) { const u = 1 - t; if (3 * u * u * t * a + 3 * u * t * t * c + t * t * t < p) lo = t; else hi = t; t = (lo + hi) / 2; }
    const u = 1 - t; return 3 * u * u * t * b + 3 * u * t * t * d + t * t * t;
  }
  function read(css) {
    const o = Object.assign({}, plain);
    css.replace(/(\w+)\(([^)]*)\)/g, (_, f, v) => {
      const [p, q] = v.split(',').map(parseFloat);
      if (f === 'translateY') o.y += p / 100; else if (f === 'translate') { o.x += p / 100; o.y += q / 100; } else if (f === 'rotate') o.r += p; else if (f === 'skewX') o.kx += p; else if (f === 'scale') { o.sx *= p; o.sy *= q === undefined ? p : q; }
    });
    return o;
  }
  return (type, T, l, x, y) => {
    const S = Board.STEP[type], beats = S.beats(T, x, y, x || (y < 0 ? 0.5 : -0.5)), go = bend(S.ease, l / T);
    const i = beats.findIndex((b, n) => l >= b[0] && beats[n + 1] && l < beats[n + 1][0]);
    if (i < 0) return Object.assign({ go }, plain);
    const a = read(beats[i][1]), b = read(beats[i + 1][1]), q = bend(i % 2 ? 'cubic-bezier(.5,0,.8,.6)' : 'cubic-bezier(.2,.6,.35,1)', (l - beats[i][0]) / (beats[i + 1][0] - beats[i][0])), o = { go };
    for (const k in plain) o[k] = a[k] + (b[k] - a[k]) * q;
    return o;
  };
})();
Board.HELD = 1.14;   // how large a piece is in the hand; the same number as `.pc.pc-drag svg` in the stylesheet
Board.count = 0;
Board.byKey = false;
addEventListener('keydown', e => { if (e.key === 'Tab') Board.byKey = true; }, true);
addEventListener('pointerdown', () => { Board.byKey = false; }, true);
/* The arrow keys walk through the moves on every page that has moves: left and right one move, up to the start and down to the latest. Gives back what the
   key asks for, or null. A text field keeps its keys, and so does a board that is being played from the keyboard. A switch, a tab or a choice that was
   just clicked with the mouse does not hold on to them; reached with the Tab key, it keeps them for itself, as it should. */
Board.navKey = (e, board) => {
  const k = { ArrowLeft: 'prev', ArrowRight: 'next', ArrowUp: 'first', ArrowDown: 'last' }[e.key], t = e.target;
  if (!k || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return null;
  if (/^(SELECT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable) return null;
  if (t.tagName === 'INPUT' && (!/^(radio|checkbox)$/.test(t.type) || Board.byKey)) return null;
  if (board && board.kb && board.root.contains(t)) return null;
  return k;
};

// One polite live region for screen readers.
function announce(text) { const n = document.getElementById('say'); if (n) n.textContent = text; }
