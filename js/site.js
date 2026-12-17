/* Settings page, landing page demos, and moving between pages. */

const Settings = (() => {
  let host, board, demo = 0, timer = 0;
  // A middlegame with something to show for every option: last move, dots, a check, a queued premove.
  const SHOW = [
    { fen: 'r1bqk2r/pppp1ppp/2n2n2/4p3/1bB1P3/2N2N2/PPPP1PPP/R1BQ1RK1 b kq - 7 5', last: ['e1', 'g1'] },
    { fen: 'r1bq1rk1/pppp1ppp/2n2n2/4p3/1bB1P3/2N2N2/PPPP1PPP/R1BQ1RK1 w - - 8 6', last: ['e8', 'g8'], s: 'castle' },
    { fen: 'r1bq1rk1/pppp1ppp/2n2n2/3Np3/1bB1P3/5N2/PPPP1PPP/R1BQ1RK1 b - - 9 6', last: ['c3', 'd5'], s: 'move' },
    { fen: 'r1bq1rk1/pppp1ppp/2n5/3np3/1bB1P3/5N2/PPPP1PPP/R1BQ1RK1 w - - 0 7', last: ['f6', 'd5'], s: 'capture' },
    { fen: 'r1bq1rk1/pppp1ppp/2n5/3Bp3/1b2P3/5N2/PPPP1PPP/R1BQ1RK1 b - - 0 7', last: ['c4', 'd5'], s: 'capture' }
  ];
  const ctl = { pick: s => (board.pieces[s] & 8) === (demo % 2 ? 0 : 8) && board.pieces[s] > 0, targets: s => new CC.Chess(SHOW[demo].fen).legal().filter(m => CC.from(m) === s).map(m => ({ to: CC.to(m), cap: !!(CC.flags(m) & 1) })), drop: () => false };

  const sw = (k, t, d) => `<label class="row"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" role="switch" id="p-${k}" data-k="${k}"${Prefs[k] ? ' checked' : ''}></label>`;
  const pick = (k, list, cls, inner) => `<div class="swatches ${cls || ''}" role="radiogroup" aria-label="${{ ui: 'Color', board: 'Board', pieces: 'Pieces' }[k]}">${list.map(([v, n]) => `<label ${inner(v)[0]}><input type="radio" name="p-${k}" data-k="${k}" value="${v}"${Prefs[k] === v ? ' checked' : ''}><span>${inner(v)[1]}${n}</span></label>`).join('')}</div>`;
  // A toy version of the site, so a colour can be judged on what it does and not as a dot.
  const TOY = '<i class="toy"><i></i><i><i></i><i></i><i></i></i></i>';
  const seg = (k, t, d, list) => `<div class="row"><span><b>${t}</b><small>${d}</small></span><div class="seg" role="radiogroup" aria-label="${t}">${list.map(([v, n]) => `<label><input type="radio" name="p-${k}" data-k="${k}" value="${v}"${String(Prefs[k]) === String(v) ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></div>`;

  function draw() {
    host.innerHTML = `<div class="stage prefs"><div class="bcol"><div class="lbar"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button></div><div class="bhost"></div><div class="two under"><button type="button" class="btn light" data-a="next">${Art.icon('run')}Play a move</button><button type="button" class="btn light" data-a="reset">${Art.icon('retry')}Reset all settings</button></div></div>
      <div class="sets"><h1>Settings</h1>
      <section><h2>Colors</h2>${seg('mode', 'Light or dark', 'Auto follows your device', [['light', Art.icon('sun') + 'Light'], ['dark', Art.icon('moon') + 'Dark'], ['auto', Art.icon('auto') + 'Auto']])}${pick('ui', COLOURS, 'sets3', k => [`data-ui="${k}"`, TOY])}</section>
      <section><h2>Board</h2>${pick('board', BOARDS, '', k => [`data-board="${k}"`, '<i class="tile"></i>'])}</section>
      <section><h2>Pieces</h2>${pick('pieces', SETS, 'sets4', k => [`data-pieces="${k}"`, `<i class="duo">${Art.piece(2, k === 'letters')}${Art.piece(13, k === 'letters')}</i>`])}</section>
      <section><h2>Sound</h2>${sw('sound', 'All sound', 'The same switch as the one in the menu')}
        <label class="row"><span><b>Volume</b><small id="vol-now">${Prefs.volume}%</small></span><input type="range" min="0" max="100" step="5" value="${Prefs.volume}" id="p-volume" data-k="volume" style="--v:${Prefs.volume}"></label>
        ${sw('boardSound', 'Board sounds', 'Moves, captures, castling, premoves, checks and endings')}${sw('uiSound', 'Button sounds', 'Little clicks for buttons, tabs, switches and sliders')}
        <div class="tests">${[['move', 'Move'], ['capture', 'Capture'], ['castle', 'Castle'], ['premove', 'Premove'], ['check', 'Check'], ['promote', 'Promote'], ['solved', 'Solved'], ['win', 'Checkmate']].map(([k, n]) => `<button type="button" class="btn light sm" data-s="${k}">${n}</button>`).join('')}</div></section>
      <section><h2>Gameplay</h2>${sw('premoves', 'Premoves', 'Line up moves while the other side thinks. Right-click cancels them')}
        ${sw('autoQueen', 'Always promote to a queen', 'Skips the piece picker, except in puzzles')}${sw('hints', 'Show legal moves', 'Dots on the squares a piece can reach')}${sw('last', 'Highlight the last move', 'Colors the squares it came from and went to')}${sw('arrowTips', 'Suggestion arrows', 'Arrows for hints, better moves and the choice of Stockfish')}${sw('arrowThreats', 'Threat arrows', 'Red arrows for what the other side is about to do, in games and analysis')}${sw('coords', 'Board coordinates', 'Letters and numbers along the edge')}${sw('confirmResign', 'Ask before resigning', 'A second click to be sure')}${sw('cursor', 'MoreChess pointer', 'A violet pointer instead of the one of your computer')}
        ${seg('marks', 'Classify on Board', 'When a mark like “great” or “blunder” stands on the board', [['off', 'Never'], ['review', 'In reviews'], ['live', 'Live too']])}
        ${seg('input', 'Moving pieces', 'Choose what feels natural', [['both', 'Drag or click'], ['drag', 'Drag'], ['click', 'Click']])}</section>
      <section><h2>Animation</h2>${sw('motion', 'Lively interface', 'Springy buttons, gliding tabs and bots that move')}${seg('anim', 'Pieces', 'How fast they glide across the board', [[0, 'Off'], [100, 'Fast'], [180, 'Normal'], [380, 'Slow']])}</section>
      <section><h2>Opponents</h2>${sw('chat', 'Chat bubbles', 'They all have opinions about your moves')}</section>
      <section><h2>Engine</h2><p class="small credit">Every mark and the Analysis page rely on Stockfish, which loads the first time it is needed. It is free software under the GPL 3 license. <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">See its source code</a></p></section></div></div>`;
    if (board) board.destroy();
    board = new Board($('.bhost', host), ctl, { label: 'Preview board' });
    Motion.segs(host);
    place(false);
  }
  // The preview plays one move after another, so colours, pieces and sounds can be judged while something happens.
  function step() { demo = (demo + 1) % SHOW.length; place(demo > 0); if (SHOW[demo].s) Sound.play(SHOW[demo].s, board.lag); }
  // Other pages can change settings too, so match every control to what is saved.
  function sync() {
    for (const n of $$('[data-k]', host)) {
      if (n.type === 'radio') n.checked = String(Prefs[n.dataset.k]) === n.value;
      else if (n.type === 'checkbox') n.checked = Prefs[n.dataset.k];
      else { n.value = Prefs.volume; n.style.setProperty('--v', Prefs.volume); $('#vol-now').textContent = Prefs.volume + '%'; }
    }
    for (const s of $$('.seg, .swatches', host)) Motion.place(s, true);
  }
  function place(anim) {
    const d = SHOW[demo];
    board.set(boardOf(d.fen), { last: d.last.map(CC.square) }, anim);
    board.select(CC.square(['f6', 'c3', 'f6', 'c4', 'd7'][demo]));
  }
  return {
    build(h) {
      host = h;
      h.addEventListener('input', e => {
        const k = e.target.dataset.k;
        if (!k) return;
        let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        if (k === 'anim' || k === 'volume') v = +v;
        const flip = e.target.type === 'checkbox';
        if (flip && !v) Sound.play('off');
        setPref(k, v);
        if (k === 'volume') { $('#vol-now').textContent = v + '%'; e.target.style.setProperty('--v', v); Sound.play('notch'); clearTimeout(timer); timer = setTimeout(() => Sound.play('move'), 260); }
        if (flip && v) Sound.play('on');
      });
      // With a mouse a colour is chosen on the way down, like a key on a piano. The click that follows finds it already chosen.
      h.addEventListener('pointerdown', e => {
        if (e.button || e.pointerType !== 'mouse') return;
        const l = e.target.closest('.swatches label, .seg label'), n = l && l.querySelector('input');
        if (n && !n.checked) { n.checked = true; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }
      });
      h.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.s) Sound.play(b.dataset.s, 0, true);
        else if (b.dataset.a === 'next') step();
        else if (b.dataset.a === 'reset') { const look = skin(); Object.assign(Prefs, PREF_DEFAULTS, CALM_DEFAULTS); Store.set('prefs', Prefs); wear(look, () => { applyPrefs(); sync(); dispatchEvent(new CustomEvent('prefs', { detail: 'all' })); }); }
      });
      draw();
    },
    show() { sync(); }, hide() {}, sync
  };
})();

