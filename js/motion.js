/* The feel of the place: presses, gliding pills, page changes, tooltips, confetti and the tap sounds that go with them.
   Everything moves with transforms and opacity only, so the browser can do it without redrawing the page.
   `Prefs.motion` turns the interface movement off; sliding pieces follow `Prefs.anim`. */
const Motion = (() => {
  // The same two springs as in the stylesheet, or close copies of them in browsers that only know simple curves.
  const real = window.CSS && CSS.supports('transition-timing-function', 'linear(0, 1)');
  const SPRING = real ? 'linear(0, 0.051, 0.182, 0.357, 0.548, 0.732, 0.893, 1.022, 1.114, 1.17, 1.194, 1.193, 1.173, 1.142, 1.105, 1.068, 1.034, 1.006, 0.985, 0.971, 0.963, 0.961, 0.964, 0.969, 0.976, 0.983, 0.99, 0.997, 1.001, 1.005, 1.007, 1.008, 1.007, 1.007, 1)' : 'cubic-bezier(.34,1.7,.5,1)', SOFT = real ? 'linear(0, 0.028, 0.102, 0.204, 0.322, 0.445, 0.565, 0.676, 0.775, 0.86, 0.929, 0.984, 1.025, 1.054, 1.072, 1.081, 1.084, 1.081, 1.074, 1.066, 1.056, 1.046, 1.036, 1.026, 1.018, 1.011, 1.006, 1.001, 0.998, 0.995, 0.994, 0.993, 0.993, 0.993, 1)' : 'cubic-bezier(.3,1.3,.45,1)', OUT = 'cubic-bezier(.2,.8,.2,1)', GLIDE = 'cubic-bezier(.66,0,.14,1)';
  const on = () => Prefs.motion;

  // One animation, or nothing at all when motion is off. `force` is for the board, which has its own setting.
  function run(el, frames, opts, force) {
    if (!el || !el.animate || !(force || on())) return null;
    return el.animate(frames, Object.assign({ duration: 260, easing: OUT }, opts));
  }

  /* ---------- presses ---------- */
  const PRESS = '.btn,.ib,.tmenu button,#nav a,#nav .nhead,.burger,.mute,.pz,.stop,.clips button,#themes button,.back,.x,.prechip,button.mv,.seg label,.swatches label,.oplist li > button,.promo button,#uis button,.pick';
  let held = null, since = 0;
  function press(e) {
    if (e.button) return;
    const n = e.target.closest && e.target.closest(PRESS);
    if (!n || n.disabled) return;
    release();
    held = n; since = performance.now();
    n.classList.add('press');
  }
  // Even the quickest tap stays down long enough to be seen.
  function release() {
    const n = held;
    if (!n) return;
    held = null;
    setTimeout(() => n.classList.remove('press'), Math.max(0, 85 - (performance.now() - since)));
  }

  /* ---------- pills that glide to the chosen option ---------- */
  const pills = new WeakMap();
  const watch = new ResizeObserver(list => {
    for (const { target } of list) target.isConnected ? place(target, false) : watch.unobserve(target);
  });
  function place(box, glide) {
    const p = pills.get(box), a = p && p.pick();
    if (!p) return;
    const ok = a && a.offsetWidth;
    p.el.classList.toggle('go', !!(glide && ok && p.set));
    p.el.classList.toggle('on', !!ok);
    if (!ok) { p.set = false; return; }
    p.el.style.width = a.offsetWidth + 'px'; p.el.style.height = a.offsetHeight + 'px';
    // The chosen one may lie deeper inside, in a box of its own: add up the way out to the box.
    let x = 0, y = 0;
    for (let n = a; n && n !== box; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    p.el.style.transform = `translate(${x}px,${y}px)`;
    p.set = true;
  }
  function pill(box, pick) {
    const el = document.createElement('i');
    el.className = 'pill'; el.setAttribute('aria-hidden', 'true');
    box.prepend(el);
    pills.set(box, { el, pick, set: false });
    watch.observe(box);
    place(box, false);
  }
  // Give every segmented choice inside `root` its pill.
  function segs(root) {
    for (const s of root.querySelectorAll('.seg:not(.gl)')) {
      s.classList.add('gl');
      pill(s, () => { const c = s.querySelector('input:checked'); return c && c.parentNode; });
      s.addEventListener('change', () => place(s, true));
    }
    for (const s of root.querySelectorAll('.swatches:not(.gl)')) {
      s.classList.add('gl');
      pill(s, () => { const c = s.querySelector('input:checked'); return c && c.parentNode; });
      s.addEventListener('change', () => place(s, true));
    }
  }

  /* ---------- slides ---------- */
  /* Every change of scene works like the next slide of a good presentation. The new one pushes in from the side it lives on, the old one
     sinks back behind it, and then the parts of the new one arrive in order. The page is usable from the first moment: only the picture
     of the old one is still on its way out. */
  const SLIDE = 560;
  let tidy = null;
  function clear() { if (tidy) { const f = tidy; tidy = null; f(); } }
  // `next` comes in over `prev`. `lost` is how far the page was scrolled when `prev` was last seen, so it leaves from where it stood.
  function slide(next, prev, dir, lost) {
    clear();
    if (!on()) return;
    const main = document.getElementById('main'), w = [];
    next.classList.add('arriving'); main.classList.add('sliding');
    if (prev) {
      prev.classList.add('leaving'); prev.style.top = -(lost || 0) + 'px';
      w.push(run(prev, [{ transform: 'none', opacity: 1 }, { transform: `translate3d(${dir * -24}%,0,0) scale(.95)`, opacity: 0.25 }], { duration: SLIDE, easing: GLIDE, fill: 'forwards' }));
    }
    w.push(run(next, [{ transform: `translate3d(${dir * 100}%,0,0)` }, { transform: 'none' }], { duration: SLIDE, easing: GLIDE }));
    enter(next, 190);
    const end = setTimeout(clear, SLIDE + 30);
    tidy = () => {
      clearTimeout(end);
      for (const a of w) a.cancel();
      next.classList.remove('arriving'); main.classList.remove('sliding');
      if (prev) { prev.classList.remove('leaving'); prev.style.top = ''; if (prev.classList.contains('mo-copy')) prev.remove(); }
    };
  }
  /* From page to page: the old one lets go at once, the new one rises a little and is there. The page can be used from the first moment; only the picture of the
     old one is still fading. */
  const FADE = 120, RISE = 300;
  function wipe(next, prev, lost) {
    clear();
    if (!on()) return;
    const main = document.getElementById('main'), html = document.documentElement, w = [];
    next.classList.add('arriving'); main.classList.add('sliding'); html.classList.add('wiping');
    if (prev) { prev.classList.add('leaving'); prev.style.top = -(lost || 0) + 'px'; w.push(run(prev, [{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: 'ease-out', fill: 'forwards' })); }
    w.push(run(next, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: RISE, delay: FADE * 0.6, fill: 'backwards' }));
    const end = setTimeout(clear, FADE * 0.6 + RISE + 20);
    tidy = () => { clearTimeout(end); for (const a of w) if (a) a.cancel(); if (prev) { prev.classList.remove('leaving'); prev.style.top = ''; } next.classList.remove('arriving'); main.classList.remove('sliding'); html.classList.remove('wiping'); };
  }
  // A still copy of `box`, lying exactly over it, for pages that are rebuilt in place. It belongs to nobody: no names, no focus, no clicks.
  function copy(box) {
    if (!on() || !box.firstElementChild || !box.offsetWidth) return null;
    const g = box.cloneNode(true);
    g.classList.add('mo-copy'); g.setAttribute('aria-hidden', 'true'); g.inert = true; g.removeAttribute('id');
    for (const n of g.querySelectorAll('[name],[id]:not(svg *)')) { n.removeAttribute('name'); n.removeAttribute('id'); }
    return g;
  }
  // Rebuild a whole page inside its own frame. `how`: 1 or -1 slides, 'in' and 'out' step closer and further away.
  function swap(box, how, change) {
    clear();
    const g = copy(box), lost = scrollY, main = document.getElementById('main');
    change();
    scrollTo(0, 0);
    if (!g) return;
    main.append(g);
    if (typeof how === 'number') { slide(box, g, how, lost); return; }
    const close = how === 'in';
    g.classList.add('leaving'); g.style.top = -lost + 'px'; main.classList.add('sliding');
    const a = run(g, [{ transform: 'none', opacity: 1 }, { transform: `scale(${close ? 1.07 : 0.94})`, opacity: 0 }], { duration: 380, easing: GLIDE, fill: 'forwards' });
    enter(box, close ? 170 : 60);
    const end = setTimeout(clear, 400);
    tidy = () => { clearTimeout(end); if (a) a.cancel(); g.remove(); main.classList.remove('sliding'); };
  }
  // One part of a page changes while the rest stays: the old picture slides off one side as the new one comes in from the other.
  function reel(box, dir, change) {
    for (const o of box.parentNode.querySelectorAll(':scope > .mo-copy')) o.remove();   // one picture leaving at a time
    const g = copy(box);
    change();
    if (!g) return;
    g.style.cssText += `;position:absolute;z-index:0;margin:0;left:${box.offsetLeft}px;top:${box.offsetTop}px;width:${box.offsetWidth}px;height:${box.offsetHeight}px;pointer-events:none`;
    box.after(g);
    run(g, [{ transform: 'none', opacity: 1 }, { transform: `translate3d(${dir * -34}%,0,0) scale(.94)`, opacity: 0 }], { duration: 460, easing: GLIDE, fill: 'forwards' });
    setTimeout(() => g.remove(), 470);
  }
  // Cards and panels arrive one after another, a blink apart.
  function enter(root, wait) {
    if (!on()) return;
    const items = [...root.querySelectorAll('.stage > .panel, .stage > .sets > section, .storymap header, .trail, .vista, .cards > li, .oplist li')].slice(0, 12);
    items.forEach((n, i) => run(n, [{ opacity: 0, transform: 'translateY(26px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: (wait || 0) + i * 42, easing: SOFT, fill: 'backwards' }));
  }

  /* ---------- new colours ---------- */
  /* The new colours are put on in one go, behind a picture of the page as it was, and the new page grows out of the spot that was pressed in a circle.
     The browser draws that circle on its own, so nothing on the page has to be worked out again while it grows, however much of the page there is.
     A new choice before the circle is done simply starts a new one, so somebody can run a finger along the whole row and every colour answers.
     Browsers without view transitions, and still motion, switch at once. */
  let spot = [0, 0, 0];
  addEventListener('pointerdown', e => { spot = [e.clientX, e.clientY, performance.now()]; }, true);
  function wash(change) {
    if (!on() || document.hidden || !document.startViewTransition) { change(); return; }
    // A key press has no place of its own, so the circle starts at the control that has the focus.
    let [x, y, when] = spot;
    if (performance.now() - when > 900) { const r = (document.activeElement || document.body).getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 2, root = document.documentElement;
    // The browser takes its picture at the next frame. If no frame comes (a page that is not being drawn), the colours change anyway.
    let done = false; const go = () => { if (!done) { done = true; change(); } };
    const t = document.startViewTransition(go);
    setTimeout(() => { if (!done) { t.skipTransition(); go(); } }, 150);
    t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 460, easing: OUT, pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  }
  /* ---------- the loading screen ---------- */
  /* A pawn crosses the eight squares of one file while the page gets its fonts and draws its pieces; on the last square it becomes a queen
     and the screen fades away from the page. It is never held longer than the walk takes, or a second and a half if fonts are slow. */
  async function raise(page) {
    const b = document.getElementById('boot');
    if (!b) return;
    const fonts = Promise.race([document.fonts ? document.fonts.ready : 0, sleep(1500)]);
    if (!on() || document.hidden) { await fonts; b.remove(); return; }
    const man = b.querySelector('.boot-man'), steps = b.querySelectorAll('.boot-row i');
    man.innerHTML = Art.piece(1);
    const step = 68;
    for (let i = 1; i < 8; i++) {
      steps[i].classList.add('on');
      man.style.setProperty('--n', i);
      run(man.firstChild, [{ transform: 'none' }, { transform: 'translateY(-26%) scale(.97,1.04)' }, { transform: 'none' }], { duration: step });
      await sleep(step);
    }
    await fonts;
    man.innerHTML = Art.piece(5);
    run(man.firstChild, [{ transform: 'scale(.6)' }, { transform: 'none' }], { duration: 320, easing: SPRING });
    await sleep(230);
    run(b.firstElementChild, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-16px)', opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
    run(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 130, easing: 'ease-out', fill: 'forwards' }); b.style.pointerEvents = 'none';
    setTimeout(() => b.remove(), 400);
  }

  // Grow one thing out of another: `el` starts where `from` was on the screen and springs to its own place.
  function fly(el, from, ms) {
    if (!on() || !el || !from || !from.width) return null;
    const to = el.getBoundingClientRect();
    if (!to.width) return null;
    const start = `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width})`;
    return run(el, [{ transformOrigin: '0 0', transform: start }, { transformOrigin: '0 0', transform: 'none' }], { duration: ms || 600, easing: SOFT });
  }

  /* ---------- cards on springs ---------- */
  /* A card leans towards the pointer, sinks when it is pressed and swings back when it is let go. Each of its four values (two tilts,
     height, size) is a weight on a spring, stepped frame by frame, so it keeps its speed when its target changes half-way. The springs are damped enough
     that nothing wobbles.
     Which card is under the pointer is decided by its place in the list, which keeps still, and not by the card itself: a card that has risen would
     otherwise slip out from under the pointer, fall back, come under it again, and shake. The card under the pointer carries the class `hot`. */
  const STIFF = 240, DAMP = 24, REST = [0, 0, 0, 1];
  function tilt(root, sel) {
    const cards = new Map();
    let raf = 0, then = 0, hot = null;
    const of = n => { let s = cards.get(n); if (!s) cards.set(n, s = { x: REST.slice(), v: [0, 0, 0, 0], to: REST.slice() }); return s; };
    const aim = (n, to, kick) => { const s = of(n); s.to = to; if (kick) s.v[3] += kick; if (!raf) { then = performance.now(); raf = requestAnimationFrame(step); } };
    function step(t) {
      const dt = Math.max(0.001, Math.min(0.05, (t - then) / 1000)), n4 = Math.ceil(dt * 240), h = dt / n4;
      then = t; raf = 0;
      let busy = false;
      for (const [n, s] of cards) {
        if (!n.isConnected) { cards.delete(n); continue; }
        for (let k = 0; k < n4; k++) for (let i = 0; i < 4; i++) { s.v[i] += ((s.to[i] - s.x[i]) * STIFF - s.v[i] * DAMP) * h; s.x[i] += s.v[i] * h; }
        const still = s.x.every((x, i) => Math.abs(x - s.to[i]) < (i === 3 ? 0.0008 : 0.04) && Math.abs(s.v[i]) < (i === 3 ? 0.01 : 0.5));
        if (still) s.x = s.to.slice(); else busy = true;
        if (still && s.to === REST) { n.style.transform = ''; cards.delete(n); continue; }
        n.style.transform = `perspective(900px) translateY(${s.x[2].toFixed(2)}px) rotateX(${s.x[0].toFixed(2)}deg) rotateY(${s.x[1].toFixed(2)}deg) scale(${s.x[3].toFixed(4)})`;
      }
      if (busy) raf = requestAnimationFrame(step);
    }
    const leave = () => { if (hot) { aim(hot, REST); hot.classList.remove('hot'); } hot = null; };
    const over = (n, e) => { const r = n.parentNode.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom; };
    root.addEventListener('pointermove', e => {
      if (!on() || e.pointerType !== 'mouse') return;
      let n = e.target.closest(sel);
      if (!n && hot && hot.isConnected && over(hot, e)) n = hot;
      if (n !== hot) leave();
      if (!n) return;
      hot = n; n.classList.add('hot');
      // Measured from the list item, which keeps still while the card itself moves.
      const r = n.parentNode.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      aim(n, [py * -9, px * 10, -6, e.buttons ? 0.96 : 1.02]);
    });
    root.addEventListener('pointerleave', leave);
    root.addEventListener('pointerdown', e => { const n = on() && !e.button && e.target.closest(sel); if (n) aim(n, [of(n).to[0], of(n).to[1], -1, 0.93]); });
    const up = () => { for (const [n, s] of cards) if (s.to[3] < 1) aim(n, n === hot ? [s.to[0], s.to[1], -6, 1.02] : REST, 0.8); };
    for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, up);
  }

  /* ---------- tooltips ---------- */
  let tip = null, tipFor = null, tipTimer = 0;
  function hideTip() { clearTimeout(tipTimer); tipFor = null; if (tip) tip.hidden = true; }
  function showTip(n) {
    if (!n.isConnected) return;
    if (!tip) { tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'tooltip'); document.body.append(tip); }
    tip.textContent = n.dataset.tip; tip.hidden = false;
    const r = n.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, above = r.top > h + 14;
    const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = above ? r.top - h - 8 : r.bottom + 8;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    run(tip, [{ opacity: 0, transform: `translateY(${above ? 8 : -8}px) scale(.8)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: SPRING });
  }

  /* ---------- confetti ---------- */
  function confetti(host, n) {
    if (!on()) return;
    const s = getComputedStyle(host), tones = [1, 2, 3, 4].map(k => s.getPropertyValue('--fx' + k).trim()).concat('#ffc530');
    for (let i = 0; i < (n || 26); i++) {
      const b = document.createElement('i'), a = Math.random() * 6.283, d = 110 + Math.random() * 190, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8 - 60;
      b.className = 'bit'; b.style.background = tones[i % tones.length];
      host.append(b);
      run(b, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${Math.random() * 500 - 250}deg)`, opacity: 1, offset: 0.45, easing: 'cubic-bezier(.4,0,.9,.6)' }, { transform: `translate(${x * 1.15}px,${y + 260}px) rotate(${Math.random() * 900 - 450}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 700, fill: 'both' });
      setTimeout(() => b.remove(), 2300);
    }
  }

  // The ring of a click, for the pointer of cursor.css. On a board the pieces answer by themselves.
  function pop(e) {
    if (e.button || e.pointerType !== 'mouse' || !on() || Prefs.cursor === false || (e.target.closest && e.target.closest('.board, input[type=range]'))) return;
    const n = document.createElement('i'); n.className = 'click-pop'; n.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`; n.innerHTML = '<b></b>' + '<s></s>'.repeat(4);
    (document.fullscreenElement || document.body).append(n);
    run(n.firstChild, [{ transform: 'scale(.25)', opacity: 0.95 }, { transform: 'scale(1)', opacity: 0 }], { duration: 380, fill: 'both' });
    [...n.children].slice(1).forEach((s, i) => { const t = `rotate(${45 + i * 90}deg)`; run(s, [{ transform: `${t} translateY(-7px) scaleY(.5)`, opacity: 1 }, { transform: `${t} translateY(-21px) scaleY(.6)`, opacity: 0 }], { duration: 340, fill: 'both' }); });
    setTimeout(() => n.remove(), 420);
  }

  function start() {
    addEventListener('pointerdown', press, true); addEventListener('pointerdown', pop, true);
    for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, release, true);
    addEventListener('pointerover', e => {
      const n = e.pointerType === 'mouse' && e.target.closest ? e.target.closest('[data-tip]') : null;
      if (n === tipFor) return;
      hideTip();
      if (n) { tipFor = n; tipTimer = setTimeout(() => showTip(n), 420); }
    });
    addEventListener('pointerdown', hideTip, true); addEventListener('scroll', hideTip, { passive: true, capture: true });

    // Tap sounds. They start on the way down, like a real switch; keyboard clicks have no pointer and are caught later.
    const tap = n => {
      if (!n || n.disabled || n.dataset.s !== undefined) return;
      Sound.play(n.closest('#nav,.seg,.foot nav') || n.matches('.back,.burger') ? 'tab' : n.matches('.mv,.ib,.swatches label') ? 'tick' : 'tap');
    };
    addEventListener('pointerdown', e => { if (!e.button && e.target.closest) tap(e.target.closest(PRESS + ',.foot a')); });
    addEventListener('click', e => { if (e.detail === 0 && e.target.closest && !e.target.matches('input')) tap(e.target.closest(PRESS)); });
  }

  return { start, run, pill, place, segs, slide, wipe, swap, reel, wash, enter, raise, fly, tilt, confetti, hideTip, clear, SPRING, SOFT, OUT, GLIDE, get on() { return on(); } };
})();
