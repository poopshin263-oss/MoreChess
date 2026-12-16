/* The scripts of the opening videos, one for every opening in data.js. video.js plays them.

   `tone` two colours for the stage, `hero` the piece on the title card, `mood` the host's face on the thumbnail, `hook` the line under the title,
   `ideas` the three things to remember, `beats` the video itself. A beat is a chapter title (plain text), or
     [ caption, stage directions, what the host says, his face ] (Pokpong hosts most videos, Hobbes the systems and half of the gambits, see video.js)
   Captions mark key words with **stars**. Directions run one after another, separated by spaces:
     e4  Nxd4  O-O      play a move (checked by the rules, so a wrong one stops the script)
     back:3             take three moves back, like rewinding
     run:Nf3,Nf6,c4     play many moves in a hurry, like fast forward
     arr:c6-e5:sky      an arrow until the caption changes: coral attacks, sky and leaf protect or help, violet plans, gold points
     beam:b4-e1:coral   a running line, for pins and long diagonals
     sq:d4,e5:gold      light up squares
     ghost:g1-f3        show a move that could come, without playing it
     there:g1-f3        the same piece, already standing there
     emo:e5:sweat       the piece wakes up and acts, see acts.js
     rate:f7:great      the rating of the move that just landed there, see rate.js
     act:e5:tremble     a small performance by a piece
     cam:d4,e5:1.5      move the camera closer; cam:0 goes back
     stamp:Hello!       big letters slammed on the board, spaces written as _
     quiz:4             four seconds to think
     +0.5               wait */