const Home = (() => {
  let hero, clip, mini = [], shown = false, inView = false, playing = Prefs.motion, run = 0, at = 0, loud = false, rolling = false;

  // Short live scenes for the gameplay section.
  const CLIPS = [
    { name: 'A calm opening', text: 'Both sides bring out their pieces, castle and get ready. Nothing fancy, just good moves.', skip: 0,
      line: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3 h6 Nbd2 Re8 Nf1 Be6'.split(' ') },
    { name: 'Trading in the middle', text: 'The armies meet in the center and pieces come off one by one. Every capture is clean and quick.', skip: 15,
      line: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5 Bxe7 Qxe7 O-O Nxc3 Rxc3 e5 dxe5 Nxe5 Nxe5 Qxe5 f4 Qe4 Qe2 Bf5 Bd3 Qd5 e4 Qd4+ Qf2 Qxf2+ Kxf2 Bd7'.split(' ') },
    { name: 'Finishing the game', text: 'Two rooks walk the lonely king to the edge of the board, one row at a time, until it is checkmate.', fen: '8/8/8/4k3/8/8/R7/1R4K1 w - - 0 1', skip: 0,
      line: 'Ra4 Kd5 Rb5+ Kc6 Rh5 Kb6 Rg4 Kc6 Rg6+ Kd7 Rh7+ Ke8 Rg8#'.split(' ') }
  ];

  const ready = () => shown && inView && playing && !document.hidden;
  async function pause(ms, id) {
    // Waits only while the demo is on screen and not paused.
    let left = ms;
    while (left > 0) { await sleep(80); if (id !== run) return false; if (ready()) left -= 80; }
    return id === run;
  }
  const hear = s => { if (loud) Sound.play(s, clip.lag); };
  const knock = r => { if (loud) clip.hear(r); };

  async function roll(i, still) {
    const id = ++run, c = CLIPS[i];
    at = i;
    $$('.clips button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const g = new CC.Game(c.fen);
    if (c.fen === undefined) for (const s of c.line.slice(0, c.skip)) g.playSan(s);
    const draw = anim => {
      const r = g.moves[g.moves.length - 1];
      clip.set(g.pos.b, { last: r ? [r.from, r.to] : null, check: r && r.check ? g.pos.kings[g.pos.turn >> 3] : null }, anim);
    };
    const go = r => { draw(); g.status().over ? hear('win') : knock(r); };
    draw(false);
    rolling = !still;
    if (still) return;
    if (!await pause(1100, id)) return;
    for (const s of c.line.slice(c.skip)) {
      go(g.playSan(s));
      if (!await pause(820, id)) return;
    }
    if (!await pause(2400, id)) return;
    roll((i + 1) % CLIPS.length);
  }

  function controls() {
    const p = $('#clip-play'), s = $('#clip-sound');
    p.innerHTML = Art.icon(playing ? 'pause' : 'run') + (playing ? 'Pause' : 'Play');
    s.innerHTML = Art.icon(loud ? 'sound' : 'mute') + (loud ? 'Sound on' : 'Sound off');
    s.setAttribute('aria-pressed', loud);
  }

  function build() {
    // The showcase board is the real thing: the first move made here starts a game.
    const start = new CC.Chess();
    hero = new Board($('#hero-board'), {
      pick: s => !!start.b[s] && !(start.b[s] & 8),
      targets: s => start.legal().filter(m => CC.from(m) === s).map(m => ({ to: CC.to(m), cap: false })),
      drop(f, t) {
        const m = start.legal().find(x => CC.from(x) === f && CC.to(x) === t);
        if (m === undefined) return false;
        const b = start.b.slice(); b[t] = b[f]; b[f] = 0;
        hero.set(b, { last: [f, t] });
        Sound.play('move', hero.lag);
        setTimeout(() => { Play.firstMove(CC.uci(m)); App.go('play'); }, 260);
        return true;
      }
    }, { label: 'Playable chess board. Make a move to start a game.' });
    drawBots();

    clip = new Board($('#clip-board'), null, { label: 'Chess demonstration' });
    $('.clips').innerHTML = CLIPS.map((c, i) => `<li><button type="button" data-i="${i}" aria-pressed="false"><b>${c.name}</b><span>${c.text}</span></button></li>`).join('');
    $('.clips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { playing = true; controls(); roll(+b.dataset.i); } });
    $('#clip-play').addEventListener('click', () => { playing = !playing; controls(); if (playing && !rolling) roll(at); });
    $('#clip-sound').addEventListener('click', () => { loud = !loud; controls(); if (loud) Sound.play('move'); });
    controls();
    const seen = new IntersectionObserver(es => { inView = es[0].isIntersecting; }, { threshold: 0.25 });
    seen.observe($('#clip-board'));
    roll(0, !playing);
    addEventListener('prefs', e => { if (e.detail === 'motion' && Prefs.motion && !rolling) { playing = true; controls(); roll(at); } });

    // Feature pictures use the same board component as the game.
    const op = new Board($('#f-open'), null, { label: 'Scotch Game after three moves' });
    op.set(boardOf('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'), { last: [CC.square('b8'), CC.square('c6')] }, false);
    op.setArrows([{ from: CC.square('d2'), to: CC.square('d4'), col: 'violet' }]);
    const rated = new Board($('#f-rate'), null, { label: 'A brilliant bishop move, marked with a cyan and mint badge' });
    rated.set(boardOf('r3r1k1/pp3pbp/1qp1b1p1/2B5/2BP4/Q1n2N2/P4PPP/3R1K1R w - - 5 18'), { last: [CC.square('g4'), CC.square('e6')] }, false);
    rated.rate(CC.square('e6'), 'brilliant');

    const tried = new Board($('#f-study'), null, { label: 'The Danish Gambit on the analysis board' });
    tried.set(boardOf('rnbqkbnr/pppp1ppp/8/8/2B1P3/8/PB3PPP/RN1QK1NR b KQkq - 0 5'), { last: [CC.square('c1'), CC.square('b2')] }, false);
    tried.setArrows([{ from: CC.square('b2'), to: CC.square('g7'), col: 'violet' }, { from: CC.square('c4'), to: CC.square('f7'), col: 'gold' }]);
    Pok.mood($('#pok-tutor'), 'joy');

    $('#themes').innerHTML = BOARDS.slice(0, 6).map(([k, n]) => `<button type="button" data-board="${k}" data-k="${k}" aria-label="Use the ${n} board" data-tip="${n}"><i class="tile"></i></button>`).join('');
    $('#themes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { setPref('board', b.dataset.k); Sound.play('move'); mark(); } });
    $('#uis').innerHTML = COLOURS.map(([k, n]) => `<button type="button" data-ui="${k}" data-k="${k}" aria-label="Use ${n.toLowerCase()} for the site" data-tip="${n}"><i></i></button>`).join('') + '<button type="button" class="shade" data-tip="Light or dark"></button>';
    $('#uis').addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.dataset.k ? setPref('ui', b.dataset.k) : setPref('mode', dark() ? 'light' : 'dark'); });
    $('[data-shade]').addEventListener('click', () => setPref('mode', dark() ? 'light' : 'dark'));
    addEventListener('prefs', mark);
    mark();

    // The start menu: every page has its piece, and the line under the board says what is behind the one that is pointed at.
    const menu = $('.tmenu'), lines = $$('button', menu), about = $('.tabout'), tell = b => { about.textContent = b.dataset.about; };
    for (const b of lines) { b.innerHTML = Art.menu(b.dataset.go) + `<span>${b.textContent}</span>`; b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tell(b); }); b.addEventListener('focus', () => tell(b)); }
    menu.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key], i = lines.indexOf(document.activeElement); if (d && i >= 0) { e.preventDefault(); lines[(i + d + 6) % 6].focus(); } });
    tell(lines[0]);

    $('#family').innerHTML = [[4, 128], [2, 138], [3, 150], [5, 160], [6, 168], [1, 104], [14, 168], [13, 160], [11, 150], [10, 138], [12, 128]].map(([p, h]) => `<span style="--h:${h / 168}">${Art.piece(p)}</span>`).join('');
    $('#f-story').innerHTML = Art.cover('The white pieces facing the black army at sunrise, with a castle behind them');
    $('#f-arena').innerHTML = Arena.art('pokpong', 'shin');
  }

  // The opponents, above the live board and on their cards further down. All that is written there comes from bots.js.
  function drawBots() {
    const fig = (id, m) => `<div class="fig" data-who="${id}" data-m="${m}">${Pok.svg(m, id)}</div>`, ids = Object.keys(BOTS);
    $('.picks').innerHTML = ids.map(id => `<button type="button" class="pick" data-bot="${id}" aria-label="Play ${BOTS[id].name}, rated ${BOTS[id].elo}">${fig(id, 'idle')}<span class="nm"><b>${BOTS[id].name}</b>${Art.elo(BOTS[id].elo)}</span></button>`).join('');
    $('.picks').addEventListener('click', e => { const b = e.target.closest('.pick'); if (!b) return; Sound.play('tab'); Play.choose(b.dataset.bot); chosen(); Pok.pulse($('.fig', b), BOTS[b.dataset.bot].wave); });
    $('.rivals').innerHTML = ids.map(id => { const b = BOTS[id]; return `<article class="rival" data-bot="${id}"><div class="stand"><p class="bubble">${b.hello}</p>${fig(id, 'idle')}</div><div class="about-him"><h3>${b.name} ${Art.elo(b.elo)}</h3><p>${b.about}</p>
      <dl class="stats">${b.stats.map(([k, v]) => `<div><dt>${k}</dt><dd>${Array.from({ length: 10 }, (_, i) => `<i${i < v ? ' class="on"' : ''}></i>`).join('')}<span class="sr">${v} out of 10</span></dd></div>`).join('')}</dl>
      <dl class="style">${b.style.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>

      <button type="button" class="btn big" data-rival="${id}">Play ${b.name}</button></div></article>`; }).join('');
    $('.rivals').addEventListener('click', e => {
      const r = e.target.closest('[data-rival]');
      if (r) { Play.choose(r.dataset.rival); App.go('play'); }
    });
    // Come near and he gives you the look.
    for (const n of $$('.stand')) { const f = $('.fig', n); n.addEventListener('pointerenter', () => { Pok.mood(f, 'cheer'); Pok.pulse(f, 'nod'); }); n.addEventListener('pointerleave', () => Pok.mood(f, 'idle')); }
    addEventListener('rival', chosen);
    chosen();
  }
  function chosen() {
    const id = Play.rival;
    for (const b of $$('.pick')) b.setAttribute('aria-pressed', b.dataset.bot === id);
    $('.nudge').textContent = `This board is live. Make a move to play ${BOTS[id].name}.`;
  }
  const mark = () => {
    $$('#themes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === Prefs.board));
    $$('#uis [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === Prefs.ui));
    for (const s of $$('.shade, [data-shade]')) { s.innerHTML = Art.icon(dark() ? 'sun' : 'moon'); s.setAttribute('aria-label', dark() ? 'Switch to light' : 'Switch to dark'); }
  };

  return {
    build,
    show() { shown = true; hero.set(new CC.Chess().b, {}, false); chosen(); mark(); },
    hide() { shown = false; }
  };
})();

