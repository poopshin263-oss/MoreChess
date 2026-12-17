/* The opponents: what is written about them and what they say. How they play is in engine.js; how they look and move is in pokpong.js. Everything on the
   site that names an opponent asks here. The games they learned from stay their secret: nothing on the site shows them or says when one comes up.
   `wave` is what he does when you pick him, `hi` what he does when the game starts. */
const BOTS = {
  pokpong: {
    name: 'Pokpong', elo: 420, hello: 'Let me cook :)', wave: 'wink', hi: 'wave',
    about: 'He attacks early, pushes his g-pawn for fun and grabs whatever you leave standing around. Just do not ask him what you are planning. He has not looked.',
    stats: [['Attack', 7], ['Punishing blunders', 6], ['Endgames', 5], ['Looking ahead', 2]],
    style: [['With White', '1. e4, then the Scotch Game or the Open Sicilian'], ['With Black', 'The Scandinavian Defense, nearly every time']],
    lines: POK_LINES
  },
  hobbes: {
    name: 'Hobbes', elo: 700, hello: 'Can I sac? Hehe.', wave: 'glasses', hi: 'wink',
    about: 'He puts his bishop on f4 before you have found your seat. He counts one move further than most, gives up a piece if it looks fun, and wants his rematch before you have closed the last game.',
    stats: [['Attack', 8], ['Punishing blunders', 8], ['Endgames', 7], ['Looking ahead', 5]],
    style: [['With White', 'The London System: 1. d4 and 2. Bf4'], ['With Black', '1... e5 against the king’s pawn, 1... d5 against the rest']],
    lines: HOB_LINES
  },
  shin: {
    name: 'Shin', elo: 1450, hello: 'Let’s make it pretty.', wave: 'nod', hi: 'wink',
    about: 'He is happy, calm and a little shy, until the pieces come out. Then he plays the old Romantic way: gambits, daring piece offers, and pawns that march straight at your king. Take with care: his gifts are nearly always poisoned.',
    stats: [['Attack', 10], ['Punishing blunders', 8], ['Endgames', 6], ['Looking ahead', 7]],
    style: [['With White', '1. e4, then the Fried Liver Attack, the Danish Gambit or the Vienna Gambit'], ['With Black', 'The Caro-Kann, with 3... c5 against the Advance, the Grünfeld against 1. d4 and the Symmetrical English against 1. c4']],
    lines: SHIN_LINES
  }
};
