/* Story puzzles and the opening learner. Both are lessons with one right next move, so they share a page style. */

const Puzzles = (() => {
  let host, el, board, game, shape = null, at = -1, step = 0, slips = 0, tips = 0, busy = false, done = false, run = 0;
  const saved = () => Store.get('story', {});
  const isOpen = (i, s) => i === 0 || !!(s || saved())[i - 1];
  const nextUp = () => { const s = saved(), i = PUZZLES.findIndex((p, n) => !s[n]); return i < 0 ? 0 : i; };

  const ctl = {
    pick: s => !busy && !done && !!game.pos.b[s] && (game.pos.b[s] & 8) === game.pos.turn,
    targets: s => {
      const seen = new Set();
      return game.pos.legal().filter(m => CC.from(m) === s && !seen.has(CC.to(m)) && seen.add(CC.to(m))).map(m => ({ to: CC.to(m), cap: !!(CC.flags(m) & CC.CAP) }));
    },
    // Puzzles always ask, because choosing the piece can be the whole point.
    wantsPromo: (f, t) => game.pos.legal().some(m => CC.from(m) === f && CC.to(m) === t && CC.promo(m)),
    drop(f, t, promo) {
      if (busy || done) return false;
      const m = game.pos.legal().find(x => CC.from(x) === f && CC.to(x) === t && CC.promo(x) === (promo || 0));
      if (m === undefined) return false;
      attempt(m);
      return true;
    }
  };

  function show(animate) {
    const r = game.moves[game.moves.length - 1];
    board.set(game.pos.b, { last: r ? [r.from, r.to] : null, check: r && r.check ? game.pos.kings[game.pos.turn >> 3] : null }, animate);
  }

  async function attempt(m) {
    const p = PUZZLES[at], mine = run;
    const right = CC.uci(m) === p.sol[step];
    const rec = game.play(m);
    const st = game.status();
    const mate = st.reason === 'checkmate';
    board.setArrows([]); board.mark(null);
    busy = true;
    show();
    if (!right && !mate) {
      slips++;
      Sound.play('wrong', board.lag);
      board.mark(rec.to, 'bad');
      say(slips > 1 ? 'Still not it. Try the hint if you are stuck.' : 'Not quite. Have another look.', 'bad');
      await sleep(900);
      if (mine !== run) return;
      game.undo(); busy = false;
      board.mark(null); show(); buttons();
      return;
    }
    board.mark(rec.to, 'good');
    step++;
    if (mate || step >= p.sol.length) { finish(); return; }
    board.hear(rec);
    say('Yes! Keep going.', 'good');
    buttons();
    await sleep(750);
    if (mine !== run) return;
    const reply = game.playUci(p.sol[step++]);
    board.mark(null);
    busy = false;
    show(); buttons();
    board.hear(reply);
  }

  function finish() {
    done = true; busy = false;
    const stars = Math.max(1, 3 - slips - tips), s = saved();
    fresh = { i: at, before: s[at] || 0, opened: !s[at] };
    s[at] = Math.max(s[at] || 0, stars);
    Store.set('story', s);
    board.hear(game.moves[game.moves.length - 1]);
    Sound.play(at === PUZZLES.length - 1 ? 'win' : 'solved', board.lag + 130);
    Motion.confetti($('.bhost', el), at === PUZZLES.length - 1 ? 44 : stars * 9);
    say(PUZZLES[at].done, 'good', stars);
    show(); buttons();
  }

  function say(text, kind, stars) {
    const f = $('.feedback', el);
    f.className = 'feedback ' + (kind || ''); void f.offsetWidth; f.classList.add('pop');
    f.innerHTML = (stars ? `<span class="stars" aria-label="${stars} of 3 stars">${[1, 2, 3].map(i => Art.icon('star', i <= stars ? 'on' : '')).join('')}</span>` : '') + `<p>${text}</p>`;
  }
  function buttons() {
    const last = at === PUZZLES.length - 1;
    $('[data-a=next]', el).hidden = !done;
    $('[data-a=next]', el).textContent = last ? 'Finish the story' : PUZZLES[at + 1].ch !== PUZZLES[at].ch ? 'Next chapter' : 'Next puzzle';
    $('[data-a=hint]', el).disabled = done || busy;
    $('[data-a=again]', el).disabled = busy || (!done && !step && !slips && !tips);
  }

  function hint() {
    const p = PUZZLES[at], u = p.sol[step];
    Sound.play('pop');
    if (tips === 0) { say(p.hint, 'tip'); if (step) board.mark(CC.square(u.slice(0, 2)), 'tip'); }
    else if (tips === 1) { board.mark(CC.square(u.slice(0, 2)), 'tip'); say('Use the glowing piece.', 'tip'); }
    else { board.setArrows([{ from: CC.square(u.slice(0, 2)), to: CC.square(u.slice(2, 4)), col: 'gold' }]); say('Follow the arrow.', 'tip'); }
    tips++;
    buttons();
  }

  function open(i) {
    run++; at = i; step = slips = tips = 0; busy = done = false;
    const p = PUZZLES[i], c = STORY.chapters[p.ch], n = PUZZLES.filter((q, k) => q.ch === p.ch && k <= i).length;
    game = new CC.Game(p.fen);
    if (board) board.destroy();
    host.innerHTML = `<div class="stage lesson"><div class="bcol"><div class="lbar"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button><span>White to move</span></div><div class="bhost"></div></div>
      <aside class="panel"><div class="pic drawn">${Art.scene(p.ch, c.name)}</div><div class="pad"><p class="small">Chapter ${p.ch + 1}, ${c.name}. Puzzle ${n} of 4</p><h1>${p.title}</h1><p class="tale">${p.story}</p><p class="goal">${Art.icon('flag')}${p.goal}</p><div class="feedback" role="status"></div>
      <button type="button" class="btn big" data-a="next" hidden></button><div class="two"><button type="button" class="btn light" data-a="hint">${Art.icon('hint')}Hint</button><button type="button" class="btn light" data-a="again">${Art.icon('retry')}Start over</button></div></div></aside></div>`;
    el = $('.stage', host);
    board = new Board($('.bhost', el), ctl, { label: `Puzzle board: ${p.title}` });
    show(false); buttons(); shape = null;
  }

  /* ---------- the menu: a road with a stop for each chapter, the scene you are standing in, and four puzzles laid out in front of it ---------- */
  const CAST = [4, 2, 3, 5, 6, 5, 1];              // the piece that stands for each chapter
  let ch = null, fresh = null, walked = null;      // the chapter on show, the puzzle just solved, and where Pip was last seen
  const starRow = (k, isNew) => `<span class="stars">${[1, 2, 3].map(i => Art.icon('star', i <= k ? 'on' + (isNew && i > isNew.before ? ' new' : '') : '')).join('')}</span>`;
  // How far along the road puzzle `i` lies, in percent. The stops sit in the middle of equal columns, one for each chapter, and the crown at the very end.
  const COL = 100 / STORY.chapters.length, along = i => i >= PUZZLES.length ? 99 : (c => COL / 2 + c * COL + (i - c * 4) * (c === STORY.chapters.length - 1 ? COL * 0.11 : COL / 4))(Math.floor(i / 4));

  function card(i, s, n, all) {
    const p = PUZZLES[i], open = isOpen(i, s), now = i === n && !all, f = fresh && fresh.i === i ? fresh : null;
    const note = s[i] ? `, solved with ${s[i]} of 3 stars` : open ? '' : ', locked';
    return `<li><button type="button" class="pz${s[i] ? ' solved' : now ? ' now' : ''}" data-p="${i}"${open ? '' : ' disabled'} aria-label="${p.title}, ${p.goal.toLowerCase()}${note}">
      <span class="shot drawn">${Art.tile(boardOf(p.fen), p.ch, p.sol.flatMap(u => [CC.square(u.slice(0, 2)), CC.square(u.slice(2, 4))]), p.goal)}${open ? '' : `<i class="lock">${Art.icon('lock')}</i>`}</span>${now ? '<em>Next</em>' : ''}
      <span class="ptxt"><b>${p.title}</b><small>${p.goal}</small></span>${starRow(s[i] || 0, f)}</button></li>`;
  }
  function chapter() {
    const s = saved(), n = nextUp(), all = PUZZLES.every((p, i) => s[i]), c = STORY.chapters[ch], shut = !isOpen(ch * 4, s);
    return `<div class="vista"><div class="pan drawn">${Art.scene(ch, c.name)}</div><div class="plate"><p>Chapter ${ch + 1}</p><h2>${c.name}</h2><p>${shut ? `Opens when you finish ${STORY.chapters[ch - 1].name.toLowerCase()}` : `${c.skill}, ${c.who}`}</p></div></div>
      <ol class="cards">${[0, 1, 2, 3].map(k => card(ch * 4 + k, s, n, all)).join('')}</ol>`;
  }
  function pickChapter(c) {
    if (c === ch) return;
    const dir = c > ch ? 1 : -1, box = $('.chapter', host);
    Motion.reel(box, dir, () => {
      ch = c; shape = null;
      box.classList.toggle('shut', !isOpen(c * 4));
      box.innerHTML = chapter();
    });
    for (const b of $$('.stop', host)) b.setAttribute('aria-pressed', +b.dataset.c === c);
    Motion.place($('.trail ol', host), true);
    Sound.play('page');
    Motion.run($('.vista', box), [{ transform: `translate3d(${dir * 62}%,0,0)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: Motion.GLIDE });
    Motion.run($('.pan', box), [{ transform: `translateX(${dir * 9}%) scale(1.16)` }, { transform: 'scale(1.05)' }], { duration: 1100, easing: Motion.OUT });
    Motion.run($('.plate', box), [{ transform: `translateX(${dir * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, delay: 260, easing: Motion.SOFT, fill: 'backwards' });
    $$('.cards > li', box).forEach((n, i) => Motion.run(n, [{ transform: `translate3d(${dir * 140}px,0,0) scale(.94)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: 130 + (dir > 0 ? i : 3 - i) * 60, easing: Motion.SOFT, fill: 'backwards' }));
  }

  // `from`: where the board was on the screen, so the puzzle can shrink back into its card.
  function map(from) {
    run++;
    const back = at; at = -1;
    if (board) { board.destroy(); board = null; }
    const s = saved(), n = nextUp(), solved = PUZZLES.filter((p, i) => s[i]).length, all = solved === PUZZLES.length, total = Object.values(s).reduce((a, b) => a + b, 0);
    if (back >= 0) ch = PUZZLES[back].ch; else if (ch === null) ch = PUZZLES[n].ch;
    const key = JSON.stringify([s, ch]), here = all ? PUZZLES.length : n;
    // Nothing to redraw if nothing has changed since the menu was last shown.
    if (shape === key) return;
    shape = key;
    host.innerHTML = `<div class="wrap storymap"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button><header><div><h1>${STORY.title}</h1><p>${all ? 'Pip made it. The Violet Crown is home, and every puzzle is yours to replay.' : STORY.intro}</p></div>
      <div class="qside"><div class="tally"><b>${solved}</b><span>of ${PUZZLES.length} solved</span><b>${total}</b><span>of ${PUZZLES.length * 3} stars</span></div><button type="button" class="btn big" data-p="${n}">${Art.icon('run')}${all ? 'Play again' : solved ? 'Continue' : 'Begin the story'}</button></div></header>
      <nav class="trail" aria-label="Chapters" style="--n:${STORY.chapters.length}"><i class="road"><i style="--p:${(along(here) - COL / 2) / (99 - COL / 2)}"></i></i><span class="crown">${Art.icon('crown')}</span><span class="pip" style="left:${along(here)}%">${Art.piece(all ? 5 : 1)}</span>
        <ol>${STORY.chapters.map((c, i) => { const got = PUZZLES.reduce((a, p, k) => a + (p.ch === i ? s[k] || 0 : 0), 0), open = isOpen(i * 4, s); return `<li><button type="button" class="stop${got ? ' begun' : ''}${open ? '' : ' shut'}" data-c="${i}" aria-pressed="${i === ch}" aria-label="Chapter ${i + 1}, ${c.name}, ${open ? got + ' of 12 stars' : 'locked'}"><i class="medal">${Art.medal(CAST[i], i)}</i><b>${c.name}</b><span>${open ? `${Art.icon('star', 'on')}${got}/12` : Art.icon('lock')}</span></button></li>`; }).join('')}</ol></nav>
      <section class="chapter${isOpen(ch * 4, s) ? '' : ' shut'}">${chapter()}</section></div>`;
    Motion.pill($('.trail ol', host), () => $('.stop[aria-pressed=true]', host));
    arrive(back, from, here);
  }

  // Coming back: the board settles into its card, new stars pop on, the next puzzle wakes up and Pip hops along the road.
  function arrive(back, from, here) {
    const was = walked, f = fresh;
    walked = here; fresh = null;
    if (!Motion.on) return;
    const mine = back >= 0 && $(`.pz[data-p="${back}"]`, host);
    if (mine) { mine.parentNode.style.zIndex = 5; setTimeout(() => { mine.parentNode.style.zIndex = ''; }, 800); Motion.fly($('.shot', mine), from, 560); }
    if (f && f.opened) {
      const next = $('.pz.now', host);
      if (next) Motion.run(next, [{ transform: 'scale(.8)', filter: 'grayscale(1)' }, { transform: 'scale(1.06)', filter: 'none', offset: 0.5 }, { transform: 'none', filter: 'none' }], { duration: 620, delay: 620, easing: 'ease-out', fill: 'backwards' });
      Sound.play('unlock', 640);
      if (PUZZLES.every((p, i) => p.ch !== ch || saved()[i])) setTimeout(() => { if (at < 0) Motion.confetti($('.vista', host), 40); }, 700);
    }
    const pip = $('.pip', host);
    if (was !== null && was !== here && pip.offsetParent) {
      const gap = (along(was) - along(here)) / 100 * pip.offsetParent.clientWidth, hops = 3, steps = [];
      for (let k = 0; k <= hops * 2; k++) steps.push({ transform: `translate(${gap * (1 - k / hops / 2)}px,${k % 2 ? -20 : 0}px) scale(${k % 2 ? '.94,1.1' : k === 0 || k === hops * 2 ? '1,1' : '1.14,.84'})`, easing: k % 2 ? 'ease-in' : 'ease-out' });
      Motion.run(pip, steps, { duration: 1050, delay: 420, fill: 'backwards' });
    }
  }

  return {
    build(h) {
      host = h;
      h.addEventListener('click', e => {
        const p = e.target.closest('[data-p]'), a = e.target.closest('[data-a]'), c = e.target.closest('[data-c].stop');
        if (c) pickChapter(+c.dataset.c);
        else if (p && !p.disabled) launch(+p.dataset.p);
        else if (a && !a.disabled) ({ hint, again: () => open(at), next: () => { if (at < PUZZLES.length - 1) { Motion.swap(host, 1, () => open(at + 1)); Sound.play('page'); } else home(); } })[a.dataset.a]();
      });
      // The scene leans a little towards the pointer.
      h.addEventListener('pointermove', e => {
        const v = e.pointerType === 'mouse' && Motion.on && $('.vista', h);
        if (!v) return;
        const r = v.getBoundingClientRect(), p = $('.pan', v);
        p.style.setProperty('--vx', ((r.left + r.width / 2 - e.clientX) / r.width * 22).toFixed(1) + 'px'); p.style.setProperty('--vy', (Math.max(-1, Math.min(1, (r.top + r.height / 2 - e.clientY) / r.height)) * 7).toFixed(1) + 'px');
      });
      Motion.tilt(h, '.pz:not(:disabled)');
      map();
    },
    show() { if (at < 0) map(); }, hide() {},
    back() { if (at < 0) return false; home(); return true; },
    peek: () => ({ at, step, slips, tips, done, busy, chapter: ch, saved: saved() })
  };

  // The picture on the card becomes the board itself.
  function launch(i) {
    const shot = $(`.pz[data-p="${i}"] .shot`, host), from = shot && shot.getBoundingClientRect();
    Motion.swap(host, 'in', () => open(i));
    Motion.fly(board.root, from, 640);
    Motion.run($('.lbar', el), [{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 120, fill: 'backwards' });
    Sound.play('launch');
  }
  function home() {
    const from = board.root.getBoundingClientRect();
    Motion.swap(host, 'out', () => map(from));
    Sound.play('page');
  }
})();

const Openings = (() => {
  let host, el, board, game, shape = null, op = null, mode = 'learn', slips = 0, tipped = 0, busy = false, run = 0, shelf = 'all', direct = false;   // `direct`: this variation was opened from the list, so Back leads there
  const saved = () => Store.get('openings', {}), how = o => o.practised ? 'Practiced' : o.learned ? 'Learned' : 'Watched';
  const mine = () => (game.moves.length % 2 === 0) === (op.side === 'w');
  const over = () => game.moves.length >= op.line.length;
  // A variation shares the list of variations with the opening it belongs to, and the video too, unless it has one of its own (special.js).
  const home = () => op.parent ? opening(op.parent) : op;
  const want = () => game.pos.fromSan(op.line[game.moves.length][0]);
  const TABS = ['watch', 'learn', 'practice', 'variations'];
  const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen'];
  const tabs = () => `<div class="seg tabs tabs4">${[['watch', 'Watch'], ['learn', 'Learn'], ['practice', 'Practice'], ['variations', 'Variations']].map(([v, n]) => `<label><input type="radio" name="opmode" value="${v}"${mode === v ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>`;

  const ctl = {
    pick: s => !busy && !over() && mine() && !!game.pos.b[s] && (game.pos.b[s] & 8) === game.pos.turn,
    targets: s => game.pos.legal().filter(m => CC.from(m) === s).map(m => ({ to: CC.to(m), cap: !!(CC.flags(m) & CC.CAP) })),
    drop(f, t) {
      if (busy || over() || !mine()) return false;
      const legal = game.pos.legal().filter(m => CC.from(m) === f);
      // King onto rook also castles here.
      if ((game.pos.b[f] & 7) === 6 && game.pos.b[t] === (4 | game.pos.turn)) t = t > f ? f + 2 : f - 2;
      const m = legal.find(x => CC.to(x) === t);
      if (m === undefined) return false;
      if (m === want()) { play(m); return true; }
      wrong(m);
      return true;
    }
  };

  async function wrong(m) {
    const id = run;
    slips++; busy = true;
    const rec = game.play(m);
    board.rate(null); draw(); board.mark(rec.to, 'bad');
    Sound.play('wrong', board.lag);
    note(`${rec.san} can be played, but it is not this opening’s move. ${mode === 'learn' ? 'Follow the arrow.' : 'Try again.'}`, 'bad');
    await sleep(1000);
    if (id !== run) return;
    game.undo(); busy = false;
    board.mark(null); draw(); guide();
  }

  function play(m) {
    const rec = game.play(m);
    tipped = 0;
    board.mark(null);
    const kind = op.line[game.moves.length - 1][2];   // a few famous moves carry a rating
    draw();
    board.rate(kind ? rec.to : null, kind, true);
    board.hear(rec);
    advance();
  }

  async function advance() {
    const id = run;
    script();
    if (over()) { finish(); return; }
    if (mine()) { busy = false; guide(); return; }
    busy = true; board.setArrows([]); buttons();
    note('Watch the reply.');
    await sleep(mode === 'learn' ? 1100 : 650);
    if (id !== run) return;
    busy = false;
    play(want());
  }

  function guide() {
    buttons();
    if (over() || !mine()) return;
    const m = want();
    if (mode === 'learn') {
      board.setArrows([{ from: CC.from(m), to: CC.to(m), col: 'violet' }]);
      note(`<b>Your move: ${op.line[game.moves.length][0]}</b> ${op.line[game.moves.length][1]}`, 'tip');
    } else note('What comes next?');
  }

  function finish() {
    const s = saved(), o = s[op.id] || {};
    if (mode === 'learn') o.learned = true; else { o.practised = true; o.best = Math.min(o.best === undefined ? 99 : o.best, slips); }
    s[op.id] = o; Store.set('openings', s);
    Sound.play('right', board.lag + 120);
    if (mode === 'practice' && !slips) Motion.confetti($('.bhost', el), 24);
    board.setArrows([]);
    note(mode === 'learn' ? `That is the ${op.name}. Now try it without the arrows.` : slips ? `Finished with ${slips} slip${slips > 1 ? 's' : ''}. One more round and you will have it.` : 'Perfect from memory!', 'good');
    buttons();
  }

  const note = (html, k) => { const n = $('.feedback', el); n.className = 'feedback ' + (k || ''); void n.offsetWidth; n.classList.add('pop'); n.innerHTML = `<p>${html}</p>`; };
  function draw(animate) {
    const r = game.moves[game.moves.length - 1];
    board.set(game.pos.b, { last: r ? [r.from, r.to] : null, check: r && r.check ? game.pos.kings[game.pos.turn >> 3] : null }, animate);
  }
  function script() {
    const s = $('.script', el);
    s.innerHTML = game.moves.map((m, i) => `<li class="${(i % 2 === 0) === (op.side === 'w') ? 'mine' : ''}${i === game.moves.length - 1 ? ' new' : ''}"><b>${i % 2 ? '' : i / 2 + 1 + '. '}${i % 2 ? Math.floor(i / 2) + 1 + '… ' : ''}${m.san}${op.line[i][2] ? Rate.badge(op.line[i][2]) : ''}</b><span>${op.line[i][1]}</span></li>`).join('') || `<li class="empty"><span>${op.idea}</span></li>`;
    s.scrollTop = s.scrollHeight;
    $('.bar i', el).style.setProperty('--p', game.moves.length / op.line.length);
  }
  function buttons() {
    const end = over();
    $('.going', el).hidden = end; $('.ended', el).hidden = !end;
    $('[data-a=step]', el).disabled = busy; $('[data-a=step]', el).innerHTML = mode === 'learn' ? Art.icon('next') + 'Play it for me' : Art.icon('hint') + 'Hint';
    $('[data-a=undo]', el).disabled = busy || game.moves.length < (op.side === 'w' ? 2 : 3);
    $('[data-a=switch]', el).textContent = mode === 'learn' ? 'Practice from memory' : 'Practice again';
  }

  function step() {
    if (busy || over() || !mine()) return;
    const m = want();
    if (mode === 'learn') { play(m); return; }
    slips += tipped ? 0 : 1;
    Sound.play('pop');
    if (!tipped) { board.mark(CC.from(m), 'tip'); note('Use the glowing piece.', 'tip'); }
    else board.setArrows([{ from: CC.from(m), to: CC.to(m), col: 'gold' }]);
    tipped++;
  }
  function undo() {
    if (busy) return;
    do game.undo(); while (game.moves.length && !mine());
    board.mark(null); board.setArrows([]); board.rate(null); tipped = 0;
    draw(); script(); guide();
  }

  function start(id, m) {
    // A lesson that is still locked leads to the variations of its opening, where the lock says how to open it.
    if (Rewards.lock(id)) { id = opening(id).parent; m = 'variations'; }
    run++; op = opening(id); mode = m || 'learn';
    if (op.parent && (mode === 'variations' || mode === 'watch' && !LESSONS[op.id])) op = opening(op.parent); slips = tipped = 0; busy = false;
    game = new CC.Game();
    Video.close();
    if (board) { board.destroy(); board = null; }
    if (mode === 'watch') { watch(); return; }
    if (mode === 'variations') { variations(); return; }
    host.innerHTML = `<div class="stage lesson"><div class="bcol"><div class="lbar"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button><span>You play ${op.side === 'w' ? 'White' : 'Black'}</span></div><div class="bhost"></div></div>
      <aside class="panel"><div class="pad"><div>${op.parent ? `<button type="button" class="crumb" data-v="${op.parent}">${home().name}${Art.icon('next')}</button>` : ''}<h1>${op.name}</h1></div>${tabs()}
      <div class="bar"><i></i></div><ol class="script" tabindex="0" aria-label="Moves so far"></ol><div class="feedback" role="status"></div>
      <div class="going"><button type="button" class="btn big" data-a="step"></button><div class="two"><button type="button" class="btn light" data-a="undo">${Art.icon('undo')}Undo</button><button type="button" class="btn light" data-a="restart">${Art.icon('retry')}Restart</button></div></div>
      <div class="ended" hidden><button type="button" class="btn big" data-a="switch"></button><div class="two"><button type="button" class="btn light" data-a="versus">${Art.icon('run')}Play from here</button><button type="button" class="btn light" data-a="study">${Art.icon('lens')}Analyze</button><button type="button" class="btn light" data-a="vars">${Art.icon('branch')}Variations</button><button type="button" class="btn light" data-a="following">${op.parent ? 'Next one' : 'Next opening'}</button></div></div></div></aside></div>`;
    el = $('.stage', host);
    board = new Board($('.bhost', el), ctl, { flipped: op.side === 'b', label: `${op.parent ? home().name + ', ' : ''}${op.name} lesson board` });
    shape = null; Motion.segs(el);
    draw(false); script(); advance();
  }

  /* The main line from top to bottom, and every variation exactly where it leaves it. The board beside it shows what the pointer is on: a move of the main line,
     or a variation, which plays itself. */
  function variations() {
    const all = branches(op.id), s = saved(), num = i => i % 2 ? `${(i + 1) / 2}…` : `${i / 2 + 1}.`;
    const chip = (san, i, from) => `${i % 2 === 0 || i === from ? `<i>${num(i)}</i>` : ''}<button type="button" data-ply="${i + 1}">${san}</button>`;
    let rows = '', at = 0;
    const run2 = to => { if (to > at) rows += `<li class="trunk"><p>${op.line.slice(at, to).map(([san], k) => chip(san, at + k, at)).join(' ')}</p></li>`; at = Math.max(at, to); };
    for (const v of all) {
      run2(v.at);
      const shut = Rewards.lock(v.id);
      if (shut) { rows += `<li class="branch shut"><div class="lockrow"><b>${v.name}</b>${v.gambit ? '<em>Gambit</em>' : ''}<span class="why">${Art.icon('lock')}Beat ${BOTS[shut.bot].name} to unlock</span><small>${v.idea}</small></div></li>`; continue; }
      rows += `<li class="branch"><button type="button" data-o="${v.id}"><b>${v.name}</b>${v.gambit ? '<em>Gambit</em>' : ''}${v.fan ? `<span class="fan">${v.fan} plays this</span>` : ''}${s[v.id] ? `<span class="ok">${Art.icon('check')}${how(s[v.id])}</span>` : ''}<span class="first">${v.own.slice(0, 3).map(([san], k) => ((v.at + k) % 2 === 0 || !k ? num(v.at + k) + ' ' : '') + san).join(' ')}${v.own.length > 3 ? ' …' : ''}</span><small>${v.idea}</small></button>${LESSONS[v.id] ? `<button type="button" class="film" data-w="${v.id}" aria-label="Watch the ${v.name} video">${Art.icon('run')}Watch the video<i>${Video.time(Video.length(v.id))}</i></button>` : ''}</li>`;
    }
    run2(op.line.length);
    host.innerHTML = `<div class="stage lesson vary"><div class="bcol"><div class="lbar"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button><span class="showing"></span></div><div class="bhost"></div></div>
      <aside class="panel"><div class="pad"><h1>${op.name}</h1>${tabs()}<p class="small">${all.length} ways to leave the main line. ${matchMedia('(hover: hover)').matches ? 'Point at one to see it, press it to learn it.' : 'Tap one to learn it.'}</p><ol class="tree" tabindex="0" aria-label="Main line and variations">${rows}</ol></div></aside></div>`;
    el = $('.stage', host); shape = null; Motion.segs(el);
    board = new Board($('.bhost', el), null, { flipped: op.side === 'b', label: `${op.name}, main line and variations` });
    const put = (n, line, animate) => { game = new CC.Game(); for (const [san] of line.slice(0, n)) game.playSan(san); draw(animate); };
    let turn = 0;
    const rest = (n, animate) => { turn++; put(n, op.line, animate); $('.showing', el).textContent = 'Main line'; $$('[data-ply]', el).forEach(b => b.classList.toggle('on', +b.dataset.ply === n)); };
    async function play2(v) {
      const mine2 = ++turn, id = run;
      $('.showing', el).textContent = v.name; $$('[data-ply]', el).forEach(b => b.classList.toggle('on', +b.dataset.ply <= v.at));
      if (!Motion.on) { put(v.line.length, v.line); return; }
      put(v.at, v.line);
      for (let n = v.at + 1; n <= v.line.length; n++) { await sleep(n === v.at + 1 ? 420 : 640); if (mine2 !== turn || id !== run) return; put(n, v.line); }
    }
    let on = null;
    const over2 = e => {
      const b = e.target.closest('[data-o], [data-ply]');
      if (!b || b === on) return;
      on = b; if (b.dataset.o) play2(opening(b.dataset.o)); else rest(+b.dataset.ply);
    };
    el.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') over2(e); });
    el.addEventListener('focusin', over2);
    el.addEventListener('click', e => { const b = e.target.closest('[data-ply]'); if (b) { on = b; rest(+b.dataset.ply); Sound.play('tick'); } });
    rest(all.length ? all[0].at : op.line.length, false);
  }

  // The video page: the player, what it is about, and its chapters.
  function watch() {
    host.innerHTML = `<div class="watch"><div class="lbar"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button><span>You play ${op.side === 'w' ? 'White' : 'Black'}</span></div><div class="vhost"></div>
      <div class="about"><div>${op.parent ? `<button type="button" class="crumb" data-v="${op.parent}">${home().name}${Art.icon('next')}</button>` : ''}<h1>${LESSONS[op.id].name || op.name}</h1><p>${op.idea}</p>${tabs()}</div><div class="chs"><h2>Chapters</h2>${Video.marks(op.id).map(m => `<button type="button" data-at="${m.t}"><span>${Video.time(m.t)}</span>${m.name}</button>`).join('')}</div></div></div>`;
    el = $('.watch', host); shape = null; Motion.segs(el);
    const turn = f => { Motion.swap(host, 1, f); Sound.play('page'); };
    Video.open($('.vhost', el), op.id, {
      play: true, list: $('.chs', el),
      done: id => { const s = saved(), o = s[id] || {}; if (!o.watched) { o.watched = true; s[id] = o; Store.set('openings', s); } },
      learn: id => turn(() => start(id, 'learn')), next: () => { const all = op.parent ? Object.keys(SPECIALS).filter(k => !Rewards.lock(k)) : OPENINGS.map(o => o.id); turn(() => start(all[(all.indexOf(op.id) + 1) % all.length], 'watch')); }
    });
  }

  function list() {
    run++; op = null;
    Video.close();
    if (board) { board.destroy(); board = null; }
    const s = saved(), key = JSON.stringify([s, Store.get('rewards', {})]);
    if (shape === key) return;
    shape = key;
    const stamp = id => s[id] ? `<span class="ok">${Art.icon('check')}${how(s[id])}</span>` : '';
    const film = (id, name) => `<button type="button" class="play-it" data-w="${id}" aria-label="Watch the ${name} video, ${Video.spoken(Video.length(id))}">${Video.thumb(id)}</button>`;
    const card = o => { const all = branches(o.id), got = all.filter(v => s[v.id]).length; return `<li>${film(o.id, o.name)}<button type="button" class="walk" data-o="${o.id}"><div class="mini"></div><div><h3>${o.name}</h3><p>${o.idea}</p><p class="tags"><span>${o.side === 'w' ? 'White' : 'Black'}</span>${o.gambit ? '<span class="gam">Gambit</span>' : ''}<span>${o.level}</span>${o.fan ? `<span class="fan">${o.fan} plays this</span>` : ''}${stamp(o.id)}</p></div></button><button type="button" class="tovars" data-v="${o.id}"><b class="tv-n">${all.length}</b><span class="tv-t">Variations</span><small>${got ? `${got} seen` : all.some(v => v.gambit) ? 'with gambits' : ''}</small>${Art.icon('next')}</button></li>`; };
    // A locked film shows what it is about, but it cannot be opened yet.
    const shut = (v, r) => `<li class="shut"><div class="play-it" aria-hidden="true">${Video.thumb(v.id)}<i class="lockup">${Art.icon('lock')}</i></div><div class="walk"><div class="mini"></div><div><h3>${SPECIALS[v.id].name.replace(/^The /, '')}</h3><p>${v.idea}</p><p class="tags"><span>${v.side === 'w' ? 'White' : 'Black'}</span>${v.gambit ? '<span class="gam">Gambit</span>' : ''}<span class="lockt">${Art.icon('lock')}Beat ${BOTS[r.bot].name} to unlock</span></p></div></div><button type="button" class="tovars" data-v="${v.parent}"><b class="tv-n">${branches(v.parent).length}</b><span class="tv-t">${opening(v.parent).name}</span><small>all variations</small>${Art.icon('next')}</button></li>`;
    const extra = v => Rewards.lock(v.id) ? shut(v, Rewards.lock(v.id)) : `<li>${film(v.id, SPECIALS[v.id].name)}<button type="button" class="walk" data-o="${v.id}"><div class="mini"></div><div><h3>${SPECIALS[v.id].name.replace(/^The /, '')}</h3><p>${v.idea}</p><p class="tags"><span>${v.side === 'w' ? 'White' : 'Black'}</span>${v.gambit ? '<span class="gam">Gambit</span>' : ''}${stamp(v.id)}</p></div></button><button type="button" class="tovars" data-v="${v.parent}"><b class="tv-n">${branches(v.parent).length}</b><span class="tv-t">${opening(v.parent).name}</span><small>all variations</small>${Art.icon('next')}</button></li>`;
    const famous = Object.keys(SPECIALS).map(opening), closed = famous.filter(v => Rewards.lock(v.id)), SHELVES = [['w', 'With the white pieces', OPENINGS.filter(o => o.side === 'w')], ['b', 'With the black pieces', OPENINGS.filter(o => o.side === 'b')], ['s', 'Special: famous variations', famous]], order = SHELVES.flatMap(x => x[2]);
    host.innerHTML = `<div class="wrap oplist" data-shelf="${shelf}"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button><header><h1>Learn an opening</h1><p>Watch the video, play the moves yourself with explanations, then try it all from memory. When you know the main line, look at its gambits and variations.</p>
      <div class="seg shelves" role="group" aria-label="Show">${[['all', 'All'], ['w', 'White'], ['b', 'Black'], ['s', 'Special']].map(([v, n]) => `<label><input type="radio" name="shelf" value="${v}"${shelf === v ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></header>
      ${SHELVES.map(([id, name, all]) => `<section data-of="${id}"><h2>${name}</h2>${id === 's' ? `<p class="lead">${COUNT[famous.length - closed.length]} more videos${closed.length ? `, and ${closed.length > 1 ? COUNT[closed.length].toLowerCase() : 'one'} you unlock by beating ${[...new Set(closed.map(v => BOTS[Rewards.lock(v.id).bot].name))].join(' and ')}` : ''}. Each one belongs to an opening above, and you find it in the Variations there as well.</p>` : ''}<ul>${all.map(id === 's' ? extra : card).join('')}</ul></section>`).join('')}</div>`;
    Motion.segs(host);
    $$('.mini', host).forEach((m, i) => {
      for (const b of Board.all) if (!b.root.isConnected) Board.all.delete(b);
      const o = order[i], g = new CC.Game(), n = o.parent ? SPECIALS[o.id].show : 8;
      for (const [san] of o.line.slice(0, n)) g.playSan(san);
      const r = g.moves[g.moves.length - 1];
      new Board(m, null, { flipped: o.side === 'b', label: `${o.name} position` }).set(g.pos.b, { last: [r.from, r.to] }, false);
    });
  }

  return {
    build(h) {
      host = h;
      h.addEventListener('click', e => {
        const o = e.target.closest('[data-o]'), a = e.target.closest('[data-a]'), w = e.target.closest('[data-w]'), at = e.target.closest('[data-at]'), v = e.target.closest('[data-v]');
        const turn = (f, dir) => { Motion.swap(host, dir, f); Sound.play('page'); };
        if (w || o || v) direct = !op;
        if (w) turn(() => start(w.dataset.w, 'watch'), 1);
        else if (v) turn(() => start(v.dataset.v, 'variations'), op ? -1 : 1);
        else if (at) { Video.seek(+at.dataset.at + 1); Video.play(); Sound.play('tick'); }
        else if (o) turn(() => start(o.dataset.o), 1);
        else if (a && !a.disabled) ({
          step, undo, restart: () => start(op.id, mode), switch: () => turn(() => start(op.id, 'practice'), 1),
          following: () => { const all = (op.parent ? branches(op.parent) : OPENINGS).filter(o => !Rewards.lock(o.id)); turn(() => start(all[(all.indexOf(op) + 1) % all.length].id), 1); },
          vars: () => turn(() => start(op.id, 'variations'), 1),
          study: () => { Analysis.load({ moves: game.moves.map(m => m.uci), flip: op.side === 'b' }); App.go('analysis'); },
          versus: () => { const o = { colour: op.side, clock: 'none', line: game.moves.map(m => m.uci) }; App.go('play'); Play.begin(o); }
        })[a.dataset.a]();
      });
      h.addEventListener('change', e => { if (e.target.name === 'shelf') { shelf = e.target.value; $('.oplist', h).dataset.shelf = shelf; Sound.play('tab'); return; } if (e.target.name !== 'opmode') return; const v = e.target.value; Motion.swap(host, TABS.indexOf(v) > TABS.indexOf(mode) ? 1 : -1, () => start(op.id, v)); });
      list();
    },
    show() { if (!op) list(); }, hide() { Video.pause(); },
    // Out of a variation, back to the opening it belongs to. Out of an opening, back to the list.
    back() { if (!op) return false; const up = direct ? null : op.parent; Motion.swap(host, -1, up ? () => start(up, 'variations') : list); Sound.play('page'); return true; },
    start, peek: () => ({ op: op && op.id, mode, ply: game ? game.moves.length : 0, slips, busy })
  };
})();
