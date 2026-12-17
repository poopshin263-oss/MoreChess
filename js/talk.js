/* What the bots say. Every line can be said at most once per game; make a new PokTalk for each new game. Short and spoken: a line has to land in the second
   it stands next to his face. */
const POK_LINES = {
  // Equal chances within each list: three lines are 33.33% each, two lines are 50% each.
  start: ['Let me cook :)', 'Nah… I’d win.', 'Hi! Ready? I’m so ready.'],
  botMates: ['Hehe. I’m your dad now.', 'Hey, look! It’s me… a Christmas tree!'],
  botMated: ['And he sacrifices the king… hehe.', 'Aww. GG. Rematch? Please?'],
  botGood: ['Hehe. That was so peak.', 'Did you see that? Did you SEE that?', 'Chef’s kiss.'],
  playerGood: ['Ooh, let him cook.', 'He may not have a brain, gentlemen… but he has an idea.', 'Wait, that’s actually good. Rude.'],
  anytime: ['Brr brr… Patapim! Hehe.', 'My g-pawn wants to go for a walk.', 'I’m not even looking, by the way.'],
  beforeMove: ['Sacrifices… :)', 'Trust the process.']
};

// Hobbes. `sac` comes right before a move that offers a piece, `lostPiece` right after he has lost one, `quiet` when nothing has been taken for a while, `london` when
// somebody plays his favourite opening, himself included. Short, dry and a little playful.
const HOB_LINES = {
  start: ['Hi. I like chess :)', 'Chess edits are good. Have you seen them?', 'Okay. Let’s go.'],
  botMates: ['Checkmate. GG :)', 'And that’s mate. Nowhere left to go.'],
  botMated: ['Oh… what was that? GG.', 'Okay. I respect that. GG.'],
  botGood: ['Hehe. Nowhere to run, nowhere to hide.', 'Calculated. Mostly.'],
  playerGood: ['Wait… what was that?', 'Hm. Didn’t see that one coming.'],
  anytime: ['I like chess. A lot.', 'Chess edits are really good.', 'One more game after this? Just one.'],
  sac: ['Can I sac? Hehe.', 'Free piece. Go on, take it.'],
  lostPiece: ['It’s okay. A small price to pay… for your arrogance.', 'All part of the plan. Probably.'],
  quiet: ['The board is quiet… just as I designed.'],
  london: ['Ooh, the London. It’s a good opening :)', 'The London! Finally, some good chess.']
};
// Shin. Warm, quiet and happy, never loud. The same kinds as Hobbes, without the London.
const SHIN_LINES = {
  start: ['Hi. Let’s make something pretty.', 'Hello! Good luck, have fun.', 'I’ll try my best :)'],
  botMates: ['That was a fun one. GG!', 'Thank you for the game :)', 'And… done. That was pretty.'],
  botMated: ['You got me. GG :)', 'Oh… that was really good.'],
  botGood: ['Oh, I like that one.', 'Hehe. That felt nice.', 'See? Pretty.'],
  playerGood: ['Ooh, nice move.', 'Wow. I didn’t see that.', 'Oh. That’s a good one.'],
  anytime: ['Chess is kind of like drawing.', 'I like this position.', 'Take your time. I don’t mind.', 'My pawns are going for a little walk.'],
  beforeMove: ['Hmm… okay.', 'Let’s see…'],
  sac: ['You can take it… if you want.', 'Trust me.', 'This one’s a gift.', 'Careful. It bites.'],
  lostPiece: ['It’s okay. It was a gift.', 'Hehe. Now look again.'],
  quiet: ['It’s quiet. I don’t mind.', 'Shh. Something’s coming.']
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
