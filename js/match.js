/* The match is loading. Two halves slide together, the players drop in, the badge lands between them, and while the bar fills your opponent puts on
   one of his acts. Then the halves part, and he hops to his seat beside the board.
   It shows only when animations are on. A click, a tap or any key ends it at once, and the board is ready underneath the whole time. */
const Match = (() => {
  const TIPS = ['Right-click cancels all your premoves at once.', 'You can stack as many premoves as you like.', 'Bring out knights and bishops before you attack.', 'Castle early and your king can relax.', 'Before you move, look at every check and every capture.',
    'Drag with the right button to draw arrows on the board.', 'Ask yourself what his last move attacks.', 'Stuck? A hint shows you the piece first, then the move.', 'You can take a move back whenever you like.'];
  const IN = 260, HIT = 760, ACT = 1080, LENGTH = 3500, OUT = 620;
  const POP = Motion.SPRING, SLAM = 'cubic-bezier(.5,0,.9,.4)', EASE = 'cubic-bezier(.2,.8,.2,1)';
  let el = null, timers = [], done = null, lastAct = {}, lastTip = -1;

  const at = (ms, f) => timers.push(setTimeout(f, ms));
  const $$in = sel => [...el.querySelectorAll(sel)];
  const one = sel => el.querySelector(sel);
  const go = (n, frames, ms, delay, easing, more) => Motion.run(n, frames, Object.assign({ duration: ms, delay: delay || 0, easing: easing || EASE, fill: 'both' }, more));
  // Any of `n`, but not the same one twice running.
  const bag = (n, last) => last < 0 || n < 2 ? Math.floor(Math.random() * n) : (last + 1 + Math.floor(Math.random() * (n - 1))) % n;

  // Everything on the screen gives a little when something heavy lands: one soft dip, no rattle.
  function quake(size, delay) { go(one('.mx-all'), [{ transform: 'none' }, { transform: `translateY(${size}px)`, offset: 0.3 }, { transform: 'none' }], 360, delay, 'cubic-bezier(.3,.6,.35,1)', { fill: 'none' }); }
  function burst(x, y, n, tones, delay, far) {
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'), a = (i + Math.random() * 0.6) / n * 6.283, d = far * (0.6 + Math.random() * 0.7), s = 8 + Math.random() * 14;
      b.className = i % 3 ? 'mx-bit' : 'mx-bit mx-star'; b.style.cssText = `left:${x};top:${y};width:${s}px;height:${i % 3 ? s * 0.6 : s}px;--c:${tones[i % tones.length]}`;
      one('.mx-all').append(b);
      go(b, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${200 + i * 30}deg)`, opacity: 1, offset: 0.5, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d * 1.1 + 120}px) rotate(${420 + i * 40}deg) scale(.4)`, opacity: 0 }], 900, delay, 'linear');
    }
  }
  const prop = (p, size) => { const n = document.createElement('i'); n.className = 'mx-prop'; n.style.setProperty('--s', size + '%'); n.innerHTML = Art.piece(p); one('.mx-pok').append(n); return n; };
  const face = (m, ms) => at(ms, () => el && Pok.mood(one('.mx-man'), m));

  /* ---------- his acts ---------- */
  // Distances are in percent of his own size, so they fit every screen.
  const ACTS = { pokpong: [
    // Juggling, with far too many pieces
    function juggle() {
      face('joy', ACT);
      [1, 2, 4, 5].forEach((p, i) => {
        const n = prop(p | (i % 2 ? 8 : 0), 24), lap = 1080, f = [];
        // Thrown high from his left hand to his right, then passed back low.
        for (let k = 0; k <= 24; k++) {
          const u = k / 24, up = u < 0.62, v = up ? u / 0.62 : (u - 0.62) / 0.38, x = up ? -42 + 84 * v : 42 - 84 * v, y = up ? -4 - 74 * 4 * v * (1 - v) : -4 + 15 * 4 * v * (1 - v);
          f.push({ left: 50 + x + '%', top: 72 + y + '%', transform: `translate(-50%,-50%) rotate(${Math.round(u * 360)}deg)` });
        }
        const a = Motion.run(n, f, { duration: lap, iterations: Infinity, easing: 'linear', delay: ACT - lap - i * lap / 4 });
        if (a) Motion.run(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: ACT + i * 70, fill: 'backwards' });
      });
    },
    // The whole army marches round him while he looks pleased with himself
    function parade() {
      at(ACT, () => el && Pok.smirk(one('.mx-man')));
      [6, 5, 4, 3, 2, 1].forEach((p, i) => {
        const n = prop(p | 8, 26), f = [];
        for (let k = 0; k <= 32; k++) {
          const u = k / 32 * 6.283, near = (Math.sin(u) + 1) / 2;
          f.push({ left: 50 + Math.cos(u) * 60 + '%', top: 74 + Math.sin(u) * 17 + '%', zIndex: near > 0.5 ? 3 : 0, transform: `translate(-50%,-50%) translateY(${-Math.abs(Math.sin(u * 5)) * 22}%) scale(${0.62 + near * 0.5})` });
        }
        Motion.run(n, f, { duration: 2600, iterations: Infinity, easing: 'linear', delay: ACT - 2600 - i * 2600 / 6 });
        Motion.run(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: ACT + i * 60, fill: 'backwards' });
      });
    },
    // A rook falls on his head. He takes it well
    function bonk() {
      const n = prop(4, 46), man = one('.mx-man'), T = ACT + 560;
      face('think', ACT - 120); face('wow', ACT + 230);
      go(n, [{ left: '54%', top: '-150%', transform: 'translate(-50%,-50%) rotate(-30deg)', easing: 'cubic-bezier(.5,0,.95,.6)' }, { left: '54%', top: '2%', transform: 'translate(-50%,-50%)', offset: 0.36, easing: 'cubic-bezier(.2,.7,.5,1)' }, { left: '96%', top: '-38%', transform: 'translate(-50%,-50%) rotate(150deg)', offset: 0.6, easing: 'cubic-bezier(.5,0,.9,.6)' }, { left: '128%', top: '86%', transform: 'translate(-50%,-50%) rotate(350deg)', offset: 0.88 }, { left: '128%', top: '86%', transform: 'translate(-50%,-50%) rotate(360deg)' }], 1550, T - 558, 'linear');
      go(man, [{ transform: 'none' }, { transform: 'scale(1.16,.7)', easing: POP }, { transform: 'none' }], 520, T, EASE, { fill: 'none' });
      at(T, () => { if (!el) return; quake(3); Sound.play('capture'); Pok.mood(man, 'sad'); burst('50%', '50%', 0, [], 0, 0); });
      for (let i = 0; i < 4; i++) {
        const s = document.createElement('i'), f = [];
        s.className = 'mx-dizzy'; one('.mx-pok').append(s);
        for (let k = 0; k <= 20; k++) { const u = (k / 20 + i / 4) * 6.283; f.push({ left: 50 + Math.cos(u) * 34 + '%', top: 6 + Math.sin(u) * 7 + '%', zIndex: Math.sin(u) > 0 ? 3 : 0 }); }
        Motion.run(s, f, { duration: 900, iterations: Infinity, easing: 'linear', delay: -900 });
        go(s, [{ opacity: 0, offset: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], 1150, T + 40, 'linear');
      }
      face('joy', T + 1120);
    }
  ], hobbes: [
    // He moves every piece of a whole army at once and is ready before anybody else has sat down
    function setup() {
      face('focus', ACT); face('smirk', ACT + 1250); at(ACT + 1260, () => el && Pok.pulse(one('.mx-man'), 'glasses'));
      [4, 2, 3, 5, 6, 3, 2, 4].forEach((p, i) => {
        const n = prop(p | 8, 19), x = 50 + (i - 3.5) * 15.500, t = ACT + i * 130;
        go(n, [{ left: 50 + (i % 2 ? 46 : -46) + '%', top: '40%', transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { left: x + '%', top: '62%', transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: 0.5, easing: 'cubic-bezier(.5,0,.9,.6)' }, { left: x + '%', top: '97%', transform: 'translate(-50%,-50%) scale(1.12,.84)', opacity: 1, offset: 0.8 }, { left: x + '%', top: '95%', transform: 'translate(-50%,-50%)', opacity: 1 }], 430, t, 'linear');
        at(t + 330, () => el && Sound.play('tick'));
      });
    },
    // One chair does not hold him: left, right, left, and then he jumps
    function spring() {
      const man = one('.mx-man'), f = [[0, 0, 0], [-16, -16, -8], [-24, 0, 0], [0, -24, 0], [24, 0, 0], [12, -30, 8], [0, 0, 0]].map(([x, y, r], i) => ({ transform: `translate(${x}%,${y}%) rotate(${r}deg) scale(${y ? '.97,1.05' : '1.06,.93'})`, easing: i % 2 ? 'cubic-bezier(.5,0,.8,.5)' : 'cubic-bezier(.2,.6,.5,1)' }));
      face('cheer', ACT); go(man, f, 1350, ACT, 'linear', { fill: 'none' }); face('smirk', ACT + 1400); at(ACT + 1420, () => el && Pok.pulse(one('.mx-man'), 'brows'));
    },
    // Three bishops circle him like planets while he explains something very quickly
    function orbit() {
      face('idle', ACT); at(ACT + 60, () => { if (el) { Pok.talk(one('.mx-man'), 1900); Pok.pulse(one('.mx-man'), 'explain'); } });
      [3, 5, 3, 2].forEach((p, i) => {
        const n = prop(p | (i % 2 ? 8 : 0), 22), f = [];
        for (let k = 0; k <= 32; k++) { const u = (k / 32 + i / 4) * 6.283, near = (Math.sin(u) + 1) / 2; f.push({ left: 50 + Math.cos(u) * 58 + '%', top: 48 + Math.sin(u) * 22 - Math.cos(u) * 16 + '%', zIndex: near > 0.5 ? 3 : 0, transform: `translate(-50%,-50%) scale(${0.6 + near * 0.5})` }); }
        Motion.run(n, f, { duration: 1500, iterations: Infinity, easing: 'linear', delay: ACT - 1500 });
        Motion.run(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: ACT + i * 60, fill: 'backwards' });
      });
    }
  ], shin: [
    // Gifts: a knight, a bishop and a rook float over to your side, one after another, and he smiles a little shyly
    function gifts() {
      face('shy', ACT); face('idle', ACT + 1500);
      [2, 3, 4].forEach((p, i) => {
        const n = prop(p | 8, 24), t = ACT + i * 300;
        go(n, [{ left: '50%', top: '78%', transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { left: '30%', top: '30%', transform: 'translate(-50%,-50%) scale(1) rotate(-8deg)', opacity: 1, offset: 0.35 },
          { left: '-10%', top: 22 + i * 14 + '%', transform: 'translate(-50%,-50%) scale(1) rotate(6deg)', opacity: 1, offset: 0.8 }, { left: '-40%', top: 26 + i * 14 + '%', transform: 'translate(-50%,-50%) scale(.9)', opacity: 0 }], 1500, t, 'cubic-bezier(.3,.1,.3,1)');
        at(t + 420, () => el && burst('30%', '30%', 5, ['#ff9fc0', '#7fd8ff', '#ffe08a'], 0, 46));
      });
    },
    // He draws: pieces rise one by one into a small rainbow over his head, and he looks up at it, pleased
    function arc() {
      face('proud', ACT + 900); at(ACT, () => el && Pok.look(one('.mx-man'), innerWidth * 0.7, 0, 1600));
      [1, 2, 3, 4, 5].forEach((p, i) => {
        const n = prop(p | 8, 19), u = i / 4, x = 50 + Math.cos(Math.PI * (1 - u)) * 52, y = 10 - Math.sin(Math.PI * u) * 26, t = ACT + i * 170;
        go(n, [{ left: '50%', top: '80%', transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { left: x + '%', top: y + '%', transform: 'translate(-50%,-50%) scale(1.15)', opacity: 1, offset: 0.7, easing: POP }, { left: x + '%', top: y + '%', transform: 'translate(-50%,-50%)', opacity: 1 }], 620, t, EASE);
        at(t + 430, () => el && Sound.play('tick'));
      });
      at(ACT + 1100, () => el && burst('50%', '-6%', 10, ['#ff9fc0', '#7fd8ff', '#ffe08a', '#b79cff'], 0, 90));
    },
    // A tower: he stacks a pawn, a knight, a bishop and a rook on one another, very calmly, and nods once it stands
    function tower() {
      face('focus', ACT); face('cheer', ACT + 1400); at(ACT + 1420, () => el && Pok.pulse(one('.mx-man'), 'nod'));
      [4, 3, 2, 1].forEach((p, i) => {
        const n = prop(p | 8, 20), y = 92 - i * 17, t = ACT + i * 300;
        go(n, [{ left: '108%', top: '-30%', transform: 'translate(-50%,-50%) rotate(40deg)', opacity: 0 }, { left: '104%', top: y - 4 + '%', transform: 'translate(-50%,-50%) rotate(-4deg)', opacity: 1, offset: 0.78, easing: 'cubic-bezier(.5,0,.9,.6)' }, { left: '104%', top: y + '%', transform: 'translate(-50%,-50%) scale(1.08,.9)', opacity: 1, offset: 0.9 }, { left: '104%', top: y + '%', transform: 'translate(-50%,-50%)', opacity: 1 }], 520, t, 'linear');
        at(t + 470, () => el && Sound.play('tick'));
      });
    }
  ] };

  function build(o) {
    const n = document.createElement('div'), b = BOTS[o.bot];
    n.id = 'match'; n.dataset.bot = o.bot; n.setAttribute('role', 'status');
    // Tips about the right mouse button are no use on a touch screen.
    const tips = matchMedia('(hover: hover)').matches ? TIPS : TIPS.filter(t => !/right/i.test(t));
    lastTip = bag(tips.length, lastTip);
    n.innerHTML = `<span class="sr">Loading the match: you against ${b.name}</span><div class="mx-all" aria-hidden="true">
      <div class="mx-side mx-left"><i class="mx-rays"></i></div><div class="mx-side mx-right"><i class="mx-rays"></i></div>
      <div class="mx-you"><div class="mx-king">${Art.piece(6 | o.colour)}</div><div class="mx-plate"><b>You</b><span>${o.colour ? 'Black' : 'White'}</span></div></div>
      <div class="mx-him"><div class="mx-pok"><div class="mx-man" data-who="${o.bot}" data-m="idle">${Pok.svg('idle', o.bot)}</div></div><div class="mx-plate"><b>${b.name}</b><span>${o.colour ? 'White' : 'Black'}, ${b.elo}</span></div></div>
      <em class="mx-vs"><i></i><b>VS</b></em>
      <div class="mx-foot"><p>${tips[lastTip]}</p><div class="mx-bar"><i></i></div><div class="mx-rider">${Art.piece(2)}</div><small>Tap to skip</small></div></div>`;
    document.body.append(n);
    return n;
  }

  /* Opens the screen. Resolves when the board may be used, with how the screen ended. `o.bot` is who plays, `o.seat` where he sits during the game. */
  function open(o) {
    close();
    if (!Motion.on || document.hidden) return Promise.resolve('none');
    el = build(o);
    const tall = innerWidth < innerHeight * 0.9, side = k => tall ? `translate3d(0,${k * 102}%,0)` : `translate3d(${k * 102}%,0,0)`;
    const [L, R] = $$in('.mx-side'), you = one('.mx-king'), man = one('.mx-man'), vs = one('.mx-vs'), plates = $$in('.mx-plate'), foot = one('.mx-foot');
    const sun = ['#ffffff', '#ffe2a8', '#b9ece4', '#cdb9ff'];

    // The halves meet.
    go(L, [{ transform: side(-1) }, { transform: 'none' }], IN, 0, SLAM); go(R, [{ transform: side(1) }, { transform: 'none' }], IN, 0, SLAM);
    quake(3, IN); Sound.play('page'); at(IN, () => Sound.play('move'));
    // The players drop in: long on the way down, flat when they land, and they ring like springs.
    const dropIn = (n, delay) => go(n, [{ transform: 'translateY(-190%) scale(.9,1.2)', opacity: 1, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(0) scale(.94,1.1)', offset: 0.42, easing: EASE }, { transform: 'scale(1.2,.74)', offset: 0.52, easing: EASE }, { transform: 'translateY(-11%) scale(.95,1.07)', offset: 0.7, easing: 'ease-in' }, { transform: 'scale(1.07,.93)', offset: 0.86, easing: 'ease-out' }, { transform: 'none' }], 640, delay, 'linear');
    dropIn(you, IN - 40); dropIn(man, IN + 90);
    at(IN + 90 + 290, () => { if (!el) return; Pok.mood(man, 'joy'); Sound.play('castle'); });
    plates.forEach((p, i) => go(p, [{ transform: `translateX(${i ? 130 : -130}%) skewX(${i ? -14 : 14}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 520, IN + 300 + i * 90, Motion.SOFT));
    // VS.
    go(vs, [{ transform: 'translate(-50%,-50%) scale(4.2) rotate(-24deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(3) rotate(-18deg)', opacity: 1, offset: 0.3 }, { transform: 'translate(-50%,-50%) scale(.8) rotate(5deg)', offset: 0.75 }, { transform: 'translate(-50%,-50%) scale(1.12) rotate(-3deg)', offset: 0.87 }, { transform: 'translate(-50%,-50%)' }], 380, HIT - 285, 'cubic-bezier(.4,0,.8,.6)');
    quake(5, HIT); at(HIT, () => el && Sound.play('clash')); burst('50%', '50%', 22, sun, HIT, Math.min(innerWidth, innerHeight) * 0.42);
    go(one('.mx-vs i'), [{ transform: 'scale(.6)', opacity: 0.9 }, { transform: 'scale(3.4)', opacity: 0 }], 520, HIT);
    Motion.run(one('.mx-vs b'), [{ transform: 'none' }, { transform: 'scale(1.09) rotate(-2deg)' }, { transform: 'none' }], { duration: 620, iterations: Infinity, easing: 'ease-in-out', delay: HIT + 200 });
    // The king hops about while he waits.
    Motion.run(you.firstChild, [{ transform: 'none' }, { transform: 'scale(1.08,.9)', offset: 0.12 }, { transform: 'translateY(-15%) rotate(-5deg) scale(.96,1.06)', offset: 0.42 }, { transform: 'scale(1.07,.92)', offset: 0.72 }, { transform: 'none', offset: 0.86 }, { transform: 'none' }], { duration: 900, iterations: Infinity, easing: 'ease-out', delay: ACT + 80 });
    // The bar: quick, a little stuck, quick again. A knight gallops along its end.
    go(foot, [{ transform: 'translateY(140%)' }, { transform: 'none' }], 460, IN + 160, Motion.SOFT);
    const load = [[0, 0], [0.24, 0.3], [0.42, 0.38], [0.6, 0.72], [0.78, 0.8], [1, 1]], span = LENGTH - ACT + 260, from = ACT - 320;
    go(one('.mx-bar i'), load.map(([offset, x]) => ({ offset, transform: `scaleX(${x})`, easing: 'ease-in-out' })), span, from, 'linear');
    go(one('.mx-rider'), load.map(([offset, x]) => ({ offset, left: `calc(var(--pad) + (100% - 2 * var(--pad)) * ${x})`, easing: 'ease-in-out' })), span, from, 'linear');
    Motion.run(one('.mx-rider').firstChild, [{ transform: 'rotate(-9deg)' }, { transform: 'translateY(-34%) rotate(8deg)', offset: 0.5 }, { transform: 'rotate(-9deg)' }], { duration: 300, iterations: Infinity, easing: 'ease-in-out' });
    const mine = ACTS[o.bot]; lastAct[o.bot] = bag(mine.length, o.bot in lastAct ? lastAct[o.bot] : -1);
    mine[lastAct[o.bot]]();

    const skip = e => { if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta|Tab)$/.test(e.key)) return; leave(o, true); };
    el.addEventListener('pointerdown', skip); addEventListener('keydown', skip, { once: true, capture: true });
    el.off = () => removeEventListener('keydown', skip, true);
    at(LENGTH, () => leave(o));
    return new Promise(r => { done = r; });
  }

  // The halves part. He jumps to his seat, so the one on the screen and the one beside the board are the same boy.
  function leave(o, quick) {
    if (!el || el.leaving) return;
    el.leaving = true; timers.forEach(clearTimeout); timers = []; el.off();
    el.style.pointerEvents = 'none';
    const tall = innerWidth < innerHeight * 0.9, ms = quick ? 380 : OUT, [L, R] = $$in('.mx-side'), off = k => tall ? `translate3d(0,${k * 104}%,0)` : `translate3d(${k * 104}%,0,0)`;
    go(L, [{ transform: 'none' }, { transform: off(-1) }], ms, 60, Motion.GLIDE); go(R, [{ transform: 'none' }, { transform: off(1) }], ms, 60, Motion.GLIDE);
    for (const n of $$in('.mx-prop, .mx-dizzy, .mx-bit')) n.remove();
    $$in('.mx-plate').forEach((n, i) => go(n, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${i ? 120 : -120}%)`, opacity: 0 }], ms * 0.6, 0, 'ease-in'));
    go(one('.mx-vs'), [{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.25)', opacity: 1, offset: 0.35 }, { transform: 'translate(-50%,-50%) scale(0) rotate(40deg)', opacity: 0 }], ms * 0.7, 0, 'ease-in');
    go(one('.mx-king'), [{ transform: 'none', opacity: 1 }, { transform: 'translateY(60%) scale(.4)', opacity: 0 }], ms * 0.6, 0, 'ease-in');
    go(one('.mx-foot'), [{ transform: 'none' }, { transform: 'translateY(150%)' }], ms * 0.6, 0, 'ease-in');
    const man = one('.mx-man'), a = man.getBoundingClientRect(), b = o.seat && o.seat.getBoundingClientRect();
    Pok.mood(man, 'joy');
    if (b && b.width && a.width) {
      const k = b.width / a.width, dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.bottom - a.bottom;
      go(man, [{ transform: 'none', transformOrigin: '50% 100%', easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 90}px) scale(${(1 + k) / 2}) rotate(-12deg)`, transformOrigin: '50% 100%', offset: 0.5, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate(${dx}px,${dy}px) scale(${k})`, transformOrigin: '50% 100%' }], ms + 60, 0, 'linear');
      go(man, [{ opacity: 1 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], ms + 90, 0, 'linear');
    }
    const f = done; done = null;
    Sound.play('start', ms * 0.5);
    at(ms * 0.55, () => f && f(quick ? 'skipped' : 'played'));
    at(ms + 110, close);
  }
  function close() {
    timers.forEach(clearTimeout); timers = [];
    if (el) { if (el.off) el.off(); el.remove(); el = null; }
    if (done) { const f = done; done = null; f('closed'); }
  }
  return { open, close, ACTS, TIPS, LENGTH, get on() { return !!el; } };
})();