const App = (() => {
  const PAGES = { home: ['Home', Home], play: ['Play a bot', Play], bots: ['Bots: Play', Arena], howto: ['How to Play', Howto], puzzles: ['Puzzles', Puzzles], openings: ['Openings', Openings], analysis: ['Analysis', Analysis], preferences: ['Settings', Settings] };
  const ORDER = Object.keys(PAGES);
  /* The menu is three lines, Play, Learn and Tools, with the pages of each under it; the name at the top is the way home. Wide, it shows every page by
     name. Thin, only the three lines are left, and each opens its pages beside it. ☰ switches between the two and the choice is kept. On a phone the menu
     is a drawer that ☰ opens. */
  const GROUPS = [['play', 'Play', 'play', ['play', 'bots']], ['learn', 'Learn', 'howto', ['howto', 'puzzles', 'openings']], ['tools', 'Tools', 'analysis', ['analysis', 'preferences']]];
  const root = document.documentElement, phone = matchMedia('(max-width: 620px)'), small = matchMedia('(max-width: 1180px)');
  const thin = () => !phone.matches && root.dataset.rail === 'thin';
  const pick = () => { const a = $('#nav a[aria-current]'); if (!a) return null; const g = a.closest('.nset'); return thin() || g.classList.contains('shut') ? g.querySelector('.nhead') : a; };
  function sync() {
    const b = $('[data-burger]'), open = phone.matches ? root.classList.contains('drawer') : !thin();
    b.setAttribute('aria-expanded', open);
    b.setAttribute('aria-label', phone.matches ? (open ? 'Close the menu' : 'Open the menu') : open ? 'Make the menu thin' : 'Make the menu wide');
    for (const g of $$('#nav .nset')) g.querySelector('.nhead').setAttribute('aria-expanded', thin() ? g.classList.contains('open') : !g.classList.contains('shut'));
    Motion.place($('#nav'), false);
  }
  function fold() { for (const g of $$('#nav .nset.open')) g.classList.remove('open'); }
  function drawer(open) {
    if (open === root.classList.contains('drawer')) return;
    root.classList.toggle('drawer', open); fold(); sync();
    if (open) { const a = $('#nav a[aria-current]') || $('#nav a'); setTimeout(() => a.focus({ preventScroll: true }), 30); }
  }
  function rail(v, keep) { root.dataset.rail = v; if (keep) Store.set('rail', v); fold(); sync(); }
  let now = null, trail = [];

  function show(name, returning) {
    if (!PAGES[name]) name = 'home';
    if (name === now) return;
    if (now && !returning) trail = trail.filter(k => k !== now).concat(now);
    const dir = now === null ? 0 : ORDER.indexOf(name) > ORDER.indexOf(now) ? 1 : -1, old = now && $('#v-' + now), lost = scrollY;
    Motion.clear();
    if (now) PAGES[now][1].hide();
    now = name;
    for (const k in PAGES) $('#v-' + k).hidden = k !== name;
    for (const a of $$('[data-nav]')) a.dataset.nav === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    document.body.dataset.page = name;
    scrollTo(0, 0);
    PAGES[name][1].show();
    Motion.hideTip();
    Motion.place($('#nav'), dir !== 0);
    if (dir) { Motion.wipe($('#v-' + name), old, lost); Sound.play('page'); }
  }
  function go(name, returning) {
    show(name, returning);
    if (location.hash !== '#' + name) { try { location.hash = name; } catch (e) { /* framed */ } }
  }
  // Every Back button works the same way: first out of whatever is open on this page, then to the page before it, and home if there was none.
  function back() {
    if (PAGES[now][1].back && PAGES[now][1].back()) return;
    let to = trail.pop();
    if (!to || to === now) to = 'home';
    go(to, true);
  }
  function start() {
    document.body.insertAdjacentHTML('afterbegin', Art.defs() + Acts.defs() + Pok.defs());
    $$('[data-logo]').forEach(n => { n.innerHTML = Art.logo; });
    $('#nav').innerHTML = GROUPS.map(([g, name, icon, list]) => `<div class="nset" data-g="${g}"><button type="button" class="nhead" aria-controls="ng-${g}" aria-expanded="true">${Art.menu(icon)}<span>${name}</span></button><div class="nlist" id="ng-${g}" role="group" aria-label="${name}">${list.map(k => `<a href="#${k}" data-nav="${k}">${Art.menu(k)}<span>${PAGES[k][0]}</span></a>`).join('')}</div></div>`).join('');
    $$('[data-i]').forEach(n => { if (n.matches('i')) n.innerHTML = Art.icon(n.dataset.i); });
    Home.build(); Play.build($('#v-play')); Arena.build($('#v-bots')); Puzzles.build($('#v-puzzles')); Openings.build($('#v-openings')); Howto.build($('#v-howto')); Analysis.build($('#v-analysis')); Settings.build($('#v-preferences'));
    applyPrefs();
    Motion.start(); Pok.start();
    Motion.pill($('#nav'), pick);
    document.addEventListener('click', e => {
      const m = e.target.closest('[data-mute]'), b = e.target.closest('[data-back]'), g = e.target.closest('[data-go],[data-nav]'), menu = e.target.closest('[data-burger]'), line = e.target.closest('#nav .nhead');
      if (m) { setPref('sound', !Prefs.sound); if (Prefs.sound) Sound.play('on'); Settings.sync(); }
      if (b) back();
      if (menu) { if (phone.matches) drawer(!root.classList.contains('drawer')); else rail(thin() ? 'wide' : 'thin', true); }
      if (line) { const box = line.parentNode; if (thin()) { const was = box.classList.contains('open'); fold(); box.classList.toggle('open', !was); } else box.classList.toggle('shut'); sync(); }
      if (!e.target.closest('#nav')) fold();
      if (e.target.closest('[data-scrim]')) drawer(false);
      if (g) { e.preventDefault(); fold(); drawer(false); go(g.dataset.go || g.dataset.nav); }
    });
    addEventListener('keydown', e => { if (e.key === 'Escape' && (root.classList.contains('drawer') || $('#nav .nset.open'))) { const was = root.classList.contains('drawer'); drawer(false); fold(); sync(); if (was) $('[data-burger]').focus(); } });
    phone.addEventListener('change', () => { drawer(false); sync(); });
    // Until a choice is made, the menu is thin on a smaller screen.
    small.addEventListener('change', () => { if (!Store.get('rail', null)) rail(small.matches ? 'thin' : 'wide'); });
    sync();
    addEventListener('hashchange', () => show(location.hash.slice(1) || 'home'));
    show(location.hash.slice(1) || 'home');
    Motion.raise($('#v-' + now));
    if (calm.matches && !Prefs.motion && !Store.get('motionAsked', false)) setTimeout(askMotion, 900);
  }
  // Some devices ask every site for less motion. Respect that, but offer the animations once.
  function askMotion() {
    const n = document.createElement('section');
    n.className = 'ask-motion'; n.setAttribute('aria-label', 'Animations');
    n.innerHTML = `<div data-m="idle">${Pok.svg()}</div><div><h2>Want the bouncy version?</h2><p>Your device asks for less motion, so MoreChess is sitting still. You can turn its animations on, just for this site.</p></div>
      <div class="two"><button type="button" class="btn" data-v="1">Turn on</button><button type="button" class="btn light" data-v="0">Keep it calm</button></div>`;
    n.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      Store.set('motionAsked', true);
      if (b.dataset.v === '1') { if (!Prefs.anim) setPref('anim', PREF_DEFAULTS.anim); setPref('motion', true); Settings.sync(); Sound.play('on'); }
      Motion.run(n, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(30px) scale(.9)', opacity: 0 }], { duration: 180, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => n.remove(), Motion.on ? 170 : 0);
    });
    document.body.append(n);
  }
  return { start, go, back, get page() { return now; } };
})();
App.start();