const LESSONS = {
  scotch: {
    tone: ['#2f7df6', '#13255f'], hero: 2, mood: 'joy', hook: 'Kick the door open on move three',
    ideas: ['Open the center with d4', 'Bring pieces out with threats', 'Castle, then aim at the king'],
    beats: [
      'Say hello to the center',
      ['White starts with **e4**. One pawn steps forward and two doors open: one for the bishop, one for the queen.', 'e4 act:e4:hop arr:f1-c4:violet arr:d1-h5:violet', 'I love doors.', 'joy'],
      ['Black answers with **e5**. Both players want the four squares in the middle.', 'e5 sq:d4,e4,d5,e5:gold', '', 'think'],
      ['**Nf3** brings out a knight and attacks the e5 pawn. One move, two jobs.', 'Nf3 arr:f3-e5:coral emo:e5:sweat act:e5:tremble', 'Run, little pawn!', 'wow'],
      ['Black guards it with **Nc6**. A new piece comes out, so this is a useful way to defend.', 'Nc6 arr:c6-e5:sky emo:e5:shield', '', 'idle'],
      'Kick the door open',
      ['And here it is: **d4!** The Scotch does not wait. It opens the center on move three.', 'cam:d4,e5:1.45 d4 stamp:The_Scotch! arr:d4-e5:coral', 'No knocking?', 'wow'],
      ['Black nearly always takes: **exd4**. If Black ignores it, White can win the e5 pawn.', 'exd4 emo:d4:sword cam:0', '', 'pout'],
      ['The knight takes back. On **d4** it looks at eight squares at once.', 'Nxd4 sq:b3,b5,c2,c6,e2,e6,f3,f5:leaf act:d4:spin', 'Eight! I counted twice.', 'joy'],
      'Both sides get going',
      ['Black hits back with **Nf6**. It develops a knight and attacks **e4**.', 'Nf6 arr:f6-e4:coral emo:e4:sweat', '', 'think'],
      ['Your turn! Which move guards e4 **and** brings out a new piece?', 'sq:e4:coral quiz:4', 'Hmm. Is it a horse?', 'think'],
      ['**Nc3!** The second knight protects e4, and two white pieces are out.', 'Nc3 arr:c3-e4:leaf emo:e4:love', 'It WAS a horse!', 'joy'],
      ['**Bb4** pins that knight. It cannot move, because the king is standing right behind it.', 'cam:c3,d2:1.35 Bb4 beam:b4-e1:coral emo:c3:lock act:c3:tremble', '', 'wow'],
      ['White trades first: **Nxc6**. Black takes back and now has two pawns on one file. They cannot protect each other.', 'cam:0 Nxc6 bxc6 sq:c6,c7:coral', 'Pawn sandwich.', 'smirk'],
      ['**Bd3** guards e4 again and clears the last square between king and rook.', 'Bd3 arr:d3-e4:leaf sq:f1,g1:leaf emo:e1:spy', '', 'idle'],
      ['Black strikes in the center with **d5**. White takes, Black takes back, and the middle is balanced.', 'd5 arr:d5-e4:coral +0.6 exd5 cxd5', '', 'think'],
      ['**Castle!** King safe, pieces out, lines open. That is a successful opening.', 'O-O stamp:Castled! emo:g1:cool', 'Home sweet home.', 'joy'],
      'What now?',
      ['Aim at the black king. **Bg5** would pin the knight on f6 to the queen.', 'ghost:c1-g5 beam:g5-d8:coral emo:f6:lock', 'Pins everywhere!', 'smirk'],
      ['The queen likes **f3**. From there she looks at f6 and d5 together.', 'ghost:d1-f3 arr:f3-f6:violet arr:f3-d5:violet', '', 'idle'],
      ['Rewind! What if Black trades knights on d4 right away?', 'back:10 Nxd4 +0.3 Qxd4', 'I would do that.', 'think'],
      ['The white **queen** rules the middle, and the black knight that could have chased her is gone.', 'act:d4:spin emo:d4:crown sq:d4:gold', 'Okay, I will not do that.', 'pout']
    ]
  },

  'open-sicilian': {
    tone: ['#ff7a3d', '#6a1b2d'], hero: 1, mood: 'wow', hook: 'Two armies, two plans, one race',
    ideas: ['Open the center with d4', 'Be3, f3 and Qd2 build a wall', 'Castle long and run the g-pawn'],
    beats: [
      'A fight from move one',
      ['White begins with **e4** and hopes for a quick attack.', 'e4 act:e4:hop sq:d5,f5:gold', '', 'idle'],
      ['Black plays **c5**. This is the Sicilian. The pawn does not copy White, it guards **d4** from the side.', 'c5 arr:c5-d4:coral emo:c5:cool', 'Sneaky pawn.', 'smirk'],
      ['**Nf3** develops a knight and gets ready to open the center anyway.', 'Nf3 arr:f3-d4:leaf', '', 'idle'],
      ['**d6** keeps white pieces off e5 and opens a road for the bishop on c8.', 'd6 arr:d6-e5:coral arr:c8-g4:violet', 'Door duty.', 'think'],
      'Open it up',
      ['Now **d4!** This push is what makes it an **Open** Sicilian.', 'cam:d4,c5:1.4 d4 stamp:Open! arr:c5-d4:coral', 'Here we go!', 'wow'],
      ['Black takes: **cxd4**. A side pawn for a center pawn. Black is happy about that trade.', 'cxd4 emo:d4:note act:d4:dance', '', 'pout'],
      ['White is happy too. **Nxd4** puts a strong knight in the middle.', 'Nxd4 cam:0 act:d4:hop emo:d4:star', '', 'joy'],
      ['Count the pieces in play. White has a knight out and open roads for both bishops. Black has nobody out yet.', 'arr:f1-b5:violet arr:c1-g5:violet emo:b8:sleep emo:g8:sleep', 'Wake up, horses!', 'joy'],
      ['Black wakes up with **Nf6** and attacks the pawn on e4.', 'Nf6 arr:f6-e4:coral emo:e4:sweat', '', 'wow'],
      ['**Nc3** guards it. Both white knights stand beautifully.', 'Nc3 arr:c3-e4:leaf emo:e4:love', '', 'idle'],
      'The most famous little move',
      ['**a6!** This is the Najdorf. One tiny step keeps white pieces off **b5** and prepares more pawn moves.', 'cam:a6,b5:1.45 a6 arr:a6-b5:coral sq:b5:coral', 'That is a move?', 'think'],
      ['White answers **Be3**. It supports the knight and gets out of the way of castling.', 'cam:0 Be3 arr:e3-d4:leaf', '', 'idle'],
      ['**e5** kicks the knight on d4.', 'e5 arr:e5-d4:coral emo:d4:bang act:d4:tremble', 'Rude!', 'pout'],
      ['Where should the knight go? Four squares are glowing. One keeps it safe **and** out of the way of your other pieces.', 'sq:b3,f3,f5,e2:gold quiz:5', 'Forward! Always forward!', 'think'],
      ['**Nb3** is the usual choice. Nothing can chase it there quickly, and your f-pawn stays free to move.', 'Nb3 emo:b3:cool', '', 'joy'],
      ['Black develops with **Be6** and watches d5.', 'Be6 arr:e6-d5:sky', '', 'think'],
      ['**f3** makes e4 as hard as rock. This setup is called the **English Attack**.', 'f3 arr:f3-e4:leaf emo:e4:shield stamp:Solid!', 'Fancy.', 'smirk'],
      'The race',
      ['The plan is easy to remember. The queen goes to **d2**, then the king castles **long**.', 'ghost:d1-d2 ghost:e1-c1 ghost:a1-d1', '', 'idle'],
      ['Then the pawns run: **g4** and **h4**, straight at the other side.', 'ghost:g2-g4 ghost:h2-h4 arr:g4-g6:coral arr:h4-h6:coral', 'Go, little guys, go!', 'joy'],
      ['If Black castles short, the kings sit on opposite sides. Then speed decides, so do not stop to pick flowers.', 'sq:c1:leaf sq:g8:coral emo:h7:sweat emo:g7:sweat', 'But they were nice flowers.', 'sad']
    ]
  },

  scandinavian: {
    tone: ['#12a5a0', '#0c3550'], hero: 5, mood: 'smirk', hook: 'Say no to e4 on move one',
    ideas: ['Answer e4 with d5 at once', 'Bring the bishop out before e6', 'Keep the queen safe on a5'],
    beats: [
      'Say no at once',
      ['You have the black pieces today, so the board is turned around. White opens with **e4**.', 'e4', '', 'idle'],
      ['Do not wait. Play **d5!** Your pawn walks right up to White’s pawn and says hello.', 'd5 arr:d5-e4:coral stamp:Hello!', 'My favorite. I play this!', 'smirk'],
      ['White nearly always takes: **exd5**.', 'exd5', '', 'pout'],
      ['You take back with the queen: **Qxd5**. She comes out early, and in this opening that is fine.', 'Qxd5 act:d5:spin emo:d5:crown', 'Good morning, your majesty.', 'joy'],
      'The queen goes for a walk',
      ['**Nc3** brings out a knight and attacks her. She cannot stay.', 'Nc3 arr:c3-d5:coral emo:d5:sweat', '', 'wow'],
      ['Where to? Three squares are popular. One of them is safe **and** annoys White.', 'sq:a5,d6,d8:gold quiz:5', 'I know this one!', 'think'],
      ['**Qa5!** From here she stares down the long line to the white king.', 'Qa5 beam:a5-e1:coral emo:a5:spy', 'Boo.', 'smirk'],
      ['White takes the center with **d4**. Look what that did: the line is open, so the knight on c3 is now **pinned**.', 'd4 beam:a5-e1:coral emo:c3:lock act:c3:tremble', 'Stuck!', 'joy'],
      'Everybody out',
      ['Play **Nf6**. The knight keeps an eye on e4 and d5.', 'Nf6 arr:f6-e4:sky arr:f6-d5:sky', '', 'idle'],
      ['White develops with **Nf3**. You play **c6**, a small move with two jobs.', 'Nf3 +0.3 c6', '', 'think'],
      ['It covers **b5** and **d5**, and it opens a way home for your queen.', 'arr:c6-b5:sky arr:c6-d5:sky arr:a5-d8:violet emo:a5:love', 'Always know the way home.', 'joy'],
      ['White points a bishop at **f7**, the softest square near your king.', 'Bc4 beam:c4-f7:coral emo:f7:sweat', '', 'wow'],
      ['Stay calm. First bring out your own bishop: **Bf5!**', 'cam:f5,e6:1.35 Bf5 act:f5:hop emo:f5:cool', '', 'smirk'],
      ['Why now? Because your next pawn move would lock it in. **Bishop first, pawn second.**', 'arr:e7-e6:violet sq:c8,d7,e6:gold', 'Bishop, then door.', 'think'],
      ['White castles, and now you close the door with **e6**. The bishop on c4 stares at a wall.', 'cam:0 O-O +0.3 e6 arr:c4-e6:coral emo:c4:dizzy', 'Knock knock. Nope.', 'joy'],
      'Your plan',
      ['Finish the job: knight to **d7**, bishop to **e7**, then castle.', 'ghost:b8-d7 ghost:f8-e7 ghost:e8-g8 ghost:h8-f8', '', 'idle'],
      ['No weak pawns, no sleeping pieces. That is why this opening is a great first answer to e4.', 'act:f5:hop act:f6:hop act:a5:spin sq:c6,e6:leaf', 'Easy to learn. Like me!', 'smirk'],
      ['One warning. Rewind to the queen. What if she gives check on **e5** instead?', 'back:9 Qe5+', 'Check is always good. Right?', 'joy'],
      ['White just blocks with **Be2**. Next the knight jumps to f3 with an attack, and your queen has to run again.', 'Be2 ghost:g1-f3 arr:f3-e5:coral emo:e5:sweat', 'Not always good.', 'pout']
    ]
  },

  italian: {
    tone: ['#22a565', '#0d3b3a'], hero: 3, mood: 'idle', hook: 'The quiet opening with a loud trick',
    ideas: ['Point the bishop at f7', 'Guard e4 with c3 and d3', 'Castle first, attack later'],
    beats: [
      'Four hundred years old',
      ['People have played the Italian Game for more than 400 years. It starts in the middle: **e4**, **e5**.', 'e4 +0.2 e5', 'Even older than my grandpa!', 'wow'],
      ['The knights come out. White attacks e5, Black defends it.', 'Nf3 arr:f3-e5:coral +0.4 Nc6 arr:c6-e5:sky', '', 'idle'],
      ['**Bc4** is the Italian move. The bishop looks straight at **f7**.', 'Bc4 act:c4:hop beam:c4-f7:coral emo:f7:target', 'Why f7?', 'think'],
      ['Because at the start, every other black pawn is guarded by a piece. **f7** has only the king.', 'cam:f7,g7:1.5 sq:f7:coral arr:e8-f7:sky act:f7:tremble', 'Poor f7.', 'sad'],
      ['Black gives the same answer: **Bc5**, looking at f2.', 'cam:0 Bc5 beam:c5-f2:coral', 'Copycat!', 'pout'],
      'Slow and strong',
      ['**c3** looks modest, but it has a dream: a big center with **d4**.', 'c3 arr:c3-d4:leaf ghost:d2-d4', '', 'idle'],
      ['Black develops with **Nf6** and attacks e4.', 'Nf6 arr:f6-e4:coral emo:e4:sweat', '', 'wow'],
      ['Should you rush or stay calm? Find the quiet move that guards **e4**.', 'sq:e4:coral quiz:4', 'Quiet? Me? Never.', 'think'],
      ['**d3.** Calm and solid. This slow version is called the **Giuoco Pianissimo**, Italian for a very quiet game.', 'd3 arr:d3-e4:leaf emo:e4:shield', 'Shhh.', 'smirk'],
      ['Black plays the same kind of move, **d6**. Nobody is in a hurry.', 'd6 arr:d6-e5:sky', '', 'idle'],
      ['Both kings castle. Safe, safe. Now the real game begins.', 'O-O emo:g1:cool act:g1:hop +0.3 O-O emo:g8:cool act:g8:hop', 'Nice houses.', 'joy'],
      'Where do the pieces go?',
      ['The rook slides to **e1**. Then the queenside knight takes the scenic route: **d2**, **f1**, **g3**.', 'ghost:f1-e1 ghost:b1-d2 ghost:d2-f1 ghost:f1-g3', 'Are we there yet?', 'smirk'],
      ['On g3 it stands next to your king and can jump to **f5**.', 'there:b1-g3 arr:g3-f5:violet sq:f5:gold', '', 'idle'],
      ['When everything is ready, push **d4** and open the center on your terms.', 'ghost:d3-d4 arr:c3-d4:leaf stamp:Then_d4!', '', 'joy'],
      'The loud trick',
      ['Now rewind. If Black plays **Nf6** earlier, White can jump in with **Ng5**. Two pieces hit f7!', 'back:7 Nf6 +0.2 Ng5 arr:g5-f7:coral arr:c4-f7:coral emo:f7:sweat', 'Now it gets loud!', 'wow'],
      ['Black blocks with d5, White takes, and Black takes back. It looks fine. It is not.', 'd5 +0.1 exd5 +0.1 Nxd5 rate:d5:mistake', '', 'think'],
      ['**Nxf7!** A great sacrifice: the knight attacks the queen and the rook at once, and the king has to come out.', 'cam:f7,e8:1.35 Nxf7 rate:f7:great arr:f7-d8:coral arr:f7-h8:coral act:e8:tremble', 'That is really its name?', 'joy'],
      ['Yes, it is called the **Fried Liver Attack**. With Black, play Na5 instead of taking that pawn and you will be fine.', 'cam:0 back:2 Na5 arr:a5-c4:coral emo:c4:sweat', 'I am hungry now.', 'smirk']
    ]
  },

  'ruy-lopez': {
    tone: ['#c1356f', '#3b1350'], hero: 3, mood: 'think', hook: 'Do not hit the pawn, bother its bodyguard',
    ideas: ['Pressure the knight on c6', 'Castle early, then Re1', 'Build d4 with the help of c3'],
    beats: [
      'A priest and a bishop',
      ['In **1561** a Spanish priest named Ruy López wrote a book about chess. This opening carries his name.', 'e4 +0.3 e5', 'A book! With pictures?', 'wow'],
      ['The start is familiar. White attacks e5, Black defends it with the knight.', 'Nf3 arr:f3-e5:coral +0.4 Nc6 arr:c6-e5:sky', '', 'idle'],
      ['Now **Bb5**. White does not hit the pawn. White bothers its **bodyguard**.', 'Bb5 arr:b5-c6:coral emo:c6:sweat act:b5:lunge-c6', 'Leave him alone!', 'pout'],
      ['Black asks a question with **a6**: stay or go?', 'a6 arr:a6-b5:coral emo:b5:hush', '', 'smirk'],
      'Can White just win a pawn?',
      ['Let us try it. Take the bodyguard, then take the pawn.', 'Bxc6 +0.1 dxc6 +0.1 Nxe5 emo:e5:star', 'Free pawn!', 'joy'],
      ['But **Qd4!** hits the knight and the pawn on e4 together. Black gets the pawn back.', 'Qd4 arr:d4-e5:coral arr:d4-e4:coral act:e5:tremble', 'Nothing is free.', 'sad'],
      ['So White keeps the pressure instead and steps back to **a4**.', 'back:4 Ba4 beam:a4-e8:coral', '', 'idle'],
      'Cheeky castling',
      ['**Nf6** attacks the pawn on e4, and nobody is guarding it.', 'Nf6 arr:f6-e4:coral emo:e4:sweat', '', 'wow'],
      ['White has a cheeky answer that does not guard the pawn at all. Can you guess it?', 'quiz:4 ', 'Offer a sandwich?', 'think'],
      ['**Castle!** If Black grabs e4, the e-file opens and the white rook comes to **e1**. White usually gets the pawn back.', 'O-O emo:g1:cool ghost:f1-e1 arr:e1-e4:violet', 'Cheeky. I like it.', 'smirk'],
      ['Black stays sensible with **Be7** and gets ready to castle too.', 'Be7 sq:f8,g8:leaf', '', 'idle'],
      ['**Re1** makes it official. Now e4 really is protected.', 'Re1 arr:e1-e4:leaf emo:e4:love', '', 'joy'],
      ['Black finally chases the bishop with **b5**, and it drops back to **b3**.', 'b5 arr:b5-a4:coral +0.4 Bb3 beam:b3-f7:coral', 'Look at that line!', 'wow'],
      ['That diagonal is worth gold. It points at **f7** again.', 'sq:f7:coral act:f7:tremble emo:b3:spy', '', 'smirk'],
      ['Black props up e5 with **d6**.', 'd6 arr:d6-e5:sky', '', 'idle'],
      ['**c3** has two jobs. It prepares d4, and it makes a hiding place for the bishop on **c2**.', 'c3 arr:c3-d4:leaf ghost:b3-c2', 'Every bishop needs a couch.', 'joy'],
      'The plan',
      ['Many players add **h3** first, so that no bishop can land on g4 and pin the knight.', 'ghost:h2-h3 arr:h3-g4:leaf sq:g4:coral', 'No parking.', 'smirk'],
      ['Then comes **d4**, and the middle of the board is yours.', 'ghost:d2-d4 sq:d4,e4:leaf stamp:Big_center!', '', 'wow'],
      ['The last knight walks **d2**, **f1**, **g3** and joins the party on the king’s side.', 'ghost:b1-d2 ghost:d2-f1 ghost:f1-g3', 'The scenic route again!', 'joy']
    ]
  },

  'queens-gambit': {
    tone: ['#8a4dff', '#2a1161'], hero: 5, mood: 'wow', hook: 'The pawn that is not really free',
    ideas: ['Offer the c-pawn to win the center', 'Pin the knight with Bg5', 'Put a rook on the c-file'],
    beats: [
      'An offer',
      ['White starts with **d4**. The queen is already standing behind this pawn.', 'd4 arr:d1-d4:leaf act:d4:hop', '', 'idle'],
      ['Black takes an equal share of the center: **d5**.', 'd5 sq:d4,d5:gold', '', 'think'],
      ['And now **c4**. White puts a pawn where Black can simply take it. That is the gambit.', 'c4 arr:d5-c4:coral stamp:Gambit! emo:c4:gift', 'FREE PAWN?!', 'wow'],
      'Is it free?',
      ['Let us be greedy. Black takes, and after **e3** tries to keep the pawn with **b5**.', 'dxc4 +0.1 e3 +0.1 b5 arr:b5-c4:sky', 'Mine, all mine.', 'smirk'],
      ['White pokes the chain with **a4**. Black holds on with c6, and White opens the side.', 'a4 arr:a4-b5:coral +0.2 c6 +0.1 axb5 +0.1 cxb5 rate:b5:blunder', '', 'think'],
      ['Now look at the corner. One queen move decides the game. Do you see it?', 'sq:a8:coral quiz:5', 'The corner looks fine to me.', 'think'],
      ['**Qf3!** She attacks the rook on a8, and it cannot get away. Black must give up a piece.', 'Qf3 rate:f3:great beam:f3-a8:coral act:a8:tremble emo:a8:sweat', 'I take it back.', 'sad'],
      'So Black says no, thank you',
      ['Rewind. Most players decline with **e6**. The d5 pawn now stands like a rock.', 'back:8 e6 arr:e6-d5:sky emo:d5:shield', 'Very polite.', 'idle'],
      ['There is a price. The bishop on **c8** is locked in behind its own pawns.', 'emo:c8:sleep sq:b7,d7,e6:coral', 'Good night, bishop.', 'pout'],
      ['**Nc3** adds pressure to d5. **Nf6** guards it again.', 'Nc3 arr:c3-d5:coral +0.3 Nf6 arr:f6-d5:sky', '', 'think'],
      ['Count it. White attacks d5 **twice**. Black protects it **three** times.', 'arr:c4-d5:coral arr:c3-d5:coral arr:e6-d5:sky arr:f6-d5:sky arr:d8-d5:sky', 'Two, three, carry the one.', 'think'],
      ['So White bothers one of the guards. **Bg5** pins the knight to the queen.', 'Bg5 beam:g5-d8:coral emo:f6:lock act:f6:tremble', 'Sneaky!', 'joy'],
      ['Black breaks the pin with **Be7**. The bishop steps in between.', 'Be7 emo:e7:shield', '', 'idle'],
      ['**e3** opens the road for the other bishop. Notice the order: the first one left **before** the door closed.', 'e3 arr:f1-d3:violet emo:g5:cool', 'Bishop, then door!', 'joy'],
      ['Black castles, and **Nf3** completes a healthy setup.', 'O-O +0.2 Nf3 act:f3:hop', '', 'idle'],
      'Your plan',
      ['Bishop to **d3**, castle, and put a rook on **c1**.', 'ghost:f1-d3 ghost:e1-g1 ghost:h1-f1 ghost:a1-c1', '', 'smirk'],
      ['Black develops with **Nbd7**. Now trade pawns on d5: the c-file opens, and the rook has work to do.', 'Nbd7 +0.2 cxd5 +0.1 exd5 ghost:a1-c1 arr:c1-c7:violet', 'Good morning, rook.', 'joy'],
      ['The bishop on d3 looks at **h7**, right next to the black king. Keep that in mind.', 'there:f1-d3 arr:d3-h7:coral emo:h7:sweat', 'I will remember that.', 'smirk']
    ]
  },

  london: {
    tone: ['#4a6fa5', '#16213e'], hero: 3, mood: 'joy', hook: 'One setup for almost everything',
    ideas: ['Bishop to f4 before e3', 'Build the pyramid c3, d4, e3', 'Jump to e5 and aim at h7'],
    beats: [
      'One plan for every game',
      ['Do you want a setup you can play against almost anything? Meet the London. It starts with **d4**.', 'd4 act:d4:hop', 'Ooh, the London. It’s a good opening :)', 'joy'],
      ['Black answers **d5**. It could be something else, and you would do the same thing anyway.', 'd5', '', 'idle'],
      ['**Bf4** first! The bishop leaves the house before the pawns close the door.', 'Bf4 emo:f4:cool sq:e3:gold', 'Bishop, then door!', 'smirk'],
      ['Black develops with **Nf6**.', 'Nf6 arr:f6-e4:sky', '', 'think'],
      ['Now **e3**. The door is shut, but nobody is trapped inside. The other bishop is free too.', 'e3 arr:e3-d4:leaf arr:f1-d3:violet', '', 'idle'],
      'Build the pyramid',
      ['Black pokes the center with **c5**.', 'c5 arr:c5-d4:coral emo:d4:sweat', '', 'wow'],
      ['Which pawn move makes d4 unbreakable?', 'sq:d4:gold quiz:4', 'Think like an Egyptian.', 'think'],
      ['**c3!** Three pawns, one pyramid. Take one away, and another is ready to take back.', 'c3 sq:c3,d4,e3:leaf stamp:Pyramid! act:d4:grow', 'I knew it!', 'joy'],
      ['Black adds pressure with **Nc6**. The pyramid does not care.', 'Nc6 arr:c6-d4:coral arr:c3-d4:leaf arr:e3-d4:leaf', 'Not a scratch.', 'smirk'],
      ['Your knight goes to **d2**, because a pawn is already sitting on c3.', 'Nd2 arr:d2-f3:violet arr:d2-e4:violet', '', 'idle'],
      ['Black opens a diagonal with **e6**. The other knight comes to **f3** and watches **e5**.', 'e6 +0.2 Ngf3 arr:f3-e5:leaf sq:e5:gold', '', 'idle'],
      'To take or not to take',
      ['**Bd6** offers a trade of bishops. Should you grab it?', 'Bd6 arr:d6-f4:coral emo:d6:spy quiz:4', 'Grab! Always grab!', 'joy'],
      ['No hurry. **Bg3** lets Black decide, and here is why that is clever.', 'Bg3 emo:g3:cool', 'Oh.', 'think'],
      ['If Black takes on g3, the h-pawn takes back, and your rook gets a free road down to **h7**.', 'Bxg3 +0.1 hxg3 arr:h1-h7:coral act:h1:hop stamp:Open_road!', 'Beep beep!', 'wow'],
      'Your plan',
      ['So Black often leaves it alone. Now play **Bd3** and jump to **e5**.', 'back:2 ghost:f1-d3 ghost:f3-e5 arr:d3-h7:coral', '', 'smirk'],
      ['Castle, and your pieces all look the same way: at the black king.', 'ghost:e1-g1 ghost:h1-f1 emo:h7:sweat', 'Everybody smile!', 'joy'],
      ['Watch out for one thing. When the bishop leaves c1, the pawn on **b2** is alone. Black likes **Qb6**.', 'ghost:d8-b6 arr:b6-b2:coral emo:b2:sweat', 'Queens love snacks.', 'wow'],
      ['Meet it with **Qb3**. The queens look at each other, and b2 is safe.', 'there:d8-b6 ghost:d1-b3 arr:b3-b2:leaf emo:b2:love', 'Staring contest!', 'smirk']
    ]
  },

  'caro-kann': {
    tone: ['#5b7c3a', '#1f2f1a'], hero: 3, mood: 'pout', hook: 'Small move, big wall',
    ideas: ['c6 first, then d5', 'Bishop out before e6', 'Give it a hole on h7'],
    beats: [
      'A shy little move',
      ['You play Black. White opens with **e4**.', 'e4', '', 'idle'],
      ['**c6** looks shy. But this pawn is getting ready to support its friend on **d5**.', 'c6 arr:c6-d5:sky', 'That is it?', 'think'],
      ['White takes the whole center with **d4**. You strike at once: **d5!**', 'd4 sq:d4,e4:coral +0.5 d5 arr:d5-e4:coral stamp:My_turn!', 'There it is!', 'wow'],
      ['If White takes, a pawn takes back, and your center stays full of pawns. That is the point of c6.', 'arr:e4-d5:coral arr:c6-d5:sky act:c6:hop', 'Shy but strong.', 'smirk'],
      'Free the bishop',
      ['White guards e4 with **Nc3**. You trade: **dxe4**, and the knight takes back.', 'Nc3 +0.1 dxe4 +0.1 Nxe4', '', 'idle'],
      ['Now the move that makes players fall in love with this opening. Do you see it?', 'sq:c8:gold quiz:4', 'Is it a hug?', 'think'],
      ['**Bf5!** The bishop jumps out with an attack. In many openings it stays locked in. Here it is free.', 'Bf5 arr:f5-e4:coral act:f5:spin emo:f5:cool', 'Freedom!', 'joy'],
      ['The knight hops to **g3** and attacks your bishop. No problem: **Bg6**.', 'Ng3 arr:g3-f5:coral +0.4 Bg6 emo:g6:love', '', 'idle'],
      'Danger on the side',
      ['Careful! White plays **h4** and wants **h5** next. Your bishop would have no square left.', 'cam:g6,h6:1.45 h4 ghost:h4-h5 arr:h5-g6:coral emo:g6:sweat act:g6:tremble', 'Trapped bishop alarm!', 'wow'],
      ['One small pawn move gives it a way out. Which one?', 'sq:g6:coral quiz:4', 'Doors. Think of doors.', 'think'],
      ['**h6!** Now there is a cozy hole on **h7**, and the bishop can slip inside.', 'h6 ghost:g6-h7 sq:h7:leaf', 'Bishop cave!', 'joy'],
      ['White develops with **Nf3** and would love to jump to **e5**, where the knight attacks your bishop again.', 'cam:0 Nf3 ghost:f3-e5 arr:e5-g6:coral', '', 'think'],
      ['So you play **Nd7** and cover e5. That jump is off the menu.', 'Nd7 arr:d7-e5:sky emo:d7:shield', 'Kitchen closed.', 'smirk'],
      'Your plan',
      ['Next come **Ngf6**, **e6** and **Qc7**. Every piece has a simple square.', 'ghost:g8-f6 ghost:e7-e6 ghost:d8-c7', '', 'idle'],
      ['You have no weak pawns, so trades are good for you. Solid pawns win many endings.', 'sq:a7,b7,c6,e7,f7,g7:leaf act:c6:dance', 'Slow and steady.', 'joy'],
      'The trap everyone should know',
      ['Rewind to the knight on e4. Say you play **Nd7** first, and White answers with the odd-looking **Qe2**.', 'back:7 Nd7 +0.2 Qe2 emo:e2:hush', 'Silly queen.', 'smirk'],
      ['If you now play **Ngf6** without thinking...', 'Ngf6 rate:f6:blunder', 'Looks good to me.', 'joy'],
      ['**Nd6 is checkmate!** The e7 pawn cannot take, because it is pinned to the king by the queen.', 'cam:d6,e8:1.4 Nd6# rate:d6:great beam:e2-e8:coral emo:e7:lock', 'OUCH.', 'wow'],
      ['So look twice when a queen does something strange. Play **e6** there and you are completely safe.', 'cam:0 back:2 e6 emo:e8:shield', 'Trust nobody. Got it.', 'think']
    ]
  },

  'kings-indian': {
    tone: ['#e0a020', '#5a1d12'], hero: 6, mood: 'smirk', hook: 'Let them build it, then knock it down',
    ideas: ['Bishop on g7, king castled', 'Let White have the center', 'Strike with e5, then push f5'],
    beats: [
      'Patience',
      ['You play Black against **d4**. Instead of a pawn, you send a knight: **Nf6**. It stops e4 for now.', 'd4 +0.3 Nf6 arr:f6-e4:sky', '', 'idle'],
      ['White grabs more space with **c4**. You quietly play **g6**.', 'c4 +0.4 g6 act:g6:hop', 'Very quiet. Too quiet.', 'think'],
      ['That pawn opened a garage for your bishop. White plays Nc3, and **Bg7** drives in.', 'Nc3 +0.2 Bg7 emo:g7:cool', 'Vroom.', 'joy'],
      ['It stands on the **longest diagonal** of the board. Your own knight blocks it for now, but not forever.', 'sq:a1,b2,c3,d4,e5,f6,h8:gold act:g7:grow', 'The bishop is waiting.', 'smirk'],
      'Let them have it',
      ['White takes everything: **e4**. Three pawns in a row.', 'e4 sq:c4,d4,e4:coral arr:d4-d5:coral arr:e4-e5:coral stamp:So_big!', 'They have ALL the squares!', 'wow'],
      ['Do not panic. **d6** stops the pawn from running to e5.', 'd6 arr:d6-e5:sky', 'Not panicking.', 'sad'],
      ['White develops with **Nf3**. You **castle**. Your king now sits behind a wall of pawns and a bishop.', 'Nf3 +0.2 O-O emo:g8:cool sq:f7,g6,h7:leaf', 'Snug.', 'joy'],
      ['White prepares to castle with **Be2**. Everything is ready.', 'Be2 sq:f1,g1:leaf', '', 'idle'],
      'Knock knock',
      ['Time to hit back at the big center. Which pawn do you push?', 'sq:d4,e4:coral quiz:4', 'All of them?', 'think'],
      ['**e5!** Right at the heart of it.', 'cam:d4,e5:1.4 e5 arr:e5-d4:coral emo:e5:sword act:e5:hop stamp:Strike!', 'YES.', 'wow'],
      ['Can White win this pawn? Let us check. White takes, trades queens, and grabs it.', 'cam:0 dxe5 dxe5 Qxd8 Rxd8 Nxe5 emo:e5:star', 'Oh no, our pawn!', 'sad'],
      ['But **Nxe4!** The knight gets out of the way and your bishop wakes up.', 'Nxe4 arr:e4-c3:coral beam:g7-e5:coral emo:g7:bang', 'The garage opens!', 'wow'],
      ['White takes the knight, you take on e5. Count the pieces: everything came back.', 'Nxe4 +0.1 Bxe5 act:e5:spin', 'Phew.', 'joy'],
      'The big attack',
      ['So White usually keeps the center closed with **d5**.', 'back:8 d5 sq:d5,e4:gold arr:d5-c6:sky arr:d5-e6:sky emo:d5:lock', '', 'think'],
      ['Now you know where to play: on the **king’s side**. The knight steps away, and **f5** comes crashing in.', 'ghost:f6-h5 ghost:f7-f5 arr:f5-e4:coral', 'CHARGE!', 'joy'],
      ['Then more pawns follow: **f4** and **g5**. Your own king stays calm behind the bishop.', 'there:f6-h5 ghost:f7-f5 ghost:f5-f4 ghost:g6-g5 emo:g8:cool act:g7:hop', 'Go go go!', 'wow'],
      ['White runs on the other side with **c5**. It is a race, and that is the fun of this opening.', 'ghost:c4-c5 arr:c5-d6:coral emo:d6:sweat', 'I love races.', 'smirk']
    ]
  },

  'fried-liver': {
    tone: ['#ff5a3c', '#5c1030'], hero: 2, mood: 'joy', hook: 'Two against one on f7',
    ideas: ['Aim the bishop and the knight at f7', 'If the knight takes on d5, jump in', 'With Black, play Na5 instead'],
    beats: [
      'The weakest pawn',
      ['White starts like in the Italian Game: the pawn, the knight, then the bishop.', 'e4 +0.1 e5 +0.1 Nf3 +0.1 Nc6 +0.1 Bc4 beam:c4-f7:coral', 'I know this one!', 'joy'],
      ['The bishop looks at **f7**. Only the king protects that pawn.', 'cam:f7,g7:1.45 emo:f7:target arr:e8-f7:sky act:f7:tremble', 'Poor f7. Again.', 'sad'],
      ['Black attacks e4 with **Nf6**. A good move. But now the knight stands in front of the queen, and she cannot watch **g5** any more.', 'cam:0 Nf6 arr:f6-e4:coral sq:g5:gold', '', 'think'],
      ['**Ng5!** Two white pieces aim at f7, and only the king defends it.', 'Ng5 arr:g5-f7:coral arr:c4-f7:coral emo:f7:sweat', 'Two against one!', 'wow'],
      'The trick',
      ['Black blocks the bishop with **d5**, and White takes. So far, everybody played well.', 'd5 arr:d5-c4:coral +0.4 exd5', '', 'idle'],
      ['Now Black has to choose. Taking back with the knight looks natural. Is it safe?', 'arr:f6-d5:violet quiz:5', 'Of course I take it.', 'smirk'],
      ['**Nxd5** is the mistake that thousands of players have made.', 'Nxd5 rate:d5:mistake', 'Oh. I am one of the thousands.', 'sad'],
      ['**Nxf7!** A great sacrifice, and the most famous trap in the book. The knight forks the queen and the rook, so the king has to come out.', 'cam:f7,e7:1.3 Nxf7 rate:f7:great arr:f7-d8:coral arr:f7-h8:coral', 'FORK!', 'joy'],
      ['The king takes, and **Qf3+** gives check. The queen also looks at the knight on d5.', 'cam:0 Kxf7 +0.2 Qf3+ arr:f3-f7:coral arr:f3-d5:coral arr:c4-d5:coral', '', 'wow'],
      ['To keep that knight, the king must walk to **e6**, right into the middle of the board.', 'Ke6 emo:e6:sweat act:e6:tremble', 'It is cold out here.', 'sad'],
      ['**Nc3** brings one more attacker. The black knight is pinned: behind it stands the king.', 'Nc3 beam:c4-e6:coral arr:c3-d5:coral emo:d5:lock act:d5:tremble', '', 'smirk'],
      ['White gave a knight for a pawn. In return, the black king has no home. Castle, push **d4** and open the lines.', 'ghost:e1-g1 ghost:h1-f1 ghost:d2-d4 sq:e6:coral', 'Somebody give him a blanket.', 'joy'],
      'What if Black knows it?',
      ['Rewind. The safe answer is **Na5!** The knight chases the bishop instead of grabbing the pawn.', 'back:6 Na5 arr:a5-c4:coral emo:c4:sweat', 'Clever horse.', 'think'],
      ['White checks with **Bb5+**, Black blocks with **c6**, and they trade pawns.', 'Bb5+ +0.2 c6 +0.1 dxc6 +0.1 bxc6 arr:c6-b5:coral', '', 'idle'],
      ['The bishop steps back. White is a pawn ahead, and Black gets active pieces for it. That is a fair fight.', 'Be2 sq:c4,c5,d6:sky emo:e2:shield', 'So learn both sides!', 'smirk']
    ]
  },

  vienna: {
    tone: ['#d9488b', '#3c0f4a'], hero: 2, mood: 'smirk', hook: 'Knight first, surprise second',
    ideas: ['Nc3 first keeps the f-pawn free', 'Push f4 and attack e5', 'Castle and use the f-file'],
    beats: [
      'A quiet start',
      ['The game begins like many others: **e4**, **e5**.', 'e4 +0.2 e5', 'I have seen this before.', 'idle'],
      ['**Nc3.** Not the usual knight! It protects e4, and it keeps a secret.', 'Nc3 arr:c3-e4:leaf emo:c3:hush', 'What secret?', 'think'],
      ['Look at the pawn on **f2**. With a knight on f3 it would be stuck. Here it is free to run.', 'sq:f3:gold ghost:f2-f4', 'Run, little pawn!', 'joy'],
      ['Black develops with **Nf6**, the most popular answer.', 'Nf6 arr:f6-e4:coral', '', 'idle'],
      'The Vienna Gambit',
      ['**f4!** White attacks e5 and wants to open a road for the rook.', 'cam:e5,f4:1.4 f4 stamp:Vienna! act:f4:hop arr:f4-e5:coral', 'There it goes!', 'wow'],
      ['Black to move. Should Black simply take the pawn?', 'arr:e5-f4:violet emo:f4:gift quiz:4', 'Free pawn. Obviously.', 'smirk'],
      ['No! After **exf4** White pushes **e5**, and the black knight has nowhere good to go.', 'cam:0 exf4 rate:f4:mistake +0.2 e5 arr:e5-f6:coral emo:f6:sweat', 'Not obviously.', 'sad'],
      ['It walks all the way home. White has more space and faster pieces. Black has a pawn and a headache.', 'Ng8 +0.2 Nf3 ghost:d2-d4 emo:g8:sleep', 'Good night, horse.', 'pout'],
      'The best answer',
      ['Rewind. Black should hit back in the center: **d5!**', 'back:4 d5 arr:d5-e4:coral emo:d5:sword', '', 'think'],
      ['White takes on e5, and the black knight jumps into the middle.', 'fxe5 +0.3 Nxe4 emo:e4:cool', 'Nice parking spot.', 'smirk'],
      ['Careful! The black queen wants to give check on **h4**. Develop with **Nf3** and that door is shut.', 'ghost:d8-h4 arr:h4-e1:coral +1.2 Nf3 arr:f3-h4:leaf', 'No queens, please.', 'wow'],
      ['Black gets ready to castle. White supports the center with **d4**.', 'Be7 +0.3 d4 arr:d4-e5:leaf', '', 'idle'],
      ['Black castles. Your bishop comes to **d3** and asks the knight to leave.', 'O-O +0.2 Bd3 arr:d3-e4:coral', 'It says please.', 'joy'],
      ['Black holds the knight with **f5**. Look closely! White can do something special here.', 'f5 arr:f5-e4:sky sq:f6:gold quiz:4', 'Special? Is it my birthday?', 'think'],
      ['**En passant!** The pawn takes in passing, as if f5 had stopped on f6.', 'exf6 act:f6:hop emo:f6:star', 'That still feels like magic.', 'wow'],
      ['Black takes back, and White **castles**. The rook stands on the half-open f-file.', 'Bxf6 +0.2 O-O emo:g1:cool sq:f1,f2:leaf', '', 'joy'],
      'Your plan',
      ['Black often trades knights on **c3**. Then your center is strong and every piece has an open line.', 'Nxc3 +0.2 bxc3 sq:c3,d4:leaf arr:d3-h7:coral emo:h7:sweat act:h7:tremble', 'h7 never gets a break.', 'smirk']
    ]
  },

  'kings-gambit': {
    tone: ['#f0962a', '#571420'], hero: 6, mood: 'wow', hook: 'Give a pawn, get a storm',
    ideas: ['f4 offers a pawn for the center', 'Nf3 stops the check on h4', 'Castle and use the f-file'],
    beats: [
      'A gift on move two',
      ['Players have loved this opening for more than **400 years**. It starts with two normal pawns.', 'e4 +0.2 e5', 'Older than my grandma!', 'wow'],
      ['**f4!** White offers a pawn on move two.', 'f4 emo:f4:gift stamp:A_gift! arr:e5-f4:coral', 'For me?', 'joy'],
      ['Why? If the pawn on e5 takes, it leaves the center. Then the center belongs to White.', 'exf4 sq:d4,e4:leaf ghost:d2-d4', 'Aha. A sneaky gift.', 'think'],
      ['One danger first. The white king has an open window, and the black queen can use it.', 'ghost:d8-h4 arr:h4-e1:coral emo:e1:sweat', 'Close the window!', 'wow'],
      ['**Nf3** closes it. The knight comes out and guards **h4**.', 'Nf3 arr:f3-h4:leaf emo:f3:shield', '', 'joy'],
      'Can Black keep the pawn?',
      ['Black can hold on with **g5**. Then the game gets wild.', 'g5 arr:g5-f4:sky', 'Wild is my middle name.', 'smirk'],
      ['White attacks the chain with **h4**, and Black pushes past.', 'h4 arr:h4-g5:coral +0.3 g4 arr:g4-f3:coral emo:f3:sweat', '', 'idle'],
      ['The knight jumps to **e5**. It looks at **f7** and **g4**, and the bishop wants to join.', 'Ne5 arr:e5-f7:coral arr:e5-g4:coral ghost:f1-c4 emo:f7:target', 'f7 should move house.', 'joy'],
      ['Both kings feel the wind now. Fun to play, but you have to know what you are doing.', 'emo:e1:dizzy emo:e8:dizzy', 'I never know. Still fun!', 'smirk'],
      'The calm answer',
      ['Rewind. Strong players often give the pawn back with **d5** to free their pieces.', 'back:4 d5 arr:d5-e4:coral', '', 'think'],
      ['White takes, and Black develops with **Nf6** instead of taking back at once.', 'exd5 +0.3 Nf6 arr:f6-d5:coral', '', 'idle'],
      ['**Bc4** guards the pawn on d5. Black takes it, and bishop and knight look at each other.', 'Bc4 arr:c4-d5:leaf +0.5 Nxd5', 'Staring contest!', 'joy'],
      ['White **castles**. The rook wakes up on the f-file.', 'O-O emo:g1:cool act:f1:hop +0.2 Be7', '', 'smirk'],
      ['Which pawn move builds the center **and** lets a piece look at f4?', 'sq:f4:gold quiz:4', 'One move, two jobs. My favorite.', 'think'],
      ['**d4!** Now the bishop on c1 sees the pawn on f4.', 'd4 arr:c1-f4:coral', '', 'joy'],
      ['Black castles. White takes the knight, because it was guarding f4. The queen takes back.', 'O-O +0.1 Bxd5 +0.1 Qxd5', 'Bye, bodyguard.', 'wow'],
      ['And the pawn comes home: **Bxf4**. The bishop also attacks **c7**.', 'Bxf4 arr:f4-c7:coral emo:f4:star', 'We got the gift back!', 'joy'],
      'Your plan',
      ['Bring the knight to **c3** with an attack on the queen. Then put a rook on **e1**.', 'ghost:b1-c3 arr:c3-d5:coral ghost:f1-e1', '', 'idle'],
      ['The King’s Gambit is not the safest opening. It may be the most fun.', 'act:f1:hop act:f4:hop act:f3:hop emo:g1:crown', 'Fun beats safe!', 'joy']
    ]
  },

  english: {
    tone: ['#3aa0a8', '#1b2a5e'], hero: 3, mood: 'think', hook: 'Fight for the center from the side',
    ideas: ['c4 and Nc3 watch d5', 'Put the bishop on g2', 'Rook to c1, knight to c5'],
    beats: [
      'Start from the side',
      ['Not every game starts in the middle. **c4** takes aim at **d5** from the side.', 'c4 act:c4:hop arr:c4-d5:coral', 'Sneaky.', 'smirk'],
      ['Black takes space with **e5**. White does not mind.', 'e5 arr:e5-d4:coral', '', 'idle'],
      ['Does it look familiar? It is a **Sicilian with the colors swapped**, and White has an extra move.', 'sq:c4,e5:gold emo:c4:hush', 'Upside down chess!', 'wow'],
      ['**Nc3** puts a second eye on d5. Black develops too.', 'Nc3 arr:c3-d5:coral arr:c4-d5:coral +0.3 Nf6', '', 'idle'],
      ['The other knights come out. White attacks e5, and Black protects it.', 'Nf3 arr:f3-e5:coral +0.3 Nc6 arr:c6-e5:sky', 'Everybody awake?', 'joy'],
      'The best bishop on the board',
      ['Where does the bishop on f1 belong? Find the pawn move that gives it the longest road.', 'sq:f1:gold quiz:4', 'A road? Is there traffic?', 'think'],
      ['**g3!** From **g2** the bishop will look all the way to the other corner.', 'g3 ghost:f1-g2 sq:f3,e4,d5,c6,b7,a8:gold', 'Only one knight in the way.', 'smirk'],
      ['Black opens the center with **d5**. You trade a side pawn for a center pawn.', 'd5 +0.3 cxd5 +0.1 Nxd5 emo:c3:note', 'Good trade!', 'joy'],
      ['**Bg2.** The knight on f3 hides a surprise. When it moves, the bishop hits **d5**.', 'Bg2 arr:g2-d5:violet emo:d5:sweat', 'Peekaboo.', 'smirk'],
      'The surprise',
      ['Say Black does not notice and plays **Be7**. Do you see the trick?', 'Be7 sq:e5:coral quiz:5', 'The knight wants a snack.', 'think'],
      ['**Nxe5!** The knight takes a pawn and opens the door for the bishop at the same time.', 'Nxe5 emo:e5:bolt beam:g2-d5:coral', 'Two for one!', 'wow'],
      ['If Black takes the knight, White takes the other one. White is simply a **pawn up**.', 'Nxe5 +0.3 Bxd5 emo:d5:star', 'Delicious.', 'joy'],
      ['So a careful player steps away first: **Nb6**. Rewind, and castle behind your bishop.', 'back:4 Nb6 +0.3 O-O emo:g1:cool', '', 'idle'],
      'Everything in its place',
      ['Black prepares to castle. The quiet **d3** opens the way for your last bishop.', 'Be7 +0.3 d3 arr:c1-e3:violet', 'Shhh, we are being quiet.', 'smirk'],
      ['Black castles, and **Be3** completes the set. Every piece has a job.', 'O-O +0.3 Be3 act:e3:hop act:g2:hop act:f3:hop', '', 'joy'],
      ['Your plan: a rook to **c1**, then the knight hops to **e4** and **c5**.', 'ghost:a1-c1 ghost:c3-e4 ghost:e4-c5', 'Hop, hop.', 'joy'],
      ['No rush and no big risks. You squeeze on the left side until something falls off.', 'ghost:a1-c1 arr:c1-c7:violet sq:c5,b7,c7:gold', 'Like toothpaste.', 'smirk']
    ]
  },

  french: {
    tone: ['#3f6ad8', '#141b46'], hero: 1, mood: 'idle', hook: 'Build a wall, then dig at theirs',
    ideas: ['e6 first, then d5', 'Hit the bottom of the chain with c5', 'Aim three pieces at d4'],
    beats: [
      'Build a wall',
      ['You play Black. White opens with **e4**, and you answer with one small step: **e6**.', 'e4 +0.3 e6 act:e6:hop arr:e6-d5:sky', 'So tiny.', 'think'],
      ['White takes the center. Now your pawn walks up to it: **d5**.', 'd4 +0.3 d5 arr:d5-e4:coral stamp:Bonjour!', 'That is French!', 'joy'],
      ['Many players push past you with **e5**.', 'e5 act:e5:hop', '', 'idle'],
      ['Look at the two **chains**. In a chain, every pawn holds the next one.', 'sq:d4,e5:coral sq:d5,e6:sky', 'Hold hands, everybody.', 'joy'],
      'Dig at the bottom',
      ['Where do you attack a chain? Not at the top. At the **bottom**. Which pawn can do it?', 'sq:d4:gold quiz:5', 'I would ask the top one nicely.', 'think'],
      ['**c5!** If d4 falls, the pawn on e5 loses its friend.', 'c5 arr:c5-d4:coral arr:d4-e5:leaf emo:d4:sweat', 'Dig, dig, dig.', 'smirk'],
      ['White supports with **c3**. You bring a knight to **c6**.', 'c3 arr:c3-d4:leaf +0.3 Nc6 arr:c6-d4:coral', '', 'idle'],
      ['White brings a knight too. You bring the **queen**. She helps against d4, and she likes the pawn on b2.', 'Nf3 arr:f3-d4:leaf +0.3 Qb6 arr:b6-b2:coral emo:b2:sweat', 'Queens love snacks.', 'smirk'],
      'The trap on d4',
      ['Say White plays **Bd3**. You trade pawns, and the one on d4 looks free. Is it?', 'Bd3 +0.2 cxd4 +0.1 cxd4 arr:c6-d4:violet quiz:4', 'Free! I see free!', 'joy'],
      ['Grabbing it at once is a **blunder**. Watch.', 'Nxd4 rate:d4:blunder', 'But it was right there!', 'sad'],
      ['Knight takes, queen takes, and **Bb5+** comes with check. Behind that bishop, the white queen attacks yours.', 'Nxd4 +0.1 Qxd4 +0.2 Bb5+ beam:b5-e8:coral beam:d1-d4:coral emo:d4:bang', 'My queen!', 'wow'],
      ['So play **Bd7** first. Now nobody can check on b5, and you really do threaten d4.', 'back:4 Bd7 emo:d7:shield arr:c6-d4:coral arr:b6-d4:coral', 'Patience. Ugh.', 'pout'],
      'The main road',
      ['Against the careful **Be2** you trade pawns in the same way.', 'back:4 Be2 +0.2 cxd4 +0.1 cxd4', '', 'idle'],
      ['Then **Nh6!** A knight on the edge looks strange, but it is on its way to **f5**.', 'Nh6 ghost:h6-f5 arr:f5-d4:coral', 'The long way round.', 'think'],
      ['White develops and you jump in: **Nf5**. Count the attackers on d4.', 'Nc3 +0.3 Nf5 arr:f5-d4:coral arr:c6-d4:coral arr:b6-d4:coral', 'One, two, three!', 'joy'],
      'Your plan',
      ['White has to babysit d4 for a long time. You play **Bd7** and put a rook on **c8**.', 'ghost:c8-d7 ghost:a8-c8 emo:d4:lock', '', 'smirk'],
      ['Later, **f6** hits the chain from the other end.', 'ghost:f7-f6 arr:f6-e5:coral emo:e5:sweat', 'Dig from both sides!', 'joy'],
      ['One honest word: your bishop on **c8** starts behind its own wall. Be patient with it.', 'emo:c8:sleep sq:d7,e6:sky', 'I will bring it cookies.', 'sad']
    ]
  },

  dragon: {
    tone: ['#e2452b', '#2a0f3d'], hero: 3, mood: 'smirk', hook: 'Wake the dragon on g7',
    ideas: ['Bishop to g7, king behind it', 'Wait with Ng4, it is a trap', 'Attack on the c-file'],
    beats: [
      'Why a dragon?',
      ['You play Black. White starts with **e4**, and you answer with **c5**, the Sicilian.', 'e4 +0.3 c5 arr:c5-d4:coral', '', 'idle'],
      ['White opens the center. You trade a side pawn for a center pawn.', 'Nf3 +0.1 d6 +0.1 d4 +0.1 cxd4 +0.1 Nxd4', 'Good business.', 'smirk'],
      ['You attack e4, and White protects it.', 'Nf6 arr:f6-e4:coral +0.4 Nc3 arr:c3-e4:leaf', '', 'idle'],
      ['**g6!** Look at your pawns. A Russian master saw the stars of the **Dragon** in this shape.', 'g6 sq:d6,e7,f7,g6,h7:coral stamp:Dragon!', 'I see a worm.', 'think'],
      'One move to avoid',
      ['White plays **Be3**. Your knight could jump to g4 and attack that bishop. Should it?', 'Be3 ghost:f6-g4 arr:g4-e3:coral quiz:4', 'Attack! Always attack!', 'joy'],
      ['No! **Ng4** is a blunder, and it has caught a lot of players.', 'Ng4 rate:g4:blunder', 'Including me. Twice.', 'sad'],
      ['**Bb5+!** You block with the bishop, and now it is **pinned**. It cannot protect the knight any more.', 'Bb5+ +0.2 Bd7 beam:b5-e8:coral emo:d7:lock', 'Stuck!', 'wow'],
      ['So the white queen takes your knight for **free**.', 'Qxg4 emo:g4:gift', 'Ouch.', 'sad'],
      'Wake it up',
      ['Rewind. First wake the dragon: **Bg7**.', 'back:4 Bg7 emo:g7:fire act:g7:grow', 'Good morning!', 'joy'],
      ['White makes e4 solid with **f3**. You **castle**, and your king hides behind the dragon.', 'f3 arr:f3-e4:leaf +0.3 O-O emo:g8:cool', 'Nobody walks past a dragon.', 'smirk'],
      ['Your knight on f6 still covers its mouth. When the knight moves, the fire reaches **b2**.', 'sq:e5,d4,c3,b2:coral emo:b2:sweat act:f6:hop', 'Wait for it...', 'think'],
      ['White plays **Qd2** and wants to castle long. You develop with **Nc6**.', 'Qd2 ghost:e1-c1 +0.2 Nc6 arr:c6-d4:coral', '', 'idle'],
      'The race',
      ['The kings will live on different sides. White throws pawns at yours: **h4**, then **h5**.', 'ghost:h2-h4 ghost:h4-h5 arr:h5-g6:coral emo:g6:sweat', 'They are running!', 'wow'],
      ['Your answer comes on the **c-file**: bishop to **d7**, rook to **c8**.', 'ghost:c8-d7 ghost:a8-c8', 'My turn to run.', 'smirk'],
      ['Then the knight jumps to **e5** and **c4**, right in front of the white king.', 'ghost:c6-e5 ghost:e5-c4 arr:c4-b2:coral arr:c4-d2:coral', 'Knock knock.', 'joy'],
      ['Whoever is faster wins. So count your moves, and do not stop to eat pawns.', 'emo:g7:fire emo:d2:bolt', 'Not even small ones?', 'pout']
    ]
  },

  danish: {
    tone: ['#f2495f', '#4f0f2c'], hero: 3, mood: 'star', hook: 'Two pawns for two giant bishops',
    ideas: ['Offer c3, then play Bc4', 'Two bishops on two long roads', 'Attack before Black wakes up'],
    beats: [
      'No time for hello',
      ['White starts with **e4**, and Black copies it with **e5**.', 'e4 act:e4:hop +0.3 e5 sq:d4,d5:gold', '', 'idle'],
      ['No knight first! White pushes **d4** at once and asks Black to take.', 'd4 arr:d4-e5:coral emo:e5:sweat', 'So impatient. I like it.', 'joy'],
      ['Black takes: **exd4**. White could take back with the queen, but a knight would chase her right away.', 'exd4 ghost:d1-d4 ghost:b8-c6 arr:c6-d4:coral', '', 'think'],
      'Gifts for everybody',
      ['So White plays **c3!** This is the Danish Gambit. One more pawn on the plate.', 'cam:c3,d4:1.4 c3 stamp:Danish! emo:c3:gift', 'For me?', 'star'],
      ['Black helps himself again: **dxc3**.', 'dxc3 act:c3:dance', 'Yum.', 'joy'],
      ['And White still does not take back! **Bc4** looks straight at f7, the weakest square in Black’s house.', 'cam:0 Bc4 arr:c4-f7:coral emo:f7:target', '', 'wow'],
      ['Black is still hungry: **cxb2**. Now even the rook in the corner is in danger.', 'cxb2 arr:b2-a1:coral emo:a1:bang', 'Yum yum.', 'star'],
      ['**Bxb2**. Two pawns are gone. But look at these two: a pair of bishops on two endless roads.', 'Bxb2 beam:b2-g7:violet beam:c4-f7:violet emo:b2:cool', 'Okay, those are big.', 'wow'],
      'What did the pawns buy?',
      ['Time! Black has moved **nothing but pawns**. Everybody at home is fast asleep.', 'emo:b8:sleep emo:g8:sleep emo:c8:sleep', 'Shhh.', 'idle'],
      ['The white queen can come to b3 and join the bishop. Two against one on f7!', 'ghost:d1-b3 arr:b3-f7:coral arr:c4-f7:coral', '', 'smirk'],
      'How Black gets out',
      ['A clever Black gives a pawn back: **d5!** It shuts the bishop’s road and opens one for the others.', 'd5 arr:d5-c4:coral emo:d5:shield', '', 'think'],
      ['White takes it: **Bxd5**. And **Nf6** attacks the bishop. Look closely now, there is a trick!', 'Bxd5 +0.4 Nf6 arr:f6-d5:coral', 'A trick? Where?', 'think'],
      ['Who guards the black queen? Only the king. Can you pull him away?', 'sq:e8,d8:gold sq:f7:coral quiz:5', 'Hmmm.', 'think'],
      ['**Bxf7+!** The bishop gives itself up, and the king has to come out.', 'Bxf7+ act:f7:spin +0.5 Kxf7 emo:f7:dizzy', 'My head!', 'wow'],
      ['Now nobody guards her: **Qxd8**.', 'Qxd8 emo:d8:crown', 'NO! Not the queen!', 'pout'],
      ['But Black has a trick as well: **Bb4+**. It is check, and behind it the rook on h8 looks at your queen.', 'Bb4+ beam:b4-e1:coral arr:h8-d8:coral emo:e1:bang', 'Ha! Got you back.', 'smirk'],
      ['White blocks with **Qd2**, the queens go, and the pawns are equal again. What a ride!', 'Qd2 +0.3 Bxd2+ +0.3 Nxd2 emo:d2:cool', '', 'joy'],
      'What now?',
      ['Castle long and put a rook on the open d-file. Your bishop still owns the long road.', 'beam:b2-g7:violet sq:d1,c1:leaf ghost:g1-f3', '', 'idle'],
      ['Rewind! What if Black says **no, thank you** and plays d5 on move three?', 'back:14 d5 emo:d5:hush', 'Polite.', 'think'],
      ['Take, let the queen take back, and take on d4. Your knight comes to c3 and chases her.', 'exd5 +0.3 Qxd5 +0.3 cxd4 ghost:b1-c3 arr:c3-d5:coral', 'Run, queen, run!', 'joy']
    ]
  },

  benko: {
    tone: ['#10b39b', '#083f55'], hero: 4, mood: 'smirk', hook: 'One pawn now, pressure for the whole game',
    ideas: ['Give the b-pawn', 'Bishop to g7, rooks on a and b', 'There is no hurry at all'],
    beats: [
      'A quiet start',
      ['White opens with **d4**, and Black answers **Nf6**. White takes more space with **c4**.', 'd4 +0.2 Nf6 +0.2 c4 sq:d5,e4:gold', '', 'idle'],
      ['**c5** attacks the center from the side.', 'c5 arr:c5-d4:coral emo:d4:sweat', '', 'think'],
      ['White does not trade. The pawn marches past: **d5**.', 'd5 act:d5:hop arr:d5-e6:violet arr:d5-c6:violet', 'Bye bye!', 'joy'],
      'Here, have a pawn',
      ['And now the surprise: **b5!** The Benko Gambit.', 'cam:b5,c4:1.4 b5 stamp:Benko! emo:b5:gift', 'Free food again?', 'star'],
      ['White takes: **cxb5**.', 'cxb5 act:b5:dance', '', 'joy'],
      ['Black offers the next one with **a6**. And White usually takes that as well.', 'a6 arr:a6-b5:coral +0.6 bxa6', 'This is the best day.', 'star'],
      ['**Bxa6**. White is a pawn up. So what does Black have?', 'cam:0 Bxa6 sq:a6:gold quiz:4', 'A hole?', 'think'],
      'What the pawn bought',
      ['Two **open files**, one for each rook. They will look at White’s pawns until the very end.', 'sq:a7,a5,a4,a3,a2:violet sq:b7,b6,b5,b4,b3,b2:gold emo:a8:spy', '', 'wow'],
      ['And a bishop that looks at **f1**. If White moves the e-pawn, the bishops come off.', 'beam:a6-f1:coral emo:f1:target', '', 'smirk'],
      ['White develops, Black plays **d6** and holds the center together.', 'Nc3 +0.3 d6 arr:d6-c5:leaf', '', 'idle'],
      ['**e4** makes a big white center. Black trades at once: **Bxf1**.', 'e4 +0.4 Bxf1', '', 'think'],
      ['The king himself has to take back. Now White can **never castle**.', 'Kxf1 emo:f1:sweat stamp:No_castle!', 'Poor guy.', 'pout'],
      'The second bishop',
      ['Black plays **g6** and **Bg7**. This one looks through the whole board.', 'g6 +0.2 Nf3 +0.2 Bg7 beam:g7-b2:violet emo:g7:cool', 'Sunglasses bishop!', 'joy'],
      ['White needs two more moves to hide the king. Black just **castles**.', 'g3 +0.2 O-O +0.3 Kg2 emo:g8:crown', '', 'idle'],
      ['**Nbd7** finishes the job. Where do the queen and the rook go next?', 'Nbd7 sq:a5,b8:gold quiz:4', 'Everywhere?', 'think'],
      ['Queen to **a5**, rook to **b8**. Everything points at two lonely pawns.', 'ghost:d8-a5 ghost:f8-b8 arr:b8-b2:coral arr:a5-a2:coral emo:b2:sweat', 'Two against everybody.', 'smirk'],
      'What now?',
      ['Do not hurry. Most gambits want to win quickly. This one is happy in an **endgame** too.', 'beam:g7-b2:violet emo:g8:note', 'Slow cooking.', 'joy'],
      ['Rewind! What if White does not want the pawn and plays **a4**?', 'back:16 a4', 'Not hungry?', 'think'],
      ['Then push past with **b4**. The white knight loses its best square on c3.', 'b4 arr:b4-c3:coral sq:c3:coral emo:b1:bang', 'Parking taken!', 'joy']
    ]
  },

  budapest: {
    tone: ['#ff9a2e', '#5b1f3c'], hero: 2, mood: 'joy', hook: 'Surprise on move two',
    ideas: ['Play e5 on move two', 'Every piece chases the pawn', 'Know the trap on d3'],
    beats: [
      'Boo!',
      ['White opens with **d4**, Black plays **Nf6**, and White adds **c4**. So far this is the most normal game in the world.', 'd4 +0.2 Nf6 +0.2 c4 emo:c4:note', 'Boring!', 'idle'],
      ['And then: **e5!** Nobody expects this one.', 'cam:d4,e5:1.4 e5 stamp:Surprise! emo:d4:bang', 'AAH!', 'wow'],
      ['White takes the pawn, of course: **dxe5**.', 'dxe5 act:e5:dance cam:0', 'Yum.', 'joy'],
      'The big chase',
      ['**Ng4!** The knight jumps out and goes after that pawn at once.', 'Ng4 arr:g4-e5:coral emo:e5:sweat', '', 'smirk'],
      ['White protects it with **Bf4**. A good move. The bishop even looks at c7.', 'Bf4 arr:f4-e5:leaf emo:e5:shield', '', 'think'],
      ['**Nc6** brings a second attacker, **Nf3** a second defender.', 'Nc6 arr:c6-e5:coral +0.4 Nf3 arr:f3-e5:leaf', 'Two against two.', 'think'],
      ['Black develops with check: **Bb4+**. White has to answer.', 'Bb4+ beam:b4-e1:coral emo:e1:bang', '', 'wow'],
      ['White blocks with the knight. Which black piece can attack e5 a **third** time?', 'Nbd2 sq:e5:coral quiz:4', 'Me! Pick me!', 'think'],
      ['The queen: **Qe7**. Three against two. The pawn is lost.', 'Qe7 arr:e7-e5:coral arr:g4-e5:coral arr:c6-e5:coral emo:e7:crown', '', 'joy'],
      ['White lets it go and plays **e3**. Black takes it back: **Ngxe5**. Nobody is down a pawn any more.', 'e3 +0.4 Ngxe5 emo:e5:star', 'Catch of the day!', 'star'],
      'A healthy position',
      ['The knights are traded, and both sides **castle**.', 'Nxe5 +0.2 Nxe5 +0.2 Be2 +0.2 O-O +0.2 O-O', '', 'idle'],
      ['**d6** protects the knight, and the last bishop can come out. Black is fine.', 'd6 arr:d6-e5:leaf arr:c8-f5:violet emo:e5:cool', 'So comfy.', 'joy'],
      'The famous trap',
      ['Rewind to the queen move. White can kick the bishop with **a3**. It looks strong.', 'back:8 a3 arr:a3-b4:coral emo:b4:sweat', 'Oh no, my bishop!', 'wow'],
      ['Black does not care about the bishop! **Ngxe5**.', 'Ngxe5 sq:d3:gold', 'Wait. What?', 'think'],
      ['White takes it: **axb4**. And now? Black has one wonderful move.', 'axb4 sq:d3,e2:coral quiz:5', 'I see it! I think.', 'think'],
      ['**Nd3#!** Checkmate in the middle of the board. The e-pawn is pinned by the queen and cannot take.', 'cam:d3,e2:1.4 Nd3# beam:e7-e1:coral emo:e1:dizzy stamp:Checkmate!', 'BOOM!', 'star'],
      'What now?',
      ['Careful players avoid it with **e3** first. Then you play on with a good, equal game.', 'cam:0 back:4 e3 +0.3 Ngxe5 emo:e5:love', '', 'idle'],
      ['A secret plan: castle, push **a5**, and the rook goes up to **a6** and across to **h6**. Nobody sees a rook coming that way.', 'Nxe5 +0.1 Nxe5 +0.1 Be2 +0.1 O-O +0.1 O-O +0.2 a5 ghost:a8-a6 arr:a8-a6:violet ghost:a6-h6 arr:a6-h6:violet', 'Sneaky elevator.', 'smirk']
    ]
  },

  stafford: {
    tone: ['#8a5bff', '#220b52'], hero: 3, mood: 'smirk', hook: 'One pawn, a hundred traps',
    ideas: ['Nc6 gives a pawn for speed', 'Everything aims at f2', 'Great in quick games, risky in slow ones'],
    beats: [
      'The bait',
      ['Both sides take the center. White attacks **e5**, and Black does not defend. **Nf6** attacks e4 instead.', 'e4 +0.2 e5 +0.2 Nf3 arr:f3-e5:coral +0.4 Nf6 arr:f6-e4:coral', '', 'idle'],
      ['White takes: **Nxe5**.', 'Nxe5 act:e5:dance', 'Thank you!', 'joy'],
      ['And now **Nc6!** This is the Stafford Gambit. Black offers to trade and forgets about the pawn.', 'cam:c6,e5:1.35 Nc6 stamp:Stafford! emo:c6:gift', 'Suspicious.', 'think'],
      ['White takes it: **Nxc6**. Black takes back with the **d-pawn**.', 'Nxc6 +0.4 dxc6 cam:0', '', 'idle'],
      ['Look what that did. The queen and both bishops are **free**, and White has nobody out.', 'arr:d8-d4:violet arr:f8-c5:violet arr:c8-g4:violet emo:b1:sleep emo:f1:sleep', 'Wakey wakey!', 'joy'],
      'Setting the trap',
      ['White guards e4 with **d3**. A sensible move.', 'd3 arr:d3-e4:leaf emo:e4:shield', '', 'think'],
      ['**Bc5** looks at f2. Only the king protects that pawn.', 'Bc5 beam:c5-f2:coral emo:f2:target', '', 'smirk'],
      ['Now White sees the knight on f6 and pins it to the queen: **Bg5**. So natural! And so wrong.', 'Bg5 beam:g5-d8:coral rate:g5:blunder emo:f6:lock', 'I would play that too.', 'joy'],
      ['The knight cannot move, or the queen is lost. Right? **Right?**', 'sq:d8:coral sq:e4:gold quiz:5', 'Right! ...Right?', 'think'],
      'Snap!',
      ['**Nxe4!** Black leaves the queen standing there.', 'cam:e4,f2:1.3 Nxe4 emo:e4:cool', 'WHAT?', 'wow'],
      ['White takes her: **Bxd8**.', 'cam:0 Bxd8 act:d8:dance emo:d8:crown', 'Queen for free!', 'star'],
      ['**Bxf2+**. The bishop gives check, and the knight protects it. The king has one single square.', 'cam:e4,f2:1.3 Bxf2+ arr:e4-f2:leaf emo:e1:bang sq:e2:coral', '', 'wow'],
      ['He goes there: **Ke2**. One move is left. Do you see it?', 'Ke2 sq:e2:coral quiz:5', 'I cannot look.', 'think'],
      ['**Bg4#!** Two bishops and a knight, and a white queen who never got to move.', 'cam:0 Bg4# beam:g4-e2:coral stamp:Checkmate! emo:e2:dizzy', 'BONK!', 'star'],
      'The honest part',
      ['A careful White does not fall for it. Rewind: the calm **Be2** keeps the extra pawn and stops the tricks.', 'back:6 Be2 emo:e2:shield', 'Oh. That is annoying.', 'pout'],
      ['Black plays **h5**, so that a knight on g4 cannot be chased away, and keeps looking at f2.', 'h5 ghost:f6-g4 arr:g4-f2:coral beam:c5-f2:coral', '', 'smirk'],
      'What now?',
      ['If White pushes **e5** instead of d3, jump to **e4**. There is a trap waiting there too.', 'back:4 e5 arr:e5-f6:coral +0.4 Ne4 emo:e4:hush', 'More traps!', 'joy'],
      ['Play it in quick games for fun. In slow games, White has time to find the answers.', 'emo:e8:note', 'Blitz time!', 'joy']
    ]
  },

  grunfeld: {
    tone: ['#2c9c6a', '#12283f'], hero: 5, mood: 'wow', hook: 'Give them the center, then take it apart',
    ideas: ['Strike with d5 on move three', 'Trade on c3, then bishop to g7', 'Everything aims at d4'],
    beats: [
      'Let it grow',
      ['You play Black against **d4**. Your knight comes first, then the small step **g6**.', 'd4 +0.1 Nf6 +0.2 c4 +0.1 g6', '', 'idle'],
      ['White plays **Nc3** and wants a pawn on e4 as well. Will you allow it?', 'Nc3 ghost:e2-e4 sq:c4,d4,e4:coral', 'No more space for me!', 'sad'],
      ['**d5!** You strike before White is ready. This is the **Grünfeld**.', 'd5 arr:d5-c4:coral emo:d5:sword stamp:Strike!', 'Take that!', 'joy'],
      ['White takes, you take back, and White kicks your knight with **e4**.', 'cxd5 +0.1 Nxd5 +0.2 e4 arr:e4-d5:coral emo:d5:sweat', '', 'wow'],
      ['Do not run away. Trade on **c3**, and you lose no time.', 'Nxc3 +0.2 bxc3', 'Horse for horse.', 'idle'],
      ['Look at that center! White seems to have everything.', 'sq:c3,d4,e4:leaf emo:e4:crown', 'They look very happy.', 'pout'],
      'Take it apart',
      ['But a big center needs a lot of care. **Bg7** points straight at it.', 'Bg7 beam:g7-d4:coral emo:d4:target', 'Hello down there.', 'smirk'],
      ['White guards it with **Nf3**. Which pawn do you send at d4?', 'Nf3 arr:f3-d4:leaf sq:d4:gold quiz:4', 'I know, I know!', 'think'],
      ['**c5!** Two attackers now.', 'c5 arr:c5-d4:coral arr:g7-d4:coral', 'Told you I know.', 'joy'],
      ['White adds the bishop. You bring the queen to **a5**, and the pawn on c3 is **pinned** to the king.', 'Be3 arr:e3-d4:leaf +0.4 Qa5 beam:a5-e1:coral emo:c3:lock act:c3:tremble', 'Stuck pawn!', 'joy'],
      ['White steps out of the pin, and you **castle**. Next your knight comes to **c6**.', 'Qd2 +0.3 O-O ghost:b8-c6 arr:c6-d4:coral', '', 'idle'],
      ['Then a rook goes to **d8**. Your whole army looks at one square.', 'there:b8-c6 ghost:f8-d8 arr:d8-d4:coral arr:g7-d4:coral arr:c5-d4:coral arr:c6-d4:coral emo:d4:sweat', 'Poor d4. It is the new f7.', 'smirk'],
      'A true story',
      ['New York, **1956**. A boy sits down with the black pieces, and the game turns into a Grünfeld.', 'back:18 run:Nf3,Nf6,c4,g6,Nc3,Bg7,d4,O-O,Bf4,d5', 'A boy?', 'think'],
      ['His name is **Bobby Fischer**, and he is 13 years old. On move 17 his queen is under attack.', 'run:Qb3,dxc4,Qxc4,c6,e4,Nbd7,Rd1,Nb6,Qc5,Bg4,Bg5,Na4,Qa3,Nxc3,bxc3,Nxe4,Bxe7,Qb6,Bc4,Nxc3,Bc5,Rfe8+,Kf1 arr:c5-b6:coral emo:b6:sweat', 'Younger than me!', 'wow'],
      ['Every normal player would save the queen. What did he do?', 'sq:b6:coral quiz:4', 'Run, your majesty!', 'think'],
      ['**Be6!!** He lets White take the queen and moves the bishop instead.', 'Be6 rate:e6:brilliant', 'HE DID WHAT?', 'wow'],
      ['White takes her, and the storm begins. Check after check, and the knight collects whatever stands in its way.', 'Bxb6 +0.1 Bxc4+ run:Kg1,Ne2+,Kf1,Nxd4+,Kg1,Ne2+,Kf1,Nc3+,Kg1,axb6 arr:a8-a3:coral arr:c3-d1:coral', 'It is a washing machine!', 'joy'],
      ['For his queen he soon had a rook, two bishops and a pawn. He won, and people call it the **Game of the Century**.', 'act:c3:hop act:c4:hop emo:c3:crown', 'I want one of those.', 'wow'],
      ['A move like that earns the Brilliant badge, the best one on this site. Maybe one day you will earn one.', 'emo:g8:star act:g8:hop', 'I am practicing!', 'smirk']
    ]
  }
};
