/* Playing against a bot, Pokpong, Hobbes or Shin: turns, clocks, premoves, chat, hints, cancelling and results. Who they are stands in bots.js. */
const CLOCKS = [['none', 'No clock', 0, 0], ['15+10', '15 | 10', 900, 10], ['10', '10 min', 600, 0], ['5+3', '5 | 3', 300, 3], ['3', '3 min', 180, 0], ['2+1', '2 | 1', 120, 1], ['1', '1 min', 60, 0], ['0.5', '30 sec', 30, 0]];

const Play = (() => {
  const VALUE = [0, 1, 3, 3, 5, 9, 0];
  let el, board, shown = false;
  let game = new CC.Game(), phase = 'setup';       // setup | game | over
  let human = 0, talk = null, result = null, startPly = 0;
  let queue = [], premoveTimer = 0, view = null;   // view: null = live, otherwise the ply being looked at
  let token = 0, gameId = 0;                       // changing the token abandons whatever the bot was doing
  let plan = null;                                 // what the bot expects next and means to play then, after a move he calculated
  let scratched = false;                           // Shin scratches his head before a brilliant move at most once a game
  let tc = CLOCKS[0], clocks = [0, 0], tickAt = 0, warned = false;
  let grades = null, classifying = false;          // the ratings of a finished game, and whether they are being looked at
  let heat = [];                                   // the ratings given while the game goes on, if "Classify on Board" is live
  let bubbleTimer = 0, bubbleUntil = 0, moodTimer = 0, hintStep = 0, hintMove = null, ahead = false;
  let choice = Object.assign({ colour: 'w', clock: 'none', bot: 'pokpong' }, Store.get('choice', {}));
  if (!BOTS[choice.bot]) choice.bot = 'pokpong';
  let foe = choice.bot;                            // who sits on the other side: the one chosen, or the one this game is played against

  const bot = () => BOTS[foe], book = () => foe === 'pokpong' ? 'stats' : 'stats-' + foe, stats = () => Store.get(book(), { w: 0, l: 0, d: 0 });
  const live = () => phase === 'game';
  const myTurn = () => game.pos.turn === human;
  // While premoves are waiting, the player keeps planning on the imagined board even if it is briefly their turn.
  const planning = () => queue.length > 0 || !myTurn();
  const virtual = () => CC.applyPremoves(game.pos.b, game.pos.castle, queue, human);
  const snapshot = () => ({ start: game.start, moves: game.moves.map(m => m.uci) });

  /* ---------- what the board may do ---------- */
  function castleSquare(b, f, t, allowed) {
    // Dropping the king on its own rook also castles.
    if ((b[f] & 7) !== 6 || b[t] !== (4 | (b[f] & 8)) || (f >> 4) !== (t >> 4)) return t;
    const c = t > f ? f + 2 : f - 2;
    return allowed.includes(c) ? c : t;
  }
  const ctl = {
    touch() { if (view !== null) { look(null); return true; } return false; },
    pick(s) {
      if (phase === 'over' || view !== null || (phase === 'setup' && human)) return false;
      const p = live() && queue.length ? virtual().board[s] : game.pos.b[s];
      if (!p || (p & 8) !== (live() ? human : 0)) return false;
      return live() && planning() ? Prefs.premoves : true;
    },
    targets(s) {
      if (live() && planning()) {
        // A piece of your own is a target too where he could take it: that is how you plan to take back.
        const v = virtual(), after = Object.assign(Object.create(CC.Chess.prototype), { b: v.board });
        return CC.premoveTargets(v.board, s, v.rights).filter(t => !v.board[t] || (v.board[t] & 8) !== human || ((v.board[t] & 7) !== 6 && after.attacked(t, human ^ 8))).map(t => ({ to: t, cap: !!v.board[t] }));
      }
      const seen = new Set();
      return game.pos.legal().filter(m => CC.from(m) === s && !seen.has(CC.to(m)) && seen.add(CC.to(m))).map(m => ({ to: CC.to(m), cap: !!(CC.flags(m) & CC.CAP) }));
    },
    wantsPromo(f, t) {
      if (Prefs.autoQueen) return false;
      const b = live() && planning() ? virtual().board : game.pos.b;
      if ((b[f] & 7) !== 1 || (t >> 4) !== (b[f] & 8 ? 0 : 7)) return false;
      return live() && planning() ? CC.premoveTargets(b, f, 0).includes(t) : game.pos.legal().some(m => CC.from(m) === f && CC.to(m) === t);
    },
    drop(f, t, promo) {
      if (phase === 'over' || view !== null) return false;
      if (live() && planning()) {
        if (!Prefs.premoves) return false;
        const v = virtual(), can = CC.premoveTargets(v.board, f, v.rights);
        if (!v.board[f] || (v.board[f] & 8) !== human) return false;
        t = castleSquare(v.board, f, t, can);
        if (!can.includes(t)) return false;
        if ((v.board[f] & 7) === 1 && (t >> 4) === (human ? 0 : 7)) promo = promo || 5; else promo = 0;
        queue.push({ from: f, to: t, promo });
        Sound.play('premove');
        render();
        return true;
      }
      const legal = game.pos.legal().filter(m => CC.from(m) === f);
      t = castleSquare(game.pos.b, f, t, legal.map(CC.to));
      const m = legal.find(x => CC.to(x) === t && CC.promo(x) === (CC.promo(x) ? promo || 5 : 0));
      if (m === undefined) { if (game.pos.inCheck()) board.alarm(game.pos.kings[game.pos.turn >> 3], 0); return false; }
      if (phase === 'setup') begin({ colour: 'w', clock: choice.clock, quiet: true });
      playHuman(m);
      return true;
    },
    cancel: cancelPremoves
  };

  function cancelPremoves() {
    if (!queue.length) return false;
    queue = [];
    clearTimeout(premoveTimer);
    Sound.play('cancel');
    render();
    return true;
  }

  /* ---------- turns ---------- */
  function begin(o) {
    token++; gameId++;
    clearTimeout(premoveTimer);
    foe = o.bot || choice.bot; sit();
    board.closePromo(); board.setArrows([]); board.setThreats([]); board.clearDrawings(); board.rate(null);
    grades = null; classifying = false; heat = []; shape();
    game = new CC.Game(o.start);
    if (Prefs.marks === 'live') Stock.load();
    for (const u of o.line || []) game.playUci(u);
    startPly = game.moves.length;
    human = o.colour === 'w' ? 0 : o.colour === 'b' ? 8 : Math.random() < 0.5 ? 0 : 8;
    tc = CLOCKS.find(c => c[0] === o.clock) || CLOCKS[0];
    clocks = [tc[2] * 1000, tc[2] * 1000];
    tickAt = performance.now(); warned = false;
    talk = new PokTalk(null, null, bot().lines); queue = []; view = null; result = null; phase = 'game'; hintStep = 0; ahead = false; plan = null; scratched = false;
    hideResult(); hideBubble();
    mood('idle');
    board.flip(human === 8);
    el.classList.toggle('swap', false);
    render(false);
    save();
    const id = gameId, same = () => id === gameId && live();
    const hello = () => setTimeout(() => { if (!same()) return; speak('start', 'cheer'); Pok.pulse(him(), bot().hi); }, 500);
    // The game is ready from here on. The loading screen only lies over it, and the bot waits until it has gone.
    if (o.quiet || !shown || !Motion.on) {
      if (!o.quiet) Sound.play('start');
      hello();
      if (!myTurn()) botTurn(1500);
    } else Match.open({ bot: foe, colour: human, seat: $('.who.bot .face .pok', el) }).then(() => {
      if (!same()) return;
      hello();
      if (!myTurn() && game.moves.length === startPly) botTurn(500);
    });
  }

  function afterMove(rec, quiet) {
    const ply = game.moves.length - startPly;
    if (tc[2]) {
      const now = performance.now(), i = rec.colour >> 3;
      if (ply > 2) clocks[i] -= now - tickAt;
      if (ply > 1) clocks[i] += tc[3] * 1000;
      clocks[i] = Math.max(clocks[i], 100);
      tickAt = now;
    }
    board.setArrows([]); board.mark(null); hintStep = 0;
    const st = game.status();
    announce(`${rec.colour === human ? 'You played' : bot().name + ' played'} ${rec.san}`);
    if (st.over) { finish(st); return false; }
    cool(); render(); spark(); foresee();
    // The knock waits for the piece to land.
    if (!quiet) board.hear(rec, st);
    // He watches where the piece goes.
    Pok.look(him(), ...board.spot(rec.to), 900);
    save();
    anytime();
    return true;
  }

  /* ---------- Classify on Board, live ---------- */
  // Every move is looked at as soon as it is played. If it deserves a mark, the mark drops onto its square, as long as the piece still stands there.
  function spark() {
    if (Prefs.marks !== 'live') return;
    const i = game.moves.length - 1, rec = game.moves[i], id = gameId, g = { start: game.start, moves: game.moves.slice(), keys: game.keys.slice() }, same = () => id === gameId && game.moves[i] === rec;
    Classify.last(g, same).then(r => {
      if (!r || !same()) return;
      heat[i] = r;
      if (!r.kind) return;
      if (live() && view === null && i >= game.moves.length - 2 && game.pos.b[rec.to] && (game.pos.b[rec.to] & 8) === rec.colour && !queue.length) { board.rate(rec.to, r.kind, true); board.tag.ply = i; }
      moveList(view === null ? game.moves.length : view);
    }, () => {});
  }
  /* Thinking ahead for the marks. While a move is being thought about, the engine already studies the position, and where its three best moves lead, as
     closely as the marks will. When one of those is played, its rating is ready by the time the piece lands. Whatever is left over from the move before
     is let go, unless a rating is waiting for it. */
  let peeks = [];
  const deep = (moves, fresh) => { const p = Stock.look({ start: game.start, moves, nodes: 240000, lines: 3, rank: 1, fresh }); peeks.push(p); return p; };
  function foresee() {
    for (const p of peeks) p.stop();
    peeks = [];
    if (Prefs.marks !== 'live' || !live() || Stock.state !== 'ready') return;
    const id = gameId, n = game.moves.length, moves = game.moves.map(m => m.uci);
    deep(moves, true).then(A => { if (A && id === gameId && game.moves.length === n) for (const l of A.lines.slice(0, 3)) deep(moves.concat(l.uci), false); });
  }
  // A mark goes when its piece leaves, when something takes its square, and at the latest two moves later.
  function cool() {
    const t = board.tag;
    if (t && (t.ply === undefined || game.moves.length - t.ply > 2 || game.moves.slice(t.ply + 1).some(m => m.from === t.s || m.to === t.s))) board.rate(null);
  }

  function playHuman(m, quiet) {
    token++;
    view = null;
    if (afterMove(game.play(m), quiet)) botTurn();
  }

  // How fast he plays, in milliseconds. It follows the clock: he never thinks long, and in a bullet game he fires back at once.
  // `think` and `judge` are what the engine may use, `wait` and `more` the least and the extra time before the piece moves.
  function pace() {
    const left = clocks[human ? 0 : 1];
    if (!tc[2] || (tc[2] > 300 && left > 60000)) return { think: foe === 'shin' ? 420 : 300, judge: 400, wait: { hobbes: 260, shin: 380 }[foe] || 320, more: { hobbes: 420, shin: 640 }[foe] || 560, talk: 900 };
    if (tc[2] > 120 && left > 30000) return { think: 200, judge: 250, wait: 190, more: 380, talk: 0 };
    return left > 8000 ? { think: 130, judge: 140, wait: 110, more: 230, talk: 0 } : { think: 70, judge: 70, wait: 50, more: 70, talk: 0 };
  }

  async function botTurn(extra) {
    const mine = ++token, id = gameId, t0 = performance.now();
    side();
    const last = game.moves[game.moves.length - 1];
    // What just happened to him shows on his face first: horror for a rook or a queen, a pout for anything smaller, a start when he is in check.
    const lost = last && last.colour === human ? VALUE[last.captured & 7] : 0;
    if (lost >= 3 && foe !== 'pokpong' && Prefs.chat && Math.random() < 0.75 && speak('lostPiece', foe === 'shin' ? 'shy' : 'smirk')) { /* he meant to do that */ } else if (lost >= 5) react('wow', 1500); else if (last && last.colour === human && last.promo) react('star', 1500); else if (lost) react('pout', 1300); else mood(pondering());
    if (last && last.colour === human && (lost || last.check)) Pok.pulse(him(), 'flinch', 420); else if (last && last.colour === human && last.castled) Pok.pulse(him(), 'nod');
    // If the answer is the one he expected, he goes on with his plan.
    const goal = plan && last && last.colour === human && last.uci === plan[0] ? { plan: plan[1], rest: plan.slice(2) } : {};
    plan = null;
    const P = pace(), answer = Brain.ask('bot', Object.assign(snapshot(), { who: foe, ms: P.think }, goal));
    if (last && last.colour === human && game.moves.length > startPly && Prefs.chat) {
      Brain.ask('judge', Object.assign(snapshot(), { ms: P.judge })).then(r => { if (r.great && id === gameId && live()) speak('playerGood', { hobbes: 'wow', shin: 'cheer' }[foe] || 'star'); });
    }
    const r = await answer;
    if (mine !== token) return;
    // His move is known before he plays it, so where it leads can be studied while he reaches for the piece.
    if (Prefs.marks === 'live' && live() && Stock.state === 'ready' && r.uci) deep(game.moves.map(m => m.uci).concat(r.uci), false);
    // A move played in a hurry looks like one.
    if (r.how === 'rushed') { react('wow', 1200); Pok.pulse(him(), 'scan'); }
    plan = r.line && r.line.length >= 2 ? r.line : null;
    const wait = P.wait + Math.random() * P.more * (/^(book|memory|forced|rushed|plan)$/.test(r.how) ? 0.3 : 1);
    await sleep(Math.max(0, wait + (extra || 0) - (performance.now() - t0)));
    if (mine !== token) return;
    // Now and then, before a brilliant move, Shin scratches his head first, and plays it once he has finished. Once a game at most.
    if (foe === 'shin' && r.how === 'gift' && !scratched && Motion.on && shown && Math.random() < 0.45) {
      scratched = true; clearTimeout(moodTimer); mood('think'); Pok.pulse(him(), 'scratch');
      await sleep(Pok.DO.scratch[0] + 60);
      if (mine !== token) return;
    }
    // A little warning, right before he moves. In a fast game he talks and moves at the same time.
    if (Prefs.chat && performance.now() > bubbleUntil - 2500) {
      const line = r.offer && talk.rnd() < 0.8 && talk.say('sac') || talk.maybeBeforeMove();
      if (line) { bubble(line, 'smirk'); if (P.talk) { await sleep(P.talk); if (mine !== token) return; } }
    }
    const rec = game.playUci(r.uci);
    if (view !== null) view = null;
    if (!afterMove(rec)) return;
    if (rec.captured) react('smirk', 2500); else if (rec.promo) react('proud', 2300); else if (performance.now() > bubbleUntil) mood('idle');
    favourite();
    Brain.ask('judge', Object.assign(snapshot(), { ms: P.judge })).then(j => {
      if (id !== gameId || !live()) return;
      // Pulling ahead is worth a smirk too, once each time it happens.
      const lead = j.s >= 150, took = lead && !ahead;
      if (lead || j.s < 50) ahead = lead;
      if (j.great || (took && !rec.captured)) react('smirk', 2700);
      if (j.great) speak('botGood', 'smirk');
    });
    nextPremove();
  }

  function nextPremove() {
    if (!queue.length) return;
    // Forget plans that can no longer happen because the piece is gone.
    const used = virtual().used;
    if (used < queue.length) { queue.length = used; render(); }
    if (!queue.length) return;
    clearTimeout(premoveTimer);
    premoveTimer = setTimeout(() => {
      if (!live() || !queue.length || !myTurn()) return;
      const q = queue[0];
      const m = game.pos.legal().find(x => CC.from(x) === q.from && CC.to(x) === q.to && CC.promo(x) === q.promo);
      if (m === undefined) { queue = []; render(); announce('Premove was not legal, so the queue was cleared'); return; }
      queue.shift();
      playHuman(m);
      // It goes off as his piece touches the board.
    }, Math.max(16, Math.min(90, board.lag)));
  }

  function finish(st) {
    token++;
    phase = 'over'; board.rate(null); foresee();
    clearTimeout(premoveTimer);
    queue = []; view = null;
    board.closePromo();
    const won = st.winner === human, lost = st.winner === (human ^ 8);
    result = { title: won ? 'You won!' : lost ? bot().name + ' won' : 'It’s a draw', by: st.text || 'by ' + st.reason, code: st.winner === null ? '1/2-1/2' : st.winner ? '0-1' : '1-0', won, lost, end: { winner: st.winner, reason: st.reason }, fresh: true };
    // What this win opens for the first time. It is shown once, under the title.
    result.rewards = won ? Rewards.win(foe) : [];
    const s = stats(); s[won ? 'w' : lost ? 'l' : 'd']++; Store.set(book(), s);
    Store.drop('game');
    // The last few games stay on this device for the Analysis page.
    if (game.moves.length > 1) Store.set('games', [{ title: won ? `You beat ${bot().name}` : lost ? `${bot().name} won` : `Draw with ${bot().name}`, mark: lost ? Ends.role(result.end, human)[1] : won ? 'win' : 'draw', human, start: game.start === CC.START ? undefined : game.start, moves: game.moves.map(m => m.uci) }, ...Store.get('games', [])].slice(0, 8));
    clearTimeout(moodTimer);
    mood(resting());
    render();
    Sound.play(won ? 'win' : lost ? 'lose' : 'draw', board.lag);
    if (st.reason === 'checkmate') speak(won ? 'botMated' : 'botMates', won ? 'sad' : 'joy', true);
    announce(`${result.title} ${result.by}`);
    // On a phone the Resign button lies below the board. The ending is worth seeing, so the page goes back up to it.
    const up = board.root.getBoundingClientRect().top - 130;
    if (up < -40 && !el.closest('[hidden]')) scrollBy({ top: up, behavior: Motion.on ? 'smooth' : 'auto' });
    const id = gameId;
    setTimeout(() => { if (id !== gameId || phase !== 'over') return; result.fresh = false; if (!classifying) showResult(); if (!grades) goOver(); }, Ends.time());
  }

  /* ---------- Classify ---------- */
  // The game is gone over in the background from the moment it ends, so most of the answers are there by the time somebody asks for them.
  function goOver() {
    const id = gameId, all = game.moves.length;
    grades = []; grades.left = all;
    Classify.run(game, () => id === gameId && phase === 'over', (i, r) => {
      grades[i] = r; grades.left--;
      if (!classifying) return;
      tally(); moveList(view === null ? all : view);
      // The words about a plain move say whether more is coming, so they are written again when the last answer is in.
      const at = (view === null ? all : view) - 1;
      if (i === at || (!grades.left && !(grades[at] && grades[at].kind))) verdict(false);
    });
  }
  function openClassify() {
    hideResult();
    if (!game.moves.length) return;
    if (!grades) goOver();
    classifying = true;
    shape();
    render(); tally(); verdict(false);
    Motion.run($('.classify', el), [{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: Motion.SOFT });
  }
  function closeClassify() {
    classifying = false; shape();
    board.rate(null); board.setArrows([]);
    look(null);
  }
  const shape = () => $('.gamebox', el).classList.toggle('reading', classifying);
  // The next rated move after the one on the board, or the first one again. `only` narrows it to one kind by one player.
  function highlight(only) {
    const n = game.moves.length, at = view === null ? n : view, fits = i => grades[i] && grades[i].kind && (!only || (grades[i].kind === only.kind && game.moves[i].colour === only.colour));
    for (let k = 1; k <= n; k++) { const i = (at - 1 + k + n) % n; if (fits(i)) { look(i + 1, true); return; } }
  }
  function tally() {
    const box = $('.classify', el), all = game.moves.length, done = all - grades.left, busy = grades.left > 0, some = grades.some(r => r && r.kind);
    const rows = Object.keys(Rate.KINDS).map(k => `<div class="tr" data-rate="${k}"><span>${Rate.badge(k)}${Rate.KINDS[k].name}</span>${[human, human ^ 8].map(c => { const n = Classify.count(grades, game, c, k); return `<button type="button" data-kind="${k}" data-c="${c}"${n ? '' : ' disabled'} aria-label="${n} ${Rate.KINDS[k].name.toLowerCase()} by ${c === human ? 'you' : bot().name}">${n}</button>`; }).join('')}</div>`).join('');
    box.innerHTML = `<div class="top"><h2>Classify</h2>${busy ? `<span class="small">Move ${Math.min(all, done + 1)} of ${all}</span>` : ''}</div>${busy ? `<div class="scan" role="progressbar" aria-label="Looking at your game" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${done}"><i style="--p:${done / all}"></i></div>` : ''}
      <div class="tally4 tagged"><div class="th"><span>Moves</span><span>You</span><span>${bot().name}</span></div>${rows}</div><button type="button" class="btn" data-a="highlight"${some ? '' : ' disabled'}>${Art.icon('next')}Next highlight</button>`;
  }
  // The badge on the board, the better move and a sentence about it. `flash` plays the entrance of the badge.
  function verdict(flash) {
    const n = view === null ? game.moves.length : view, r = grades && grades[n - 1], rec = n ? game.moves[n - 1] : null, box = $('.verdict', el), k = r && r.kind;
    board.rate(k && Prefs.marks !== 'off' ? rec.to : null, k, flash);
    board.setArrows(Prefs.arrowTips && k && r.best && (k === 'mistake' || k === 'blunder') ? [{ from: CC.square(r.best.slice(0, 2)), to: CC.square(r.best.slice(2, 4)), col: 'leaf' }] : []);
    const w = k && Classify.words(r, rec), busy = grades && grades.left > 0;
    box.classList.add('tagged'); k ? box.dataset.rate = k : delete box.dataset.rate;
    box.innerHTML = k ? `${Rate.badge(k)}<div><b>${w.title}</b><p>${w.text}</p></div>` : `<p>${!rec ? 'The starting position.' : /#$/.test(rec.san) ? `${rec.san} is checkmate. That ends the game.` : !r ? 'This move is still being checked.' : busy ? `${rec.san} is a fine move. More ratings are on their way.` : grades.some(x => x && x.kind) ? `${rec.san} is a fine move. Press Next highlight to see the ones that stood out.` : 'A steady game: no move stood out, for better or worse.'}</p>`;
  }

  /* Calling a game off: a slip of the mouse, or the wrong bot. Nothing is counted, nothing is kept, and the choices are there again as they were. Before the
     player has made a move it happens at once; after that it is asked first, like resigning. */
  function cancelGame() {
    if (!live()) return;
    toSetup();
    announce('The game was cancelled. It does not count.');
    Sound.play('page');
  }
  async function hint() {
    if (!live() || planning() || view !== null) return;
    const id = gameId, ply = game.moves.length;
    if (!hintStep) {
      const r = await Brain.ask('hint', snapshot());
      if (id !== gameId || ply !== game.moves.length || !r.uci) return;
      hintMove = r.uci; hintStep = 1;
      Pok.pulse(him(), 'wink');
      board.mark(null); board.mark(CC.square(hintMove.slice(0, 2)), 'tip');
      Sound.play('pop');
    } else {
      hintStep = 2;
      // Without suggestion arrows the two squares light up instead.
      if (!Prefs.arrowTips) { board.mark(CC.square(hintMove.slice(0, 2)), 'tip'); board.mark(CC.square(hintMove.slice(2, 4)), 'tip'); }
      else board.setArrows([{ from: CC.square(hintMove.slice(0, 2)), to: CC.square(hintMove.slice(2, 4)), col: 'gold' }]);
      Sound.play('pop');
    }
    side();
  }

  // A question under the buttons before something that cannot be taken back.
  const QUESTIONS = { resign: ['Resign this game?', 'Resign'], cancel: ['Cancel this game? It will not count as a win or a loss.', 'Cancel game'] };
  function ask(q) { const n = $('.ask', el); n.dataset.q = q; $('p', n).textContent = QUESTIONS[q][0]; $('[data-a=yes]', n).textContent = QUESTIONS[q][1]; n.hidden = false; $('button', n).focus(); }
  const resign = () => finish({ over: true, winner: human ^ 8, reason: 'resignation', text: 'by resignation' });

  function flagFall(i) {
    const loser = i ? 8 : 0, other = loser ^ 8;
    clocks[i] = 0;
    if (!game.pos.canWinOnTime(other)) finish({ over: true, winner: null, reason: 'time', text: 'on time, with too little material left to win' });
    else finish({ over: true, winner: other, reason: 'time', text: 'on time' });
  }

  function tick() {
    if (!live() || !shown || !tc[2] || game.moves.length - startPly < 2) return;
    const i = game.pos.turn >> 3, left = clocks[i] - (performance.now() - tickAt);
    if (left <= 0) { flagFall(i); return; }
    if (i === human >> 3 && left < 10000 && !warned) { warned = true; Sound.play('hurry'); }
    paintClocks();
  }

  /* ---------- the one across the board ---------- */
  // Puts whoever `foe` is into the seat: his face, his name, his rating and his colour.
  function sit() {
    const b = bot(), w = $('.who.bot', el), f = him();
    if (w.dataset.bot === foe) return;
    for (const n of [w, $('.result', el)]) n.dataset.bot = foe;
    f.dataset.who = foe; f.dataset.m = 'idle'; f.innerHTML = Pok.svg('idle', foe);
    $('.id b', w).textContent = b.name; $('.elo', w).outerHTML = Art.elo(b.elo); $('h1', el).textContent = 'Play ' + b.name;
  }
  // Somebody else is chosen, here or on the front page. A game that is going on is not disturbed.
  function choose(id) {
    if (!BOTS[id]) return;
    choice.bot = id; Store.set('choice', choice);
    if (phase === 'over') toSetup();
    if (phase === 'setup') { foe = id; sit(); $('#start-game').textContent = 'Play ' + bot().name; for (const n of $$('[name=rival]', el)) n.checked = n.value === id; }
    dispatchEvent(new CustomEvent('rival'));
  }
  // Hobbes has a soft spot for one opening, whoever plays it. If he is just talking when he sees it, he says so a move later.
  function favourite() {
    if (foe !== 'hobbes' || game.moves.length > 12 || performance.now() < bubbleUntil) return;
    const white = game.moves.filter(m => m.colour === 0).map(m => m.san);
    if (white.includes('d4') && white.some(s => s.startsWith('Bf4'))) speak('london', 'cheer');
  }

  const him = () => $('.who.bot .face', el);
  const mood = m => Pok.mood(him(), m);
  // The face he makes when nothing special is going on, and one he pulls for a moment.
  const resting = () => phase === 'over' ? result.won ? 'sad' : result.lost ? 'joy' : 'shy' : live() && !myTurn() ? pondering() : 'idle';
  // With seconds left on his clock he stops dreaming and leans in.
  const pondering = () => tc[2] && game.moves.length - startPly > 1 && clocks[human ? 0 : 1] < 15000 ? 'focus' : 'think';
  function react(m, ms) {
    if (m === 'smirk') Pok.smirk(him()); else mood(m);
    clearTimeout(moodTimer);
    moodTimer = setTimeout(() => { if (performance.now() > bubbleUntil) mood(resting()); }, ms);
  }
  function bubble(text, m, stay) {
    const b = $('.bubble', el), face = $('.who.bot .face', el);
    b.textContent = text;
    b.hidden = false;
    b.classList.remove('pop', 'bye'); void b.offsetWidth; b.classList.add('pop'); Pok.talk(face, 700 + text.length * 34);
    Sound.play('pop');
    const ms = 3200 + text.length * 45;
    bubbleUntil = performance.now() + ms;
    clearTimeout(bubbleTimer);
    if (m) mood(m);
    if (!stay) bubbleTimer = setTimeout(() => { hideBubble(true); if (live()) mood(resting()); }, ms);
  }
  function hideBubble(softly) {
    clearTimeout(bubbleTimer); bubbleUntil = 0;
    const b = $('.bubble', el);
    if (!softly || !Motion.on) { b.hidden = true; return; }
    b.classList.remove('pop'); b.classList.add('bye');
    bubbleTimer = setTimeout(() => { b.hidden = true; }, 170);
  }
  function speak(kind, m, stay) {
    if (!Prefs.chat) return false;
    const line = talk.say(kind);
    if (line) { bubble(line, m, stay); save(); }
    return !!line;
  }
  // Any moment of the game may bring one of his random lines, but never on top of another one.
  function anytime() {
    if (!Prefs.chat) return;
    const id = gameId;
    setTimeout(() => {
      if (id !== gameId || !live() || !shown || performance.now() < bubbleUntil) return;
      // Eight moves without a capture or a check, and the board has gone quiet.
      const still = game.moves.length >= 14 && game.moves.slice(-8).every(m => !m.captured && !m.check), line = still && talk.rnd() < 0.3 && talk.say('quiet') || talk.maybeAnytime();
      if (line) { bubble(line, 'joy'); save(); }
    }, 300 + Math.random() * 2200);
  }

  /* ---------- drawing ---------- */
  function look(ply, jump) {
    const was = view === null ? game.moves.length : view;
    view = ply === null || ply >= game.moves.length ? null : Math.max(0, ply);
    board.select(null);
    // A highlight from far away is reached from the move before it, so it can be seen being played.
    if (jump && classifying) { const n = view === null ? game.moves.length : view; if (was !== n - 1) board.set(game.boards[n - 1], { last: null }, false); }
    render();
    if (jump) { const n = view === null ? game.moves.length : view; board.hear(game.moves[n - 1]); }
    if (classifying) verdict(jump || (view === null ? game.moves.length : view) === was + 1);
  }

  function render(animate) {
    const n = view === null ? game.moves.length : view;
    const rec = n ? game.moves[n - 1] : null;
    let pieces = game.boards[n], pre = [];
    if (view === null && live() && queue.length) { pieces = virtual().board; pre = queue; }
    const check = rec && rec.check && !pre.length ? kingInCheck(pieces, rec.colour ^ 8) : null;
    // On the last position of a finished game the two kings play its ending. Anywhere else they are plain pieces again.
    const stage = phase === 'over' && view === null && !classifying;
    if (!stage) Ends.clear(board);
    board.set(pieces, { last: rec ? [rec.from, rec.to] : null, check, pre }, animate);
    if (stage) Ends.play(board, result.end, !result.fresh);
    danger(); side();
  }
  // Threat arrows stand on the board while it is your move, and go as soon as you have answered.
  function danger() { board.setThreats(Threats.on() && live() && view === null && myTurn() && !queue.length ? Threats.of(game.pos) : []); }

  const time = ms => {
    const s = Math.max(0, ms) / 1000;
    if (s < 20) return '0:' + String(Math.floor(s)).padStart(2, '0') + '.' + Math.floor(s * 10 % 10);
    const r = Math.ceil(s);
    return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0');
  };
  function paintClocks() {
    for (const c of $$('.clock', el)) {
      const i = +c.dataset.i ? human >> 3 : (human ^ 8) >> 3;
      const runs = live() && game.pos.turn >> 3 === i && game.moves.length - startPly >= 2;
      const ms = clocks[i] - (runs && shown ? performance.now() - tickAt : 0);
      c.hidden = !tc[2] || phase === 'setup';
      c.textContent = time(ms);
      c.classList.toggle('run', runs);
      c.classList.toggle('low', ms < 10000);
    }
  }

  // Pieces of the other colour that this side has taken, and the points lead. Only what is new pops in.
  function tray(node, colour, b) {
    const count = c => { const n = [0, 0, 0, 0, 0, 0, 0]; for (const s of CC.SQUARES) if (b[s] && (b[s] & 8) === c) n[b[s] & 7]++; return n; };
    const full = [0, 8, 2, 2, 2, 1, 1], them = count(colour ^ 8), us = count(colour);
    const was = node.tray || { key: '', gone: [0, 0, 0, 0, 0, 0], lead: 0 }, is = { gone: [0, 0, 0, 0, 0, 0] };
    let out = '', lead = 0;
    for (let t = 1; t <= 5; t++) {
      lead += (us[t] - them[t]) * VALUE[t];
      const gone = Math.max(0, full[t] - them[t]);
      is.gone[t] = gone;
      const art = Art.piece(t | (colour ^ 8));
      if (gone) out += `<span class="cg">${Array.from({ length: gone }, (_, i) => i >= was.gone[t] ? art.replace('class="', 'class="new ') : art).join('')}</span>`;
    }
    is.lead = lead; is.key = is.gone.join() + lead + colour;
    if (is.key === was.key) return;
    node.tray = is;
    node.innerHTML = out + (lead > 0 ? `<b class="lead-by${lead !== was.lead ? ' new' : ''}">+${lead}</b>` : '');
  }

  function side() {
    const n = view === null ? game.moves.length : view;
    tray($('.who.bot .taken', el), human ^ 8, game.boards[n]);
    tray($('.who.you .taken', el), human, game.boards[n]);
    el.classList.toggle('swap', board.flipped !== (human === 8));
    const me = $('.who.you .face', el);
    if (me.dataset.c !== String(human)) { me.dataset.c = human; me.innerHTML = Art.piece(1 | human); }
    const chip = $('.prechip', el);
    if (+chip.dataset.n !== queue.length) {
      const more = queue.length > +chip.dataset.n;
      chip.dataset.n = queue.length;
      chip.hidden = !queue.length;
      chip.innerHTML = queue.length ? `${queue.length} premove${queue.length > 1 ? 's' : ''} ${Art.icon('close')}` : '';
      if (more) Motion.run(chip, [{ transform: 'scale(.72)' }, { transform: 'none' }], { duration: 340, easing: Motion.SPRING });
    }
    paintClocks();
    const setup = $('.setup', el), box = $('.gamebox', el), turned = shown && setup.hidden !== (phase !== 'setup');
    setup.hidden = phase !== 'setup';
    box.hidden = phase === 'setup';
    if (turned) Motion.run(phase === 'setup' ? setup : box, [{ transform: `translate3d(${phase === 'setup' ? -70 : 70}%,0,0)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: Motion.GLIDE });
    $('.setup .small', el).hidden = human === 8;
    if (phase === 'setup') return;
    bookSign($('.opname', el), game);
    moveList(n);
    const status = $('.status', el);
    status.hidden = classifying; $('.verdict', el).hidden = !classifying;
    status.textContent = view !== null ? 'Looking back. Press the last arrow to return.'
      : phase === 'over' ? `${result.title} ${result.by}`
        : hintStep === 1 ? 'Look at the glowing piece. Press Hint again to see the move.'
          : myTurn() ? (game.pos.inCheck() ? 'You are in check!' : 'Your move') : bot().name + (Prefs.premoves ? ' is thinking. You can premove.' : ' is thinking');
    const over = phase === 'over';
    for (const [k, off] of Object.entries({ first: !n, prev: !n, next: view === null, last: view === null, cancel: over, hint: over || view !== null || planning(), resign: over })) $(`[data-a=${k}]`, el).disabled = off;
    const after = $('.after', el), done = over && after.hidden;
    $('.ingame', el).hidden = over; after.hidden = !over;
    if (done) Motion.run(after, [{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: Motion.SOFT });
    if (over) $('.ask', el).hidden = true;
  }

  // The list of moves. Rows are only rebuilt when the game changes; looking around just sends the pill to another move.
  function moveList(n) {
    const list = $('.moves', el), rows = $('.rows', list), pill = $('.mpill', list), count = game.moves.length;
    const key = [gameId, count, count && game.moves[count - 1].uci, result && result.code, classifying ? grades.left : 'h' + (Prefs.marks === 'live' ? heat.filter(r => r && r.kind).length : '')].join();
    if (rows.dataset.key !== key) {
      const grew = +rows.dataset.n === count - 1 && rows.dataset.g === String(gameId);
      Object.assign(rows.dataset, { key, n: count, g: gameId });
      rows.innerHTML = moveRows(game, n, classifying ? grades : Prefs.marks === 'live' ? heat : null) + (result ? `<div class="res">${Rate.badge(Ends.mark(result.end))}<b>${result.code.replace('1/2-1/2', '½–½').replace('-', '–')}</b> ${result.title} ${result.by}</div>` : '');
      if (grew) Motion.run($(`[data-ply="${count}"]`, rows), [{ transform: 'translateY(9px) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: Motion.SPRING });
    } else for (const b of $$('.mv[data-ply]', rows)) {
      const on = +b.dataset.ply === n;
      b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    }
    const on = $('.mv.on', rows), glide = Motion.on ? 'smooth' : 'auto';
    if (on && on.offsetWidth) {
      pill.classList.toggle('go', pill.classList.contains('on'));
      pill.style.cssText = `width:${on.offsetWidth}px;height:${on.offsetHeight}px;transform:translate(${on.parentNode.offsetLeft + on.offsetLeft}px,${on.parentNode.offsetTop + on.offsetTop}px)`;
    }
    pill.classList.toggle('on', !!(on && on.offsetWidth));
    if (view === null) list.scrollTo({ top: list.scrollHeight, behavior: glide });
    else list.scrollTo({ top: on ? on.parentNode.offsetTop - list.clientHeight / 2 : 0, behavior: glide });
  }

  function showResult() {
    const s = stats(), r = $('.result', el);
    r.innerHTML = `<div class="rcard" role="dialog" aria-label="Game over"><button type="button" class="x" data-a="review" aria-label="Close">${Art.icon('close')}</button>
      <div class="rtop"><div class="rface" data-who="${foe}" data-m="${resting()}">${Pok.svg(resting(), foe)}</div>${Rate.badge(result.lost ? Ends.role(result.end, human)[1] : result.won ? 'win' : 'draw')}</div><h2>${result.title}</h2><p>${result.by}</p>${prizes()}
      <dl>${[['You', s.w, result.won], ['Draws', s.d, !result.won && !result.lost], [bot().name, s.l, result.lost]].map(([k, v, hot]) => `<div><dt>${k}</dt><dd${hot ? ' class="new"' : ''}>${v}</dd></div>`).join('')}</dl>
      <button type="button" class="btn big" data-a="rematch">Rematch</button><div class="two"><button type="button" class="btn gem" data-a="classify">${Rate.badge('brilliant')}Classify</button><button type="button" class="btn light" data-a="new">New game</button></div></div>`;
    r.hidden = false;
    Sound.play('pop');
    if (result.won) setTimeout(() => { if (!r.hidden) Motion.confetti(r, 34); }, 160);
    if (result.rewards && result.rewards.length) setTimeout(() => { if (!r.hidden) Sound.play('unlock'); }, 520);
  }
  const prizes = () => result.rewards && result.rewards.length ? `<section class="prizes" aria-label="Rewards"><h3>Rewards:</h3>${result.rewards.map(r => `<button type="button" class="prize" data-a="reward" data-r="${r.id}"><i class="pz-ico">${Art.icon('gift')}</i><span><b>${r.name}</b><small>${r.what}</small></span><em>Unlocked</em></button>`).join('')}</section>` : '';
  function hideResult() {
    const r = $('.result', el);
    if (r.hidden) return;
    r.hidden = true;
    if (!Motion.on) return;
    // It is gone for everyone but the eye, which sees it drop away.
    r.classList.add('closing');
    Motion.run(r, [{ opacity: 1 }, { opacity: 0 }], { duration: 240 }); Motion.run(r.firstElementChild, [{ transform: 'none' }, { transform: 'translateY(60px) scale(.94)' }], { duration: 240, easing: Motion.GLIDE });
    setTimeout(() => r.classList.remove('closing'), 230);
  }

  function toSetup() {
    token++; gameId++;
    clearTimeout(premoveTimer);
    Store.drop('game');
    phase = 'setup'; foresee(); game = new CC.Game(); queue = []; view = null; result = null; plan = null; human = choice.colour === 'b' ? 8 : 0; foe = choice.bot; sit();
    tc = CLOCKS[0];
    hideResult(); hideBubble(); mood('idle'); $('.ask', el).hidden = true;
    grades = null; classifying = false; heat = []; shape();
    board.closePromo(); board.setArrows([]); board.mark(null); board.clearDrawings(); board.rate(null);
    board.flip(human === 8);
    render(); choose(foe);
  }

  function save() {
    if (!live()) return;
    const c = clocks.slice();
    if (tc[2] && game.moves.length - startPly >= 2) c[game.pos.turn >> 3] -= performance.now() - tickAt;
    Store.set('game', { start: game.start === CC.START ? undefined : game.start, moves: game.moves.map(m => m.uci), human, clock: tc[0], clocks: c, used: [...talk.used], startPly, bot: foe });
  }
  function restore() {
    const s = Store.get('game', null);
    if (!s || !Array.isArray(s.moves)) return false;
    let g; try { g = new CC.Game(s.start); } catch (e) { Store.drop('game'); return false; }
    for (const u of s.moves) if (!g.playUci(u)) { Store.drop('game'); return false; }
    if (g.status().over) { Store.drop('game'); return false; }
    foe = BOTS[s.bot] ? s.bot : 'pokpong'; sit();
    game = g; human = s.human ? 8 : 0; startPly = s.startPly || 0;
    tc = CLOCKS.find(c => c[0] === s.clock) || CLOCKS[0];
    clocks = (s.clocks || [0, 0]).map(x => Math.max(1000, x));
    talk = new PokTalk(s.used, null, bot().lines); phase = 'game'; gameId++;
    board.flip(human === 8);
    render(false);
    return true;
  }

  const act = {
    first: () => look(0), prev: () => look((view === null ? game.moves.length : view) - 1),
    next: () => look((view === null ? game.moves.length : view) + 1), last: () => look(null),
    flip: () => { board.flip(); side(); Sound.play('castle'); }, hint,
    resign: () => { if (Prefs.confirmResign) ask('resign'); else resign(); },
    cancel: () => { if (game.moves.slice(startPly).some(m => m.colour === human)) ask('cancel'); else cancelGame(); },
    yes: () => { const q = $('.ask', el); q.hidden = true; if (q.dataset.q === 'cancel') cancelGame(); else resign(); }, no: () => { $('.ask', el).hidden = true; },
    cancelpre: cancelPremoves, review: hideResult, new: toSetup, classify: openClassify, unclassify: closeClassify, highlight: () => highlight(),
    rematch: () => begin({ bot: foe, colour: human ? 'w' : 'b', clock: tc[0] }),
    // A reward leads straight to what it opened.
    reward: b => { const r = REWARDS.find(x => x.id === b.dataset.r); hideResult(); App.go('openings'); Openings.start(r.show, 'watch'); },
    start: () => begin(choice),
    // The whole game moves over to the Analysis page, with its marks if they are ready.
    analyze: () => { const o = { start: game.start, moves: game.moves.map(m => m.uci), flip: board.flipped, grades: grades && !grades.left ? grades : null, ply: view === null ? undefined : view }; hideResult(); Analysis.load(o); App.go('analysis'); },
    pgn: e => copyText(game.pgn({ Event: 'MoreChess game', Site: 'MoreChess', White: human ? bot().name : 'You', Black: human ? 'You' : bot().name, WhiteElo: human ? bot().elo : '?', BlackElo: human ? '?' : bot().elo, Result: result ? result.code : '*' }, result ? result.code : '*'), e)
  };

  function build(host) {
    const nav = ['first', 'prev', 'next', 'last'].map((k, i) => `<button type="button" class="ib" data-a="${k}" aria-label="${['First move', 'Previous move', 'Next move', 'Latest move'][i]}" data-tip="${['First move', 'Previous move', 'Next move', 'Latest move'][i]}">${Art.icon({ prev: 'stepb', next: 'stepf' }[k] || k)}</button>`).join('');
    host.innerHTML = `<div class="stage play"><h1 class="sr">Play</h1>
      <div class="bcol"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button>
        <div class="who bot"><div class="face" data-m="idle"></div><div class="id"><p><b></b> <span class="elo"></span></p><div class="taken"></div></div><div class="say" aria-live="polite"><div class="bubble" hidden></div></div><div class="clock" data-i="0" hidden></div></div>
        <div class="bhost"><div class="result" hidden></div></div>
        <div class="who you"><div class="face me">${Art.piece(1)}</div><div class="id"><p><b>You</b></p><div class="taken"></div></div><button type="button" class="prechip" data-a="cancelpre" aria-label="Cancel premoves" data-n="0" hidden></button><div class="clock" data-i="1" hidden></div></div>
      </div>
      <aside class="panel">
        <div class="setup"><fieldset><legend>Opponent</legend><div class="duel">${Object.entries(BOTS).map(([id, b]) => `<label data-bot="${id}"><input type="radio" name="rival" value="${id}"${choice.bot === id ? ' checked' : ''} aria-label="${b.name}, rated ${b.elo}"><span class="card"><b>${b.name}</b>${Art.elo(b.elo)}<i class="fig" data-who="${id}" data-m="idle">${Pok.svg('idle', id)}</i></span></label>`).join('')}</div></fieldset>
          <fieldset><legend>Your color</legend><div class="seg colours">${[['w', 'White', Art.piece(6)], ['r', 'Random', Art.piece(6) + Art.piece(14)], ['b', 'Black', Art.piece(14)]].map(([k, n, a]) => `<label><input type="radio" name="colour" value="${k}"${choice.colour === k ? ' checked' : ''}><span><i>${a}</i>${n}</span></label>`).join('')}</div></fieldset>
          <fieldset><legend>Clock</legend><div class="seg clocks">${CLOCKS.map(c => `<label><input type="radio" name="clock" value="${c[0]}"${choice.clock === c[0] ? ' checked' : ''}><span>${c[1]}</span></label>`).join('')}</div></fieldset>
          <label class="row onboard"><span><b>Classify on Board</b><small>Mark great moves and mistakes as they happen</small></span><input type="checkbox" role="switch" id="live-marks"></label>
          <button type="button" class="btn big" data-a="start" id="start-game">Play</button>
          <p class="small">Or just move a white piece to begin.</p></div>
        <div class="gamebox" hidden><p class="opname"></p><div class="moves" tabindex="0" aria-label="Moves"><i class="mpill"></i><div class="rows"></div></div><p class="status" role="status"></p><div class="verdict" role="status" hidden></div><div class="navrow">${nav}<button type="button" class="ib" data-a="flip" aria-label="Flip board" data-tip="Flip board">${Art.icon('flip')}</button></div>
          <div class="ingame"><div class="three"><button type="button" class="btn light" data-a="hint">${Art.icon('hint')}Hint</button><button type="button" class="btn light" data-a="cancel" aria-label="Cancel game">${Art.icon('close')}Cancel</button><button type="button" class="btn light" data-a="resign">${Art.icon('flag')}Resign</button></div>
            <div class="ask" hidden><p></p><div class="two"><button type="button" class="btn bad" data-a="yes"></button><button type="button" class="btn light" data-a="no">Keep playing</button></div></div></div>
          <div class="after" hidden><div class="classify"></div><div class="two"><button type="button" class="btn" data-a="rematch">${Art.icon('retry')}Rematch</button><button type="button" class="btn gem" data-a="classify">${Rate.badge('brilliant')}Classify</button><button type="button" class="btn light" data-a="unclassify">${Art.icon('check')}Done</button><button type="button" class="btn light" data-a="new">${Art.icon('plus')}New game</button><button type="button" class="btn light" data-a="analyze">${Art.icon('lens')}Analyze</button><button type="button" class="btn light" data-a="pgn">${Art.icon('copy')}Copy PGN</button></div></div></div>
      </aside></div>`;
    el = $('.stage', host);
    board = new Board($('.bhost', el), ctl, { label: 'Chess board. Use the arrow keys and Enter to move.' });
    Motion.segs(el);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'), m = e.target.closest('[data-ply]'), k = e.target.closest('[data-kind]');
      if (b && !b.disabled) act[b.dataset.a](b);
      else if (k && !k.disabled) highlight({ kind: k.dataset.kind, colour: +k.dataset.c });
      else if (m) look(+m.dataset.ply);
    });
    el.addEventListener('change', e => {
      if (e.target.id === 'live-marks') { const on = e.target.checked; setPref('marks', on ? 'live' : 'review'); Sound.play(on ? 'on' : 'off'); Settings.sync(); return; }
      if (e.target.name === 'rival') { choose(e.target.value); Pok.pulse($('.fig', e.target.parentNode), BOTS[e.target.value].wave); return; }
      if (e.target.name !== 'colour' && e.target.name !== 'clock') return;
      choice[e.target.name] = e.target.value; Store.set('choice', choice);
      if (phase === 'setup') { human = choice.colour === 'b' ? 8 : 0; board.flip(human === 8); side(); }
    });
    addEventListener('keydown', e => {
      if (!shown) return;
      const k = Board.navKey(e, board);
      if (k && phase !== 'setup') { e.preventDefault(); act[k](); }
      if (e.key === 'Escape' && !board.root.contains(e.target)) cancelPremoves();
    });
    // Right-click anywhere on the board column cancels, so a slightly missed click still works.
    $('.bcol', el).addEventListener('contextmenu', e => { if (queue.length && e.pointerType !== 'touch') { e.preventDefault(); cancelPremoves(); } });
    const lamp = () => { $('#live-marks').checked = Prefs.marks === 'live'; };
    addEventListener('prefs', e => { if (e.detail !== 'marks' && e.detail !== 'all') return; lamp(); if (phase === 'game') { if (Prefs.marks !== 'live') board.rate(null); else Stock.load(); side(); } else if (classifying) verdict(false); });
    lamp();
    addEventListener('prefs', e => { if (!/^(arrow|all)/.test(e.detail)) return; danger(); if (!Prefs.arrowTips) board.setArrows([]); if (classifying) verdict(false); });
    addEventListener('prefs', () => { if (phase === 'game' && !Prefs.premoves && queue.length) cancelPremoves(); if (!Prefs.chat) hideBubble(); });
    addEventListener('resize', () => { if (shown && phase !== 'setup') side(); });
    setInterval(tick, 100);
    if (!restore()) toSetup();
  }

  return {
    build,
    show() {
      shown = true;
      tickAt = performance.now();
      if (live()) { if (!myTurn()) botTurn(); else nextPremove(); }
      side();
    },
    // Leaving the page pauses the game: the clock stops and the bot waits.
    hide() {
      Match.close();
      if (live()) {
        if (tc[2] && game.moves.length - startPly >= 2) clocks[game.pos.turn >> 3] -= performance.now() - tickAt;
        tickAt = performance.now();
        token++; clearTimeout(premoveTimer); save();
      }
      shown = false;
    },
    // Back closes whatever lies on top first. A game in progress is kept, and waits.
    back() { if (classifying) closeClassify(); else if (phase === 'over') { $('.result', el).hidden ? toSetup() : hideResult(); } else return false; Sound.play('page'); return true; },
    begin, choose, get rival() { return choice.bot; }, // The move was already made, and heard, on the front page.
    firstMove(uci) { begin({ colour: 'w', clock: 'none', quiet: true }); const m = game.pos.fromUci(uci); if (m !== null) playHuman(m, true); },
    // For the automated checks in tests/.
    peek: () => ({ phase, human, foe, queue: queue.map(q => CC.name(q.from) + CC.name(q.to) + (q.promo ? CC.LETTERS[q.promo] : '')), fen: game.pos.fen(), moves: game.moves.map(m => m.san), result, view, used: talk ? [...talk.used] : [], clocks: clocks.slice(), board, game })
  };
})();
