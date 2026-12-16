/* What the bots say. Every line can be said at most once per game; make a new PokTalk for each new game. */
const POK_LINES = {
  // Equal chances within each list: three lines are 33.33% each, two lines are 50% each.
  start: ['Let me cook :)', 'Nah… I’d win.', 'Nice to meet you! Let’s play.'],
  botMates: ['Hehe. I’m your dad now.', 'Hey, look! It’s me… a Christmas tree!'],
  botMated: ['And he sacrifices the king… hehe.', 'Aww… this game is no fun. GG.'],
  botGood: ['Hehe. That was so peak.', 'Brilliant! :)', 'That’s the best move!'],
  playerGood: ['Ooh, let him cook.', 'He may not have a brain, gentlemen… but he has an idea.'],
  anytime: ['Brr brr… Patapim! Hehe.', 'Brilliant… hehe.'],
  beforeMove: ['Sacrifices… :)']
};

// Hobbes. `sac` comes right before a move that offers a piece, `lostPiece` right after he has lost one, `quiet` when nothing has been taken for a while, `london` when
// somebody plays his favourite opening, himself included. He talks the way Shin does: short, warm and a little playful.
const HOB_LINES = {
  start: ['Hi. I like chess :)', 'Chess edits are good. Have you seen them?'],
  botMates: ['Checkmate. GG :)'],
  botMated: ['Oh… what was that? GG.'],
  botGood: ['Hehe. Nowhere to run, nowhere to hide.'],
  playerGood: ['Wait… what was that?'],
  anytime: ['I like chess. A lot.', 'Chess edits are really good.'],
  sac: ['Can I sac? Hehe.'],
  lostPiece: ['It’s okay. A small price to pay… for your arrogance.'],
  quiet: ['The board is quiet… just as I designed.'],
  london: ['Ooh, the London. It’s a good opening :)']
};
// Shin. Warm, quiet and happy, never loud. The same kinds as Hobbes, without the London.
const SHIN_LINES = {
  start: ['Hi. Let’s make something pretty.', 'Hello! Good luck, have fun.', 'I’ll try my best :)'],
  botMates: ['That was a fun one. GG!', 'Thank you for the game :)'],
  botMated: ['You got me. GG :)', 'Oh… that was really good.'],
  botGood: ['Oh, I like that one.', 'Hehe. That felt nice.'],
  playerGood: ['Ooh, nice move.', 'Wow. I didn’t see that.'],
  anytime: ['Chess is kind of like drawing.', 'I like this position.', 'Take your time. I don’t mind.'],
  beforeMove: ['Hmm… okay.'],
  sac: ['You can take it… if you want.', 'Trust me.', 'This one’s a gift.'],
  lostPiece: ['It’s okay. It was a gift.', 'Hehe. Now look again.'],
  quiet: ['It’s quiet. I don’t mind.']
};

class PokTalk {
  constructor(used, rnd, lines) {
    this.lines = lines || POK_LINES;
    this.used = new Set(used || []);
    this.rnd = rnd || Math.random;
  }
  // Picks evenly among the lines of this kind that he has not said yet. Null means he keeps quiet.
  say(kind) {
    const left = (this.lines[kind] || []).filter(l => !this.used.has(l));
    if (!left.length) return null;
    const line = left[Math.floor(this.rnd() * left.length)];
    this.used.add(line);
    return line;
  }
  // Small chance after any move, so these land at unpredictable points in the game.
  maybeAnytime() { return this.rnd() < 0.05 ? this.say('anytime') : null; }
  // Small chance right before one of his own moves.
  maybeBeforeMove() { return this.rnd() < 0.09 ? this.say('beforeMove') : null; }
}
