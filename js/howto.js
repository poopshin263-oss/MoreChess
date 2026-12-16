/* How to Play: chess from zero, in small lessons with something to do in every one of them. Pokpong is the teacher.
   A lesson is a list of steps, and a step is a position (`fen`), what Pokpong says (`say`) and usually something to do (`do`):
     stars  collect every star in `at` with the white pieces; nobody moves in between
     tap    press the square in `at`
     move   play one of the moves in `at` ("e2e4 d2d4"); `*` is any legal move
     mate   any move that gives checkmate
   Without `do` there is only something to look at. `arr` and `sq` are drawn on the board, `first` is a move that is played before the learner's turn,
   `done` is what he says when it worked, `no` when it did not. */
const HOWTO = [
  { id: 'board', part: 0, pic: 6, name: 'The board', text: 'Sixty-four squares, two armies, one goal.', steps: [
    { fen: CC.START, say: 'Hi! I am Pokpong, and this is chess. You get sixteen pieces, I get sixteen pieces, and we take turns. **White always starts.**' },
    { fen: '8/8/8/8/8/8/8/8 w - - 0 1', do: 'tap', at: 'e4', sq: 'e1 e2 e3 e5 e6 e7 e8 a4 b4 c4 d4 f4 g4 h4', say: 'Every square has a name: first the letter, then the number. Where column **e** meets row **4** is the square **e4**. Press it!', done: 'That is e4, the most famous square in chess.', no: 'That one is called {sq}. Look where the two glowing lines meet.' },
    { fen: '8/8/8/8/8/8/8/8 w - - 0 1', do: 'tap', at: 'b7', say: 'Now without help. Find **b7**!', done: 'You can read a chess board. That was quick!', no: 'That is {sq}. Letters go from left to right, numbers from the bottom to the top.' },
    { fen: CC.START, sq: 'e1 e8', arr: 'e1-e8', say: 'And this is what it is all about: **the king**. Trap your friend’s king before yours gets trapped. How that works comes later. First, meet the pieces!' }] },
  { id: 'pawn', part: 1, pic: 1, name: 'The pawn', text: 'Walks forward, takes sideways.', steps: [
    { fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', do: 'stars', at: 'e4 e5 e6', say: 'A pawn walks **straight ahead, one square at a time**. Only on its very first move it may take **two steps**. Collect the stars!', done: 'Forward, always forward. A pawn never goes back.' },
    { fen: '8/8/4p3/5p2/4p3/3P4/8/8 w - - 0 1', do: 'stars', at: 'e4 f5 e6', say: 'But pawns **take diagonally**, one square to the front and to the side. Take all three black pawns.', done: 'Chomp, chomp, chomp. It walks straight and takes sideways.' },
    { fen: '8/8/8/4p3/4P3/8/8/8 w - - 0 1', arr: 'e4-e5', say: 'Because of that, two pawns nose to nose are **stuck**. Neither can take what is right in front of it.' }] },
  { id: 'rook', part: 1, pic: 4, name: 'The rook', text: 'Straight lines, as far as it likes.', steps: [
    { fen: '8/8/8/8/8/8/8/R7 w - - 0 1', do: 'stars', at: 'a6 f6 f2', say: 'The rook drives **in straight lines**: up, down, left, right, as far as it wants. Three stars, three moves!', done: 'Vroom! Rooks love empty roads.' },
    { fen: '8/8/8/1p6/8/1P6/8/1R3n2 w - - 0 1', do: 'stars', at: 'f1', say: 'It cannot jump over anybody. Its own pawn is in the way up there. But there is a knight at the end of the row. **Take it!**', done: 'You take a piece by moving onto its square. It leaves the board for good.' }] },
  { id: 'bishop', part: 1, pic: 3, name: 'The bishop', text: 'Slides along the diagonals.', steps: [
    { fen: '8/8/8/8/8/8/8/2B5 w - - 0 1', do: 'stars', at: 'g5 d8 a5', say: 'The bishop slides **diagonally**, as far as it wants. Get the stars!', done: 'Smooth. It is a slippery fellow.' },
    { fen: '8/8/8/8/3B4/8/8/8 w - - 0 1', sq: 'a1 b2 c3 e5 f6 g7 h8 a7 b6 c5 e3 f2 g1', say: 'Look at the colors. This bishop started on a dark square, and it will **stay on dark squares forever**. That is why you get two: one for each color.' }] },
  { id: 'queen', part: 1, pic: 5, name: 'The queen', text: 'The strongest piece of all.', steps: [
    { fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1', do: 'stars', at: 'd7 h3 b3', say: 'The queen is **a rook and a bishop in one**. Straight or diagonal, as far as she likes. Three moves are enough for these stars.', done: 'She can do almost everything. So look after her!' },
    { fen: '8/8/2p5/8/4p3/8/2Q3p1/8 w - - 0 1', do: 'stars', at: 'c6 e4 g2', say: 'Three pawns in her way. Take them all!', done: 'One queen, three pawns, no problem.' }] },
  { id: 'knight', part: 1, pic: 2, name: 'The knight', text: 'Jumps in the shape of an L.', steps: [
    { fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', sq: 'c6 e6 b5 f5 b3 f3 c2 e2', say: 'My favorite! The knight moves in the shape of an **L**: two squares in one direction, then one to the side. These eight squares are in reach.' },
    { fen: '8/8/8/8/8/8/8/1N6 w - - 0 1', do: 'stars', at: 'c3 e4 f6', say: 'Try it. Hop from star to star.', done: 'Giddy up! Did you see that it changes color with every hop?' },
    { fen: '8/8/8/8/2ppp3/2pNp3/2ppp3/8 w - - 0 1', do: 'stars', at: 'f4 g6 e7', say: 'And here is its superpower: it **jumps over everybody**. No wall can stop it.', done: 'Boing! Nobody else can do that.' }] },
  { id: 'king', part: 1, pic: 6, name: 'The king', text: 'One step, and never into danger.', steps: [
    { fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', do: 'stars', at: 'd2 c3 c4', say: 'The king walks **one step in any direction**. He is slow, but he is the most important piece of all.', done: 'Step by step. He is not in a hurry.' },
    { fen: '3r4/8/8/8/2K5/8/8/8 w - - 0 1', do: 'stars', at: 'b5 c6', sq: 'd1 d2 d3 d4 d5 d6 d7', say: 'He may **never step onto a square that is attacked**. The rook guards the whole glowing column. Get the stars without it.', done: 'Safe and sound. The board will not let you walk into danger.' }] },
  { id: 'worth', part: 2, pic: 13, name: 'Taking pieces', text: 'What everybody is worth.', steps: [
    { fen: '8/8/8/8/8/8/8/1PNBRQ2 w - - 0 1', say: 'Pieces have a value. **Pawn 1, knight 3, bishop 3, rook 5, queen 9.** The king has none, because without him the game is over.' },
    { fen: 'k2q4/8/8/8/p2R2n1/8/8/K7 w - - 0 1', do: 'move', at: 'd4d8', say: 'Your rook can take three different pieces. **Take the one that is worth the most!**', done: 'The queen! That was worth nine points.', no: 'That works, but something bigger is on offer.' },
    { fen: '4k3/8/2p5/3p4/8/8/3Q4/4K3 w - - 0 1', arr: 'd2-d5 c6-d5', say: 'Careful, though. The queen could take this pawn, but the other pawn would **take back**. Nine points for one is a bad trade, so always look who is guarding.' }] },
  { id: 'check', part: 2, pic: 14, name: 'Check', text: 'The king is attacked. Three ways out.', steps: [
    { fen: '4r1k1/8/8/1B6/8/8/3N4/4K3 w - - 0 1', arr: 'e8-e1', say: 'When somebody attacks a king, that is **check**. You have to do something about it right away. Nothing else counts.' },
    { fen: '4r1k1/8/8/1B6/8/8/3N4/4K3 w - - 0 1', do: 'move', at: '*', arr: 'e8-e1', say: 'There are three ways out: **run** with the king, **put something in between**, or **take the attacker**. Get out of check!', done: 'Out of danger! {how}', no: 'The king would still be attacked.' },
    { fen: '4r1k1/8/8/8/1B6/8/8/4K3 w - - 0 1', do: 'move', at: 'b4e7', say: 'This time **put your bishop in between**. Where does it block the rook?', done: 'Like closing a door. Brave bishop!', no: 'That gets you out of check too, but try to block with the bishop.' },
    { fen: '4r1k1/8/8/8/8/5N2/8/4KR2 w - - 0 1', sq: 'e5', do: 'move', at: 'f3e5', say: 'And a knight can block as well. **Jump in between!**', done: 'Boing, blocked.', no: 'That works too, but I want to see the knight jump.' }] },
  { id: 'mate', part: 2, pic: 6, name: 'Checkmate', text: 'This is how you win.', steps: [
    { fen: 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', arr: 'a8-g8', sq: 'f8 h8', say: 'The black king is in check. He cannot run, nobody can block, and nobody can take the rook. That is **checkmate**, and the game is over!' },
    { fen: '6k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1', do: 'mate', say: 'Your turn. **Give checkmate in one move.** His own pawns lock him in.', done: 'Checkmate! You just won a game of chess.', no: 'Not yet. Attack him on the last row, where he has no way out.' },
    { fen: '7k/8/5K2/6Q1/8/8/8/8 w - - 0 1', do: 'mate', say: 'King and queen work together. The queen goes **right in front of him**, and your king protects her.', done: 'Checkmate! He cannot take her, because your king is guarding.', no: 'Nearly. Put the queen next to him, on a square your king protects.' },
    { fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', sq: 'g8 g7 h7', say: 'Look out for this one! It is Black’s turn. He is **not in check, but he cannot move** at all. That is **stalemate**, and it is a draw. What a pity!' }] },
  { id: 'castle', part: 2, pic: 4, name: 'Castling', text: 'Two pieces move at once.', steps: [
    { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', do: 'move', at: 'e1g1', arr: 'e1-g1', say: 'Once in a game the king may move **two squares towards a rook**, and the rook hops over him. Move your king to **g1**!', done: 'That is short castling. The king is safe in the corner.', no: 'Move the king two squares to the right, onto g1.' },
    { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', do: 'move', at: 'e1c1', arr: 'e1-c1', say: 'It works on the other side too. Move the king to **c1**.', done: 'That is long castling. The rook lands right in the middle.', no: 'Move the king two squares to the left, onto c1.' },
    { fen: '4kr2/8/8/8/8/8/8/4K2R w K - 0 1', arr: 'f8-f1', sq: 'f1', say: 'It only works if **king and rook have not moved yet**, if **nothing stands between them**, and if the king is not in check and does not cross an attacked square. Here the rook guards f1, so no castling.' }] },
  { id: 'passant', part: 2, pic: 9, name: 'En passant', text: 'The strangest rule in chess.', steps: [
    { fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', first: 'd7d5', do: 'move', at: 'e5d6', arr: 'e5-d6', say: 'My pawn just took two steps to sneak past yours. Not so fast! You may take it **as if it had only taken one step**. Move diagonally to **d6**.', done: 'En passant! It is French and means “in passing”.', no: 'Take it on d6, diagonally, behind my pawn.' },
    { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1', say: 'You have to do it **right away**. If you play something else first, the chance is gone.' }] },
  { id: 'promote', part: 2, pic: 5, name: 'Promotion', text: 'A pawn can become a queen.', steps: [
    { fen: '8/1P6/8/8/8/4k3/8/6K1 w - - 0 1', do: 'move', at: 'b7b8q b7b8r b7b8b b7b8n', say: 'When a pawn reaches the **last row**, it turns into another piece. You choose! Push it.', done: 'From the smallest piece to one of the big ones. Nearly everybody takes a queen.', no: 'Push the pawn to the last row.' }] },
  { id: 'start', part: 3, pic: 1, name: 'A good start', text: 'Center, pieces, castle.', steps: [
    { fen: CC.START, do: 'move', at: 'e2e4 d2d4', sq: 'd4 e4 d5 e5', say: 'First idea: **take the center**. Pieces in the middle can go everywhere. Push a pawn two steps into the glowing squares.', done: 'A great first move. It opens the way for your bishop and your queen too.', no: 'Push the king’s pawn or the queen’s pawn two steps.' },
    { fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', do: 'move', at: 'g1f3 b1c3 f1c4 f1b5', say: 'Second idea: **bring out your pieces**. Knights and bishops first. One move for each, and no strolling around!', done: 'One helper is out. Three more are waiting.', no: 'Better bring out a knight or a bishop, towards the middle.' },
    { fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', do: 'move', at: 'e1g1', say: 'Third idea: **castle early**. Your king does not like the middle of the board when the lines open. You are ready. Go!', done: 'Home sweet home. Now the rook can play as well.', no: 'Castle! Move the king two squares to the right.' },
    { fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2', arr: 'h5-e5 h5-f7', say: 'And **do not bring the queen out too early**. It looks scary, but everybody will chase her, and you lose time. (I still do it sometimes. Do not tell anyone.)' }] },
  { id: 'think', part: 3, pic: 2, name: 'Before every move', text: 'Three questions that win games.', steps: [
    { fen: '4k2r/ppp2ppp/3p4/2b1p2n/4P3/2N5/PPP1BPPP/R3K2R w KQk - 0 1', do: 'move', at: 'e2h5', say: 'Question one: **is anything free?** One black piece is guarded by nobody. Find it and take it!', done: 'A whole knight for nothing. Always look for free pieces.', no: 'Look for a piece that nobody protects. Maybe at the edge?' },
    { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', do: 'mate', say: 'Question two: **can I give a check?** Checks are strong, and sometimes one of them ends the game. Find it!', done: 'Checkmate in four moves! It is called the scholar’s mate. Now you know it, nobody can do it to you.', no: 'Queen and bishop both look at the same pawn. Which one?' },
    { fen: 'rnbqkbnr/ppp2ppp/8/3pp3/4P1Q1/8/PPPP1PPP/RNB1KBNR w KQkq - 0 3', do: 'move', at: 'g4g7 g4f3 g4d1 g4e2 g4g3 g4h5 g4h4 g4g5 g4f5 g4h3', avoid: 'g4g7 g4g5 g4f5 g4h4 g4h3', arr: 'c8-g4', say: 'Question three: **what does the other one want?** My bishop looks at your queen! Bring her to a safe square.', done: 'Safe! Ask this every time, and you will lose far fewer pieces.', no: 'She is still in danger. Find a square where nobody can take her.' },
    { fen: CC.START, say: 'That is everything you need. **You can play chess now!** You will lose games, and so do I, all the time. Just play another one. Shall we?' }] }
];

const Howto = (() => {
  const PARTS = ['Hello, chess!', 'How the pieces move', 'The rules', 'Good habits'];
  let host, el, board, at = -1, step = 0, pos, left, done = false, busy = false, run = 0, slips = 0, drawn = null;
  const saved = () => Store.get('howto', {});
  const S = () => HOWTO[at].steps[step];
  const bold = t => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  // Lessons may have boards without kings, where everything a piece can do is allowed.
  const all = () => { const king = pos.b.some((p, i) => !(i & 0x88) && p === (6 | pos.turn)); return king ? pos.legal() : pos.pseudo(); };

  const ctl = {
    touch() { return false; },
    pick: s => !busy && !done && S().do && S().do !== 'tap' && !!pos.b[s] && (pos.b[s] & 8) === pos.turn,
    targets: s => { const seen = new Set(); return all().filter(m => CC.from(m) === s && !seen.has(CC.to(m)) && seen.add(CC.to(m))).map(m => ({ to: CC.to(m), cap: !!pos.b[CC.to(m)] })); },
    wantsPromo: (f, t) => all().some(m => CC.from(m) === f && CC.to(m) === t && CC.promo(m)),
    drop(f, t, promo) {
      if (busy || done) return false;
      if ((pos.b[f] & 7) === 6 && pos.b[t] === (4 | pos.turn)) t = t > f ? f + 2 : f - 2;
      const m = all().find(x => CC.from(x) === f && CC.to(x) === t && CC.promo(x) === (CC.promo(x) ? promo || 5 : 0));
      if (m === undefined) { if (pos.b.includes(6) && pos.inCheck()) { board.alarm(pos.kings[0], 0); teach(S().no || '', 'bad'); } return false; }
      play(m);
      return true;
    }
  };
  const show = (m, animate) => board.set(pos.b, { last: m === undefined ? null : [CC.from(m), CC.to(m)], check: pos.b.includes(6 | pos.turn) && pos.inCheck() ? pos.kings[pos.turn >> 3] : null }, animate);

  async function play(m) {
    const s = S(), mine = run, u = CC.uci(m), taken = pos.b[CC.to(m)] || CC.flags(m) & CC.EP, kind = pos.b[CC.from(m)] & 7, castled = kind === 6 && Math.abs(CC.from(m) - CC.to(m)) === 2;
    const turn = pos.turn, fen = s.do === 'stars' ? null : pos.fen();
    pos.make(m); board.setArrows([]);
    if (s.do === 'stars') {
      // Nobody answers here: the same side moves again.
      pos.turn = turn; pos.ep = -1;
      show(m); Sound.play(taken ? 'capture' : 'move', board.lag);
      const i = left.indexOf(CC.to(m));
      if (i >= 0) { left.splice(i, 1); collect(CC.to(m)); }
      if (!left.length) { win(); return; }
      // A pawn that walked past its star has to start again.
      if (kind === 1 && !all().length) { busy = true; teach('It cannot get any further. Try once more!', 'bad'); await sleep(1100); if (mine === run) go(step); }
      return;
    }
    show(m);
    const ok = s.do === 'mate' ? pos.inCheck() && !pos.legal().length : (s.at === '*' || s.at.split(' ').includes(u)) && !(s.avoid || '').split(' ').includes(u);
    Sound.play(castled ? 'castle' : CC.promo(m) ? 'promote' : taken ? 'capture' : 'move', board.lag);
    if (ok) { win(taken ? 'You took the attacker.' : kind === 6 ? 'You ran away.' : 'You put something in between.'); return; }
    busy = true; slips++;
    Sound.play('wrong', board.lag + 120); board.mark(CC.to(m), 'bad'); teach(s.no || 'Not quite. Try once more!', 'bad');
    await sleep(1300);
    if (mine !== run) return;
    pos = new CC.Chess(fen); busy = false; board.mark(null); show(); arrows(); marks();
  }
  function win(how) {
    done = true;
    Sound.play('right', board.lag + 120);
    teach((S().done || 'Well done!').replace('{how}', how || ''), 'good'); buttons();
    Pok.mood($('.teacher .face', el), 'joy');
  }
  function collect(s) {
    const n = $(`.hw-star[data-s="${s}"]`, board.root);
    if (!n) return;
    n.classList.add('got'); Sound.play('twinkle', board.lag);
    setTimeout(() => n.remove(), Motion.on ? 620 : 0);
  }
  function stars() {
    $$('.hw-star', board.root).forEach(n => n.remove());
    for (const s of left) {
      const n = document.createElement('i'), [x, y] = board.xy(s);
      n.className = 'hw-star'; n.dataset.s = s; n.style.left = x * 12.5 + '%'; n.style.top = y * 12.5 + '%';
      // A star under a piece that can be taken would not be seen, so there it is a ring in the corner of the square.
      n.classList.toggle('man', !!pos.b[s]); n.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4.500l4.700 9.700 10.700 1.500-7.800 7.500 1.900 10.600L20 28.700l-9.500 5.100 1.900-10.600-7.800-7.500 10.700-1.500z"/></svg>';
      board.fxEl.append(n);
    }
  }
  const marks = () => { board.mark(null); if (S().sq) for (const q of S().sq.split(' ')) board.mark(CC.square(q), 'tip'); };
  const arrows = () => board.setArrows(S().arr ? S().arr.split(' ').map(a => { const [f, t] = a.split('-'); return { from: CC.square(f), to: CC.square(t), col: S().do ? 'violet' : 'coral' }; }) : []);
  function teach(text, kind) {
    const b = $('.teacher .tsay', el);
    b.className = 'tsay ' + (kind || ''); void b.offsetWidth; b.classList.add('pop'); b.innerHTML = `<p>${bold(text)}</p>`;
    const f = $('.teacher .face', el); Pok.talk(f, 600 + text.length * 14);
    if (kind === 'bad') Pok.mood(f, 'pout'); else if (kind !== 'good') Pok.mood(f, 'idle');
  }
  function buttons() {
    const s = S(), end = step === HOWTO[at].steps.length - 1, free = !s.do || done;
    const n = $('[data-a=next]', el); n.disabled = !free; n.innerHTML = end ? at === HOWTO.length - 1 ? 'Finish' : 'Next lesson' : 'Next' + Art.icon('next');
    $('[data-a=help]', el).hidden = free || s.do === 'stars';
    $('[data-a=again]', el).hidden = !s.do;
    $('.dots', el).innerHTML = HOWTO[at].steps.map((_, i) => `<i class="${i < step || (i === step && free) ? 'full' : ''}${i === step ? ' now' : ''}"></i>`).join('');
  }
  async function go(n) {
    const mine = ++run;
    step = n; done = false; busy = false;
    const s = S();
    pos = new CC.Chess(s.fen); left = s.do === 'stars' ? s.at.split(' ').map(CC.square) : [];
    board.closePromo(); board.clearDrawings(); board.select(null);
    show(undefined, n > 0 ? undefined : false); stars();
    if (s.first) {
      busy = true; board.setArrows([]); board.mark(null); teach('Watch my pawn.'); buttons();
      await sleep(Motion.on ? 900 : 500); if (mine !== run) return;
      const m = pos.fromUci(s.first); pos.make(m); show(m); Sound.play('move', board.lag);
      await sleep(Motion.on ? 600 : 100); if (mine !== run) return; busy = false;
    }
    arrows(); marks(); teach(s.say); buttons();
  }
  function forward() {
    if (step < HOWTO[at].steps.length - 1) { Sound.play('tick'); go(step + 1); return; }
    const all2 = saved(), news = !all2[HOWTO[at].id];
    all2[HOWTO[at].id] = 1; Store.set('howto', all2);
    if (news) Motion.confetti($('.bhost', el), 26);
    Sound.play('solved');
    const last = at === HOWTO.length - 1;
    setTimeout(() => Motion.swap(host, 1, () => last ? list(true) : open(at + 1)), news && Motion.on ? 650 : 0);
  }
  function help() {
    const s = S(), u = s.do === 'mate' ? pos.legal().map(m => { pos.make(m); const x = pos.inCheck() && !pos.legal().length; pos.undo(); return x ? CC.uci(m) : ''; }).find(Boolean) : s.do === 'tap' ? null : (s.at === '*' ? CC.uci(pos.legal()[0]) : s.at.split(' ').find(x => !(s.avoid || '').split(' ').includes(x)));
    if (s.do === 'tap') { board.mark(CC.square(s.at), 'tip'); return; }
    Sound.play('pop'); board.setArrows([{ from: CC.square(u.slice(0, 2)), to: CC.square(u.slice(2, 4)), col: 'gold' }]);
  }

  function open(i) {
    at = i; if (board) { board.destroy(); board = null; }
    const L = HOWTO[at];
    host.innerHTML = `<div class="stage lesson howto"><div class="bcol"><div class="lbar"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button><span>Lesson ${at + 1} of ${HOWTO.length}</span></div><div class="bhost"></div></div>
      <aside class="panel"><div class="pad"><h1>${L.name}</h1><div class="dots" aria-hidden="true"></div>
      <div class="teacher"><div class="face" data-m="idle">${Pok.svg('idle')}</div><div class="tsay" role="status"></div></div>
      <button type="button" class="btn big" data-a="next"></button><div class="two"><button type="button" class="btn light" data-a="help">${Art.icon('hint')}Show me</button><button type="button" class="btn light" data-a="again">${Art.icon('retry')}Try again</button></div></div></aside></div>`;
    el = $('.stage', host);
    board = new Board($('.bhost', el), ctl, { label: `${L.name}. Use the arrow keys and Enter to move.` });
    board.root.addEventListener('click', e => {
      const s = S(); if (s.do !== 'tap' || done) return;
      const q = board.at(e); if (q === null || q === undefined || q < 0) return;
      board.mark(null);
      if (CC.name(q) === s.at) { board.mark(q, 'good'); win(); } else { marks(); board.mark(q, 'bad'); Sound.play('wrong'); teach(s.no.replace('{sq}', CC.name(q)), 'bad'); }
    });
    go(0);
  }

  function list(finished) {
    run++; at = -1; if (board) { board.destroy(); board = null; }
    const s = saved(), n = HOWTO.filter(l => s[l.id]).length, next = HOWTO.findIndex(l => !s[l.id]), key = JSON.stringify(s) + !!finished;
    if (drawn === key && $('.howlist', host)) return;
    drawn = key;
    host.innerHTML = `<div class="wrap howlist"><button type="button" class="back" data-back>${Art.icon('prev')}<span>Back</span></button>
      <header class="welcome"><div class="face" data-m="${n === HOWTO.length ? 'star' : 'joy'}">${Pok.svg(n === HOWTO.length ? 'star' : 'joy')}</div><div><h1>${n === HOWTO.length ? 'You can play chess!' : 'How to play chess'}</h1><p>${n === HOWTO.length ? 'You finished every lesson. Come back whenever you want to look something up.' : 'Never played before? Perfect. Pokpong shows you every piece and every rule, and you try everything yourself. It takes about fifteen minutes.'}</p>
        <div class="acts">${n === HOWTO.length ? '<button type="button" class="btn sun big" data-go="play">Play Pokpong</button><button type="button" class="btn ghost big" data-go="puzzles">Start the story</button>' : `<button type="button" class="btn sun big" data-l="${next}">${n ? 'Go on with ' + HOWTO[next].name.toLowerCase() : 'Start from zero'}</button>`}</div></div></header>
      ${PARTS.map((p, k) => `<h2>${p}</h2><ul>${HOWTO.map((l, i) => l.part === k ? `<li><button type="button" class="hw-card${i === next ? ' now' : ''}" data-l="${i}"><i class="hw-pic">${Art.piece(l.pic)}</i><span><b>${l.name}</b><small>${l.text}</small></span>${s[l.id] ? `<i class="hw-ok" aria-label="Done">${Art.icon('check')}</i>` : ''}</button></li>` : '').join('')}</ul>`).join('')}</div>`;
    if (finished && n === HOWTO.length) Motion.confetti($('.welcome', host), 46);
  }

  return {
    build(h) {
      host = h;
      h.addEventListener('click', e => {
        const l = e.target.closest('[data-l]'), a = e.target.closest('[data-a]');
        if (l) { Motion.swap(host, 1, () => open(+l.dataset.l)); Sound.play('page'); }
        else if (a && !a.disabled) ({ next: forward, help, again: () => { Sound.play('tick'); go(step); } })[a.dataset.a]();
      });
      list();
    },
    show() { if (at < 0) list(); }, hide() {},
    back() { if (at < 0) return false; Motion.swap(host, -1, () => list()); Sound.play('page'); return true; },
    open, peek: () => ({ at, step, done, busy, left: left && left.map(CC.name), id: at < 0 ? null : HOWTO[at].id, board })
  };
})();
