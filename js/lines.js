/* Variations and gambits. Each one leaves the main line of an opening (OPENINGS in data.js) at some point, and the Variations tab shows it right there.
     # opening | how many half moves it shares with the main line | g for a gambit | its name | the idea
     move: what it is for / move: ...
   They are lessons like the main lines: `VARIATIONS` holds them with their whole line, so everything that can play an opening can play these too. */
const VARIATIONS = `
# scotch|6|g|Scotch Gambit|Leave the pawn where it is and use the time to develop.
Bc4: Aim at f7 instead of taking back. / Nf6: Black develops and attacks e4. / e5: Push past and chase the knight. / d5: The best answer: Black hits your bishop. / Bb5: Keep the bishop alive and pin the other knight. / Ne4: The knight jumps into the middle. / Nxd4: Now take the pawn back. You attack c6 twice. / Bd7: Black protects the knight on c6. / Bxc6: Trade, so that Black gets doubled pawns. / bxc6: Black takes back. / O-O: Castle. f3 comes next and asks the knight to leave.
# scotch|6|g|Göring Gambit|Give a pawn for open lines and quick pieces.
c3: Offer a pawn. If Black takes it, your knight comes out for free. / dxc3: Black accepts. / Nxc3: You are a pawn down, and well ahead in development. / Bb4: Black pins the knight. / Bc4: The bishop looks at f7. / d6: Black frees the other bishop. / O-O: King safe, and the pin is gone. / Bxc3: Black takes the knight before it jumps to d5. / bxc3: Now the diagonal from a3 and the b-file are yours. / Nf6: Black develops at last. / e5: Open more lines while the black king is still in the middle.
# scotch|7||Classical Defense|Black attacks your strong knight straight away.
Bc5: The bishop attacks the knight on d4. / Be3: Defend it and develop. Watch out: you also threaten to take on c6 and then on c5. / Qf6: One more attacker on d4. / c3: One more defender. / Nge7: The other knight joins the fight for d4. / Bc4: Develop with a look at f7. Castle next.
# scotch|8||Mieses Variation|Trade knights first, then chase the other one across the board.
Nxc6: Take the knight before anything else. / bxc6: Black takes back towards the center. / e5: Kick the knight. / Qe7: Black pins your pawn against your king. / Qe2: Protect it. Your queen is a little clumsy here, but so is Black’s. / Nd5: The knight finds a square. / c4: And you chase it once more. A strange position that both sides like.
# scotch|7|g|Steinitz Variation|Black grabs a pawn with the queen, and you get a big attack.
Qh4: An early queen. It attacks e4. / Nc3: Defend by developing. / Bb4: Black pins the defender. / Be2: Let the pawn go! Your king wants to castle quickly. / Qxe4: Black takes it. / Nb5: Now c7 is in danger. / Bxc3+: Black gives up a bishop for the knight. / bxc3: Take back and open the way to a3. / Kd8: The king has to guard c7 himself and can never castle. / O-O: You are a pawn down with a wonderful attack.

# open-sicilian|2|g|Smith-Morra Gambit|Give one pawn and get every file and diagonal you could wish for.
d4: Straight at the pawn. / cxd4: Black takes. / c3: The gambit. You do not want the pawn back, you want time. / dxc3: Black accepts. / Nxc3: Your knight stands beautifully, and the c- and d-files are open. / Nc6: Black develops. / Nf3: So do you. / d6: Black stops e5. / Bc4: Aim at f7 and e6. / e6: Black closes the diagonal. / O-O: King safe. / Nf6: Black catches up a little. / Qe2: Make room for a rook on d1, right opposite the black queen.
# open-sicilian|2|g|Wing Gambit|Pull Black’s pawn to the side and take the center.
b4: A pawn on the edge for the whole center. / cxb4: Black accepts. / a3: Offer it again to open your rook’s file. / d5: The best answer: Black takes part in the center. / exd5: Take. / Qxd5: The queen comes out early. / Nf3: Develop and take e5 away from her. Next come axb4 and Nc3 with more attacks on the queen.
# open-sicilian|2||Alapin Variation|Build a center with two pawns side by side and avoid all the theory.
c3: Get d4 ready, so that a pawn can take back there. / d5: Black strikes before you are done. / exd5: Take. / Qxd5: The queen is safe for now, because your knight cannot go to c3. / d4: There is your center. / Nf6: Black develops. / Nf3: You develop too. Be2 and castling come next.
# open-sicilian|10||Najdorf with Bg5|The sharpest way to fight the Najdorf.
Bg5: Pin the knight against the queen. / e6: Black opens the way for the bishop. / f4: Threaten e5. / Be7: Black breaks the pin. / Qf3: Support e4 and clear the back row. / Qc7: The queen watches e5 and the c-file. / O-O-O: Castle long. Your rook stands opposite the pawn on d6. / Nbd7: Black is solid. Now you storm forward with g4.
# open-sicilian|9||Richter-Rauzer Attack|Black develops a second knight, and you get ready to castle long.
Nc6: The Classical Sicilian. / Bg5: Put pressure on the knight, so that Black has to choose. / e6: Black does not want doubled pawns in front of an open king. / Qd2: Clear the way for castling. / Be7: Black develops. / O-O-O: Your rook looks down the d-file at once. / O-O: Black castles the other way. A race begins. / f4: Take space and prepare e5.
# open-sicilian|9||Against the Dragon|Aim queen and bishop at the king behind g7.
g6: Black wants a bishop on the long diagonal. / Be3: Build the famous battery. / Bg7: The dragon bishop. / f3: Make e4 solid and keep knights out of g4. / O-O: Black castles into it. / Qd2: Queen and bishop look at h6. / Nc6: Black develops. / Bc4: Stop d5 and look at f7. Next: castle long and push the h-pawn.

# scandinavian|3|g|Icelandic Gambit|Let White keep a pawn and bring out everything at once.
Nf6: Do not take back yet. / c4: White holds on to the pawn. / e6: Offer it for good. / dxe6: White accepts. / Bxe6: You have two pieces out and open lines. White has only pawns. / d4: White builds a center. / Bb4+: Develop with check. / Bd2: White blocks. / Qe7: Line up against the white king on the e-file. Castling long comes next.
# scandinavian|3|g|Portuguese Gambit|Bring the bishop out with a question before White is ready.
Nf6: Develop first. / d4: White supports the center. / Bg4: The surprise! The bishop attacks the queen. / f3: White chases it and weakens the king. / Bf5: Step back. The bishop stands very well here. / Bb5+: A check to win time. / Nbd7: Block with a knight. / c4: White clings to the pawn. / e6: Open the center while the white king is stuck there. / dxe6: White takes. / fxe6: Take back. You have great squares and an open f-file for one pawn.
# scandinavian|3||Modern Variation|Take back with the knight and keep the queen at home.
Nf6: The knight will take on d5. / d4: White takes the center instead of guarding the pawn. / Nxd5: There it is. / Nf3: White develops. / Bg4: Pin the knight. / Be2: White breaks the pin. / e6: Make a solid wall. / O-O: White castles. / Be7: And you are ready to castle as well.
# scandinavian|5||Queen to d6|The queen goes to a quieter square and keeps an eye on d4.
Qd6: From here she is harder to attack. / d4: White builds a center. / Nf6: Develop. / Nf3: White develops too. / c6: Cover d5 and b5. / Ne5: A knight in the middle. / Nbd7: Ask it politely to leave.
# scandinavian|3|g|Hobbes Gambit|Give White a second pawn and use the time to bring out everything at once.
c6: The Hobbes Gambit. Do not take back, offer another pawn. / dxc6: White takes it. / Nxc6: Take back with the knight. You are a pawn down, and a piece is already out. / Nf3: White develops. / e5: Take the center that White left empty. / Nc3: White develops again. / Nf6: Develop. Both bishops have open paths now. / Bb5: White pins your knight. / Bd6: Develop and guard e5. / d4: White strikes in the middle. / e4: Push past and chase the knight away. / Ne5: It jumps forward instead of going back. / O-O: Castle. Your king is safe, and White’s is still in the middle. / Bxc6: White trades the bishop for your knight. / bxc6: Take back towards the center. The b-file opens for a rook. / Bg5: White pins your other knight. / Re8: Guard e4 with the rook. Open lines and quick pieces pay for your pawn.
# scandinavian|3|g|Hobbes Gambit with 4. d4|White builds a center, but the queens come off with check and the white king has to walk.
c6: Offer the pawn. / dxc6: White takes it. / Nxc6: Take back. Your knight is out. / d4: White grabs the center. / e5: Hit it straight away! / dxe5: White takes once more. / Qxd1+: Trade queens with check. / Kxd1: The white king has to take, and now he can never castle. / Bg4+: Another check, and another piece out. / Be2: White blocks. / O-O-O+: Castle with check! Your rook takes the open file. / Ke1: The king runs back. / Nxe5: Take the pawn back. White is one pawn up, and your pieces are much quicker.
# scandinavian|3||Hobbes Gambit declined|White does not take the second pawn. You take back on d5 and get a Caro-Kann.
c6: Offer the pawn. / d4: White says no thanks and takes the center. / cxd5: Take back with the pawn. You are not a pawn down any more. / c4: White attacks d5 again. This is called the Panov Attack. / Nf6: Defend d5 with a knight. / Nc3: A third attacker. / Nc6: Develop and look at d4. / Nf3: White guards d4. / Bg4: Pin the knight, so that d4 has one defender less.

# italian|6|g|Evans Gambit|A pawn for two free moves in the center. Two hundred years old and still fun.
b4: Offer the b-pawn to the bishop. / Bxb4: Black accepts. / c3: Attack the bishop and get d4 ready. / Ba5: It steps back and keeps an eye on c3. / d4: Here is your big center. / exd4: Black takes another pawn. / O-O: Never mind the pawns, castle! / dxc3: Very greedy. / Qb3: Queen and bishop both look at f7. / Qf6: Black defends it. / e5: Chase the queen. / Qg6: She steps aside. / Nxc3: Three black pieces are still asleep, and you have a huge lead.
# italian|8|g|Møller Attack|Open the center at once and throw a pawn after it.
d4: Do not wait, strike! / exd4: Black takes. / cxd4: Two pawns side by side in the center. / Bb4+: Black checks before you can enjoy them. / Nc3: Block, and let Black have e4. / Nxe4: Black takes the pawn. / O-O: Castle. Black has no time to be happy. / Bxc3: Black wins the knight for a moment. / d5: The point: this pawn attacks the other knight, and two black pieces hang in the air.
# italian|5||Two Knights, the calm way|Black attacks e4. You protect it and develop in peace.
Nf6: The Two Knights Defense. / d3: Protect e4 and keep everything under control. / Be7: Black prepares to castle. / O-O: So do you, only faster. / O-O: Both kings are safe. / Re1: Support e4 once more. / d6: Black supports e5. / c3: Make room for your bishop and get d4 ready.
# italian|5|g|Two Knights, open center|Open the e-file while Black’s king is still at home.
Nf6: Black attacks e4. / d4: Open the center. / exd4: Black takes. / O-O: Castle and give up e4 for a moment. / Nxe4: Black takes that one as well. / Re1: Pin the knight against the king. / d5: Black defends it and hits your bishop. / Bxd5: Take anyway! / Qxd5: The queen takes back. / Nc3: A lovely move: the d4 pawn is pinned by your queen, so the knight is safe and attacks two pieces.
# italian|5|g|Blackburne Shilling Gambit|A cheeky trap by Black, and the calm way to leave it alone.
Nd4: Black begs you to take on e5. Do not do it! / Nxd4: Simply trade the knight. / exd4: Black has doubled pawns and nothing developed. / O-O: Castle. / c6: Black wants to push d5. / Re1: Your rook looks at e5 and at the king behind it. / d6: Black has to be careful. / c3: Break up the center. You are ahead, and the trap is gone.

# ruy-lopez|6||Exchange Variation|Give up the bishop, spoil Black’s pawns and head for the endgame.
Bxc6: Take the knight. / dxc6: Black takes back away from the center to open the bishop. / O-O: Castle. The pawn on e5 now really hangs. / f6: Black protects it. / d4: Open the center. / exd4: Black takes. / Nxd4: You have four pawns against three on the king’s side. / c5: Black chases the knight. / Nb3: Step back. In an endgame your extra pawn over there will count.
# ruy-lopez|5||Berlin Defense|The famous wall. Queens leave the board early.
Nf6: Black attacks e4 at once. / O-O: Castle and let Black take. / Nxe4: Black does. / d4: Open the center in return. / Nd6: The knight goes back and attacks your bishop. / Bxc6: Trade it. / dxc6: Black takes back. / dxe5: Take the pawn and hit the knight. / Nf5: It finds a good square. / Qxd8+: Trade queens, so the black king loses the right to castle. / Kxd8: An endgame on move eight. You have more space, Black has two bishops.
# ruy-lopez|13|g|Marshall Attack|Black gives a pawn for a storm against your king. Know this one!
O-O: Black castles instead of playing d6. / c3: You prepare d4 as usual. / d5: The Marshall! / exd5: Take. / Nxd5: Black takes back. / Nxe5: Win the pawn. / Nxe5: Black trades knights. / Rxe5: Your rook takes back. / c6: Black protects the knight. / d4: Take space and free your pieces. / Bd6: The bishop attacks your rook and looks at h2. / Re1: Back home, where it guards the first row. Be ready to play g3.
# ruy-lopez|5|g|Jaenisch Gambit|Black throws the f-pawn forward. Stay calm and take what is offered.
f5: Wild! Black attacks e4 with a pawn. / Nc3: Defend by developing. / fxe4: Black takes. / Nxe4: You take back with a strong knight. / Nf6: Black attacks it. / Nxf6+: Trade with check. / Qxf6: The queen takes back. / Qe2: Attack e5. / Be7: Black gets ready to castle. / Bxc6: Remove the defender of e5. / dxc6: Black takes back. / Nxe5: You are a healthy pawn up.
# ruy-lopez|9||Open Variation|Black takes on e4 after all and plays for activity.
Nxe4: Black accepts the pawn. / d4: You open the center and will win it back. / b5: Black chases the bishop first. / Bb3: Step back to the good diagonal. / d5: Black supports the knight. / dxe5: And there is your pawn. / Be6: Black protects d5. / c3: Keep the black knight out of b4 and d4, and give your bishop a way back.

# queens-gambit|3||Queen’s Gambit Accepted|Black takes the pawn. You will get it back, with a nice center.
dxc4: Black accepts. / Nf3: First stop Black from playing e5. / Nf6: Black develops. / e3: Open your bishop’s eyes: it looks at c4. / e6: Black does not try to keep the pawn, and is right about that. / Bxc4: There it is again. / c5: Black attacks your center. / O-O: Castle. / a6: Black wants b5. / a4: Not so fast! This little step holds b5.
# queens-gambit|3||Slav Defense|Black supports d5 with the c-pawn, so the bishop on c8 can come out.
c6: The Slav. / Nf3: Develop. / Nf6: So does Black. / Nc3: One more look at d5. / dxc4: Now Black takes and wants to keep the pawn with b5. / a4: Stop it. / Bf5: The bishop comes out, as promised. / e3: You are after the pawn on c4. / e6: Black closes the chain behind the bishop. / Bxc4: Balance again. Castling comes next.
# queens-gambit|3|g|Albin Countergambit|Black answers a gambit with a gambit. The pawn on d4 is annoying, so plan around it.
e5: Black offers a pawn! / dxe5: Take it. / d4: Black gets a strong pawn in your half. Careful: e3 walks into a famous trap. / Nf3: Attack it by developing. / Nc6: Black protects it. / g3: Your bishop will press from g2. / Be6: Black attacks c4. / Nbd2: Protect c4 and look at the pawn from b3. / Qd7: Black prepares to castle long. / Bg2: A wonderful bishop. You are a pawn up.
# queens-gambit|6||Exchange Variation|A clear plan for a whole game: push the b-pawn.
cxd5: Trade pawns. / exd5: Now you know what the center looks like for a long time. / Bg5: Pin the knight. / c6: Black makes d5 solid. / e3: You do the same for d4. / Be7: Black breaks the pin. / Bd3: The best diagonal on the board. / Nbd7: Black develops. / Qc2: Guard the diagonal down to h7. Later you push b4 and b5 to weaken c6.
# queens-gambit|5||Tarrasch Defense|Black takes a lone pawn in the center in exchange for free pieces.
c5: Black hits back at once. / cxd5: Trade. / exd5: Black takes back. / Nf3: Develop. / Nc6: Black does too. / g3: Your bishop belongs on g2, where it looks at d5. / Nf6: Black protects it. / Bg2: There it is. The pawn on d5 will need looking after for a long time.
# queens-gambit|5|g|Marshall Gambit|Give two pawns and make the black king stay in the middle.
c6: Black builds a triangle. / e4: Open the center with force. / dxe4: Black takes. / Nxe4: Take back. / Bb4+: A check that attacks your pawn on d4 as well. / Bd2: Give it! / Qxd4: Black takes it. / Bxb4: You take the bishop that guarded the dark squares. / Qxe4+: Black wins another pawn with check. / Be2: Block and develop. Black cannot castle, because your bishop on b4 watches f8.
# queens-gambit|2|g|Blackmar-Diemer Gambit|Instead of the c-pawn you give the e-pawn, and you attack from move three.
e4: Offer the king’s pawn instead. / dxe4: Black accepts. / Nc3: Attack it. / Nf6: Black protects it. / f3: Offer to trade, so that your f-file opens. / exf3: Black takes. / Nxf3: You are a pawn down with two knights out. / g6: Black prepares a home for the king. / Bc4: Look at f7. / Bg7: Black gets ready to castle. / O-O: Your rook stands on an open file. Bring the queen to h4 and attack.

# london|1||Against the King’s Indian setup|Your pyramid works here too. Just give the bishop a place to hide.
Nf6: Black does not show a pawn yet. / Bf4: The bishop comes out as always. / g6: Black wants a bishop on g7. / e3: Support d4. / Bg7: There it is. / Nf3: Cover e5. / O-O: Black castles. / Be2: This is a good square here, because g6 blocks the other diagonal. / d6: Black wants to push e5. / h3: A little hole for your bishop, in case a knight comes to h5.
# london|7||Against an early queen|Black attacks b2. Meet queen with queen.
Qb6: The pawn on b2 is in danger. / Qb3: Offer a trade. It protects b2 as well. / c4: Black chases her and closes the center. / Qc2: A fine square, and she still protects b2. / Nc6: Black develops. / b3: Break up the chain right away. / cxb3: Black takes. / axb3: Take back with this pawn, and your rook gets an open road.
# london|2||Jobava London|Bring the knight to c3 first. It wants to jump to b5.
Nc3: A more aggressive start. / Nf6: Black develops. / Bf4: Now Nb5 is already an idea, with two eyes on c7. / c5: Black strikes in the center. / e3: Support d4. / cxd4: Black takes. / exd4: Take back and open your e-file. / a6: Black takes b5 away from your knight. / Nf3: Then simply develop. / Nc6: Black adds pressure. / Ne5: Jump into the middle. Your pieces are out and the plan is clear.
# london|13||The attack with Ne5|What to do after the pyramid is built: plant a knight and go for the king.
O-O: Black castles. / Bd3: Look straight at h7. / b6: Black wants a bishop on b7. / Ne5: The knight takes the best square on the board. / Bb7: Black completes the plan. / f4: Nail the knight down. Next come Qf3 and h4, and the attack rolls.

# caro-kann|4||Advance Variation|White closes the center. Your bishop gets out just in time.
e5: White takes space. / Bf5: Out it comes, before you play e6. / Nf3: White develops. / e6: Now close the chain. / Be2: White prepares to castle. / Nd7: Develop and watch e5. / O-O: White castles. / Ne7: This knight goes to g6 or f5. Then you hit the center with c5.
# caro-kann|4||Exchange Variation|Equal pawns and simple development.
exd5: White trades. / cxd5: Take back with the c-pawn. / Bd3: White stops your bishop from going to f5. / Nc6: Attack d4. / c3: White protects it. / Nf6: Develop. / Bf4: White develops. / Bg4: Your bishop finds another good way out.
# caro-kann|4||Panov Attack|White plays for activity and a lone pawn on d4.
exd5: White trades first. / cxd5: Take back. / c4: The Panov: White attacks d5. / Nf6: Defend it with a knight. / Nc3: White attacks it again. / e6: Defend it again. / Nf3: White develops. / Bb4: Pin the knight and get ready to castle.
# caro-kann|4|g|Fantasy Variation|White supports e4 with the f-pawn. Punish it by opening the center.
f3: Brave, and a little drafty around the king. / dxe4: Take. / fxe4: White takes back. / e5: Strike at once! Taking this pawn is dangerous because of a check on h4. / Nf3: White develops instead. / Bg4: Pin the knight. The pawn on d4 is getting wobbly.
# caro-kann|2||Two Knights Attack|White develops both knights first.
Nc3: No pawn on d4 yet. / d5: Your move is the same. / Nf3: Two knights out. / Bg4: Pin this one. Careful: Bf5 runs into trouble here. / h3: White asks the question. / Bxf3: Trade. / Qxf3: White takes back. / e6: Solid as ever, and your good pieces are still on the board.
# caro-kann|4|g|Botvinnik-Carls Defense|White pushes past, and you hit back at once with a second pawn.|Shin
e5: White takes space. / c5: Attack the bottom of the chain right away, and give a pawn for a moment. / dxc5: White takes it. / e6: Open the way for your bishop. / Nf3: White develops. / Bxc5: There is your pawn again, and your bishop stands better than in any other line.

# kings-indian|12||Mar del Plata|The great race: White attacks on one side, you storm the king on the other.
O-O: White castles. / Nc6: Make White decide what to do in the center. / d5: White closes it. / Ne7: The knight goes to the side where you will attack. / Ne1: White prepares f3 and Nd3. / Nd7: Step aside, so the f-pawn can run. / Be3: White plays on the queen’s side. / f5: The attack begins. Next come f4, g5 and g4, all of them.
# kings-indian|8|g|Sämisch Gambit|White builds a fortress with f3. Give a pawn and wake up your bishop.
f3: White makes e4 unbreakable. / O-O: Castle. / Be3: White wants Qd2 and a long castle. / c5: Offer a pawn! / dxc5: White accepts. / dxc5: Take back and offer the queens as well. / Qxd8: Queens go. / Rxd8: Your rook owns the d-file. / Bxc5: White has the pawn. / Nc6: And you have the diagonal, the file and every good square.
# kings-indian|8||Four Pawns Attack|White takes everything. A center this big is also a big target.
f4: Four pawns in a row. / O-O: Stay calm and castle. / Nf3: White develops. / c5: Hit the center from the side. / d5: White pushes past. / e6: Hit it from the other side. / Be2: White develops. / exd5: Open the e-file. / cxd5: White takes back. / Bg4: Trade this bishop for a knight, and d4 and e5 are yours.
# kings-indian|4||Fianchetto Variation|White copies your bishop. Play it slowly.
Nf3: White develops without e4. / Bg7: Your star piece comes out. / g3: White wants one too. / O-O: Castle. / Bg2: Two bishops stare along two diagonals. / d6: Prepare e5. / O-O: White castles. / Nc6: Provoke d5, or play e5 next.

# fried-liver|9||Black knows the answer|The safe move for Black, and how you keep the extra pawn.
Na5: Instead of taking, the knight chases your bishop. / Bb5+: Check first. / c6: Black gives a pawn for time. / dxc6: Take it. / bxc6: Black attacks your bishop again. / Be2: Home, but not too far. / h6: Black chases the knight as well. / Nf3: Back it goes. / e4: And it is chased again. / Ne5: This square is strong. You are a pawn up, Black has activity.
# fried-liver|10|g|Lolli Attack|Open the center first and take on f7 afterwards.
d4: Throw another log on the fire. / exd4: Black takes. It looks harmless.: mistake / O-O: Castle, so that your rook can join through e1. / Be7: Black attacks your knight. / Nxf7: Now! / Kxf7: The king has to take. / Qf3+: Check, and d5 is in danger again. / Ke6: The king guards his knight and walks into the storm.: mistake / Nc3: One more attacker. If Black takes it, your rook gives check on e1.
# fried-liver|7|g|Traxler Counterattack|Black ignores f7 and attacks yours. Keep your head and keep it simple.
Bc5: Madness! Black lets you have f7. / Bxf7+: Take with the bishop, not with the knight. That is the safe way. / Ke7: The king cannot castle any more. / Bd5: Step back to the middle. You have an extra pawn and the safer king.
# fried-liver|9||Fritz Variation|Black jumps into the center with the knight. Answer with a pawn.
Nd4: The knight looks at c2 and f3. / c3: Ask it to leave. / b5: Black attacks your bishop in return. / Bf1: Strange but strong: here nothing can chase it. / Nxd5: Black takes the pawn. / Ne4: Your knight steps into the middle, and the one on d4 has to move. You stand better.

# vienna|5|g|Vienna Gambit Accepted|If Black takes on f4, the knight has to run all the way home.|Shin
exf4: The natural capture, and a mistake.: mistake / e5: Kick the knight. It has no good square! / Ng8: So it goes back to where it came from. / Nf3: Develop and stop the check on h4. / d6: Black attacks your pawn. / d4: Support it. / dxe5: Black takes. / Qe2: A strong move. The pawn on e5 is pinned, and you win it back with a big lead.
# vienna|4|g|Frankenstein-Dracula|The wildest name in chess, and the position keeps the promise.
Bc4: Leave e4 hanging. / Nxe4: Black takes it. / Qh5: Threaten mate on f7! / Nd6: The only good defense. It also attacks your bishop. / Bb3: Step back. / Nc6: Black develops. / Nb5: Attack the knight that guards f7. / g6: Black chases the queen. / Qf3: Mate on f7 is still a threat. / f5: Black blocks. / Qd5: And again! / Qe7: The only move. / Nxc7+: Fork the king and the rook. / Kd8: The king steps away. / Nxa8: You are a rook up, Black has a fierce attack. Nobody knows who is happier.
# vienna|4||Mieses Variation|A quiet setup with the bishop on g2.
g3: Make room for the bishop. / d5: Black opens the center. / exd5: Take. / Nxd5: Black takes back. / Bg2: Your bishop attacks the knight. / Nxc3: Black trades it. / bxc3: Take towards the center. The b-file and the long diagonal are yours.
# vienna|3||When Black plays Nc6|No knight on f6, so use the bishop.
Nc6: Black develops the other knight. / Bc4: Look at f7. / Nf6: Now this one comes as well. / d3: Protect e4 and open the way for your other bishop. / Bb4: Black pins your knight. / Ne2: Protect it with the other one, and keep the f-pawn free to move.

# kings-gambit|3|g|Falkbeer Countergambit|Black does not take the pawn but offers one of his own.
d5: Black strikes back in the center. / exd5: Take this one, not e5. / e4: A thorn in your position. / d3: Pull it out at once. / Nf6: Black develops. / dxe4: Take. / Nxe4: The knight takes back and stands in the middle. / Nf3: Develop and stop the check on h4. Qe2 will attack the knight.
# kings-gambit|3||Declined with the bishop|Black leaves the pawn and stops you from castling.
Bc5: The bishop looks at g1. And if you take on e5 now, the queen gives check on h4! / Nf3: So develop first. / d6: Black protects e5. / c3: Prepare d4. / Nf6: Black attacks e4. / d4: Take the center. / exd4: Black takes. / cxd4: Two proud pawns. / Bb6: The bishop steps back. / Nc3: Everything is protected, and you have the center.
# kings-gambit|5|g|Kieseritzky Gambit|Black protects the extra pawn. Break up the chain at once.
g5: The classical defense. / h4: Attack the chain before it is ready. / g4: Black pushes on. / Ne5: The knight attacks g4 and f7. / Nf6: Black develops and protects. / Bc4: Two attackers on f7. / d5: Black blocks the bishop. / exd5: Take. / Bd6: Black attacks your knight. / d4: Protect it and open the way to f4.
# kings-gambit|5|g|Muzio Gambit|Give a whole knight for the attack. The most romantic opening there is.
g5: Black protects the pawn. / Bc4: Develop and ignore what is coming. / g4: Black attacks the knight. / O-O: Leave it there! / gxf3: Black takes it. / Qxf3: Queen, rook and bishop all look at f7. / Qf6: Black defends. / e5: Give another pawn to open the file. / Qxe5: Black takes. / d3: Open the way for your bishop. You are a knight down and every piece is attacking. Great fun, but not for careful days.
# kings-gambit|4||Bishop’s Gambit|Let Black give check on h4. Your king does not mind.
Bc4: Develop the bishop first. / Nf6: Black attacks e4. / Nc3: Protect it. / c6: Black wants d5. / Bb3: Step back before it comes. / d5: There it is. / exd5: Take. / cxd5: Black takes back. / d4: Now you attack f4, and your pieces come out easily.

# english|1||Symmetrical Variation|Black copies you. Two dragons look at each other.|Shin
c5: The same pawn on the other side. / Nc3: Take aim at d5. / Nc6: Black takes aim at d4. / g3: Make room for the bishop. / g6: Copied again. / Bg2: Out it comes. / Bg7: Of course. / Nf3: Develop and look at d4. / Nf6: Black does the same. / O-O: You castle first. Being one move ahead is all you need.
# english|7||Four Knights with Bb4|Black attacks your knight. Let them have it.
Bb4: The bishop wants to trade itself for the knight. / Bg2: Keep developing. / O-O: Black castles. / O-O: So do you. / e4: Black chases your knight. / Ng5: Go forward and attack the pawn. / Bxc3: Black trades. / bxc3: Take towards the center. / Re8: Black protects e4. / f3: And you take it apart. You have two bishops and an open f-file soon.
# english|3||Botvinnik System|A wall of pawns on light squares, with a strong bishop behind it.
Nc6: Black develops. / g3: Make room for the bishop. / g6: Black plans the same. / Bg2: Out it comes. / Bg7: Both bishops are in place. / e4: The Botvinnik System: c4, d3 and e4 hold d5 forever. / d6: Black opens the other bishop. / Nge2: Leave f3 free, so that you can push the f-pawn later.
# english|1||Agincourt Defense|Black builds a solid center, you press from the side.
e6: Black prepares d5. / Nf3: Develop and watch e5. / d5: Here it is. / g3: Your bishop will look at it. / Nf6: Black develops. / Bg2: There. / Be7: Black gets ready to castle. / O-O: You are already safe. / O-O: So is Black. / b3: The other bishop gets a long diagonal too.

# french|4||Winawer Variation|Pin the knight and give up a bishop to ruin White’s pawns.
Nc3: White protects e4. / Bb4: Pin the protector. / e5: White pushes past. / c5: Attack the bottom of the chain. / a3: White asks the bishop. / Bxc3+: Take! / bxc3: White’s pawns are a mess now. / Ne7: This knight guards g7 and goes to f5 or c6.
# french|4||Classical Variation|Attack e4 with the knight and let White push.
Nc3: White protects e4. / Nf6: Attack it again. / Bg5: White pins the knight. / Be7: Break the pin. / e5: White pushes. / Nfd7: Step back and offer the bishops. / Bxe7: White trades. / Qxe7: Take back. / f4: White supports e5. / O-O: Castle. Then hit the chain with c5.
# french|4||Tarrasch Variation|White avoids the pin. Open the center for your pieces.
Nd2: The knight goes here, so that Bb4 does nothing. / c5: Strike at once. / exd5: White takes. / exd5: Take back and free your bishop on c8. / Ngf3: White develops. / Nc6: Attack d4. / Bb5: White pins the knight. / Bd6: Develop and get ready to castle. Your pieces are very free.
# french|4||Exchange Variation|The quietest answer. Your bad bishop is suddenly a good one.
exd5: White trades. / exd5: Look, the bishop on c8 can move! / Nf3: White develops. / Nf6: So do you. / Bd3: White develops. / Bd6: You copy it. / O-O: White castles. / O-O: A completely equal game. Whoever has more ideas will win.
# french|10|g|Milner-Barry Gambit|White gives two pawns for an attack. Take them one by one and stay careful.
Bd3: White leaves d4 hanging, or so it seems. / cxd4: Take once. / cxd4: White takes back. / Bd7: Do not take yet! First stop the check on b5 that would win your queen. / O-O: White castles. / Nxd4: Now it is safe. / Nxd4: White trades. / Qxd4: You have a pawn. / Nc3: White develops fast. / a6: Keep the knight out of b5. You are a pawn up, and White has an attack to show for it.

# dragon|16||Yugoslav Attack with Bc4|The sharpest fight in chess: both sides attack a king.
Bc4: White stops d5 and looks at f7. / Bd7: Develop and clear the c-file. / O-O-O: White castles long. Now it is a race. / Rc8: Your rook looks at the white king. / Bb3: White tucks the bishop away. / Ne5: The knight heads for c4. / h4: White starts the storm. / h5: Stop it. Now you have time for your own attack.
# dragon|16|g|The d5 break|When White castles long at once, open the center.
O-O-O: White castles and forgets about d5. / d5: Strike in the center, even though it can be taken. / exd5: White takes. / Nxd5: Take back. / Nxc6: White trades. / bxc6: The b-file opens, right in front of the white king. / Bd4: White wants to trade your dragon. / e5: Say no and take space. / Bc5: The bishop attacks your rook. / Be6: Let it! If White takes the rook, your queen takes back and the dark squares are yours.
# dragon|9||Najdorf Variation|One tiny pawn move instead of the dragon. The most famous Sicilian of them all.
a6: The Najdorf! Nothing white may land on b5 now, and you keep every plan open. / Be3: White gets ready for a storm with f3, Qd2 and g4. / e5: Kick the knight and take space. / Nb3: White steps back. / Be6: Cover d5, your only weak square. / f3: White makes e4 solid. / Be7: Develop and get ready to castle. / Qd2: White wants to castle long. / O-O: Castle. / O-O-O: White does too, on the other side. The race is on. / Nbd7: Now every piece has a job. / g4: White runs at your king. / b5: And you run at White’s.
# dragon|3||Sveshnikov Variation|Give up a square in the center and get an army that wants to play.
Nc6: The knight comes first this time. / d4: White opens the center. / cxd4: Trade. / Nxd4: White takes back. / Nf6: Attack e4. / Nc3: White defends. / e5: The Sveshnikov! Chase the knight, even though d5 becomes a hole. / Ndb5: White looks at d6. / d6: Shut the door. / Bg5: White pins the guard of d5. / a6: Send the knight away. / Na3: To the edge of the board. / b5: Now b4 would attack both knights. / Bxf6: White removes your knight. / gxf6: Take back with the pawn. The g-file is open for you. / Nd5: White takes the hole. / f5: And you hit the center. Your bishops are ready.
# dragon|10||Classical Variation|White plays quietly and castles short.
Be2: No storm this time. / Bg7: The dragon wakes up. / O-O: White castles. / O-O: You too. / Be3: White develops. / Nc6: Attack d4. / Nb3: White steps aside. / Be6: Take control of c4 and get ready for d5.
# dragon|10||Levenfish Attack|White wants to push e5 early. Trade one knight and you are fine.
f4: White threatens e5. / Nc6: Cover e5 and attack d4. / Nxc6: White trades. / bxc6: Take back towards the center. / e5: White pushes anyway. / Nd7: Step back. The white pawns are stretched, and you will pick at them.
# dragon|3||Accelerated Dragon|Skip d6. Maybe you can play d5 in one go later.
Nc6: Develop first. / d4: White opens the center. / cxd4: Trade. / Nxd4: White takes back. / g6: Make room for the bishop right away. / Nc3: White develops. / Bg7: It already attacks d4. / Be3: White protects the knight. / Nf6: Develop. / Bc4: White stops d5 for now. / O-O: Castle. If the bishop ever leaves, push d5!

# grunfeld|4||White plays g3|A quiet wall against your bishop. You take the center and develop with ease.
g3: White wants the long diagonal too. / Bg7: Take your side of it. / Bg2: The bishops look at each other. / d5: Strike at the center all the same. / cxd5: White takes. / Nxd5: Take back with the knight. / Nf3: White develops. / O-O: Castle. / O-O: White castles. / Nb6: Out of the way of e4, and ready to put pressure on d4 with Nc6.
# grunfeld|12||Classical Exchange|White puts the knight on e2, where your bishop cannot pin it.
Bc4: White looks at f7. / c5: Attack the center as always. / Ne2: White protects d4. / Nc6: One more attacker. / Be3: One more defender. / O-O: King safe. / O-O: White castles too. / Bg4: Annoy the knight that guards d4. / f3: White chases the bishop. / Na5: And you chase White’s. A famous position with a hundred years of games behind it.
# grunfeld|6||Russian System|White brings the queen to win the center. Make her run.
Nf3: White develops first. / Bg7: So do you. / Qb3: The queen attacks d5. / dxc4: Give up the center for a moment. / Qxc4: She has to take back. / O-O: Castle. / e4: White has a lovely center. / a6: Prepare b5. The queen will have to move again, and that is your chance.
# grunfeld|6|g|Grünfeld Gambit|Castle and let White win a pawn. It costs too much time.
Bf4: White develops the bishop first. / Bg7: You develop yours. / e3: White makes d4 solid. / O-O: The gambit: you simply castle. / cxd5: White takes. / Nxd5: Take back. / Nxd5: White trades. / Qxd5: Your queen stands well in the middle. / Bxc7: White takes the pawn. / Nc6: You are far ahead in development, and e5 is coming.

# danish|5||Declined with d5|The best way to say no. A lively game with equal chances.
d5: Black gives a pawn back to the center. / exd5: Take. / Qxd5: The queen takes back. / cxd4: You have a lone pawn and free pieces. / Nc6: Black attacks it. / Nf3: Protect it. / Bg4: Black pins the knight. / Be2: Break the pin. Nc3 will chase the queen next.
# danish|6|g|Only one pawn|Take back with the knight, if two pawns are too many for you.
Nxc3: One pawn down, and your knight is out already. / Nc6: Black develops. / Bc4: Aim at f7. / Bb4: Black pins the knight. / Nf3: Develop the other one. / d6: Black opens the bishop. / O-O: Castle. You have open lines and a lead.
# danish|9|g|If Black checks on b4|Black grabs a third pawn and castles straight into your bishops.
Bb4+: Black checks before anything else. / Nc3: Block it with a new piece. / Nf6: Black develops and attacks e4. / Ne2: Protect c3 and get ready to castle. / Nxe4: Black takes a third pawn. That is too greedy.: mistake / O-O: Let it go, and castle. / Nxc3: Black trades knights. / Nxc3: Take back. / Bxc3: Black trades again. / Bxc3: Now your two bishops own the board. / O-O: Castling looks safe, and it loses.: blunder / Qg4: Mate on g7 is the threat. / g6: The only way to stop it. / Qd4: Queen and bishop on one diagonal. Mate on g7 or h8 is coming, and Black can only give the queen to delay it.
# danish|9|g|If Black holds on with d6|Black stays solid. You attack b7 and e6 at the same time.
d6: Black protects the center and opens the bishop. / Nf3: Develop. / Nc6: Black develops too. / O-O: Castle. / Be6: Black wants to trade your best bishop. / Bxe6: Trade, it opens a way in. / fxe6: Black takes back. / Qb3: Attack e6 and b7 together. / Qd7: The queen protects both. / Ng5: Attack e6 again and keep the pressure on.

# benko|6||Declined with a4|White does not want your pawn. Fine, keep some space.
a4: White attacks b5 instead. / b4: Push past and take c3 away from the knight. / Nd2: It takes another road. / g6: Your bishop goes to the long diagonal anyway. / e4: White takes the center. / d6: Stop e5. / Ngf3: White develops. / Bg7: And you have a comfortable game without giving anything.
# benko|8||White gives it back|White closes the a-file with b6. Take the pawn with the queen.
b6: White returns the pawn, so your rook gets no open file. / Qxb6: Take it. She looks at b2. / Nc3: White develops. / d6: Hold e5. / e4: White builds the center. / g6: Make room for the bishop. / Nf3: White develops. / Bg7: Equal pawns and a good plan: e6, to break up the center.
# benko|8||White holds on with e3|White protects b5 with the bishop. You win the pawn back with a fork of your own.
e3: White lets the bishop protect b5. / axb5: Take, and open the a-file. / Bxb5: White takes back. / Qa5+: Check! The queen looks at b5 as well. / Nc3: White protects the bishop. / Bb7: Now d5 is attacked twice. / Ne2: White protects c3 and forgets d5. / Nxd5: There is your pawn. / O-O: White castles. / Nxc3: Trade the knights. / Nxc3: White takes back. / e6: Equal pawns, and your bishop has the long diagonal.
# benko|12||Fianchetto Variation|White keeps castling and builds a quiet wall.
Nf3: White develops. / g6: Prepare the long diagonal. / g3: White wants to castle behind a bishop. / Bg7: The main star of the Benko. / Bg2: White’s bishop protects the king and d5. / Nbd7: Develop and look at c5 and e5. / O-O: White castles. / O-O: You castle. Now put your rooks on the a- and b-files.

# budapest|12|g|Kieninger Trap|The trap that made this gambit famous.
a3: White chases the bishop and does not see it.: blunder / Ngxe5: Ignore the attack and take in the center. / axb4: White takes the bishop.: blunder / Nd3#: Checkmate! The pawn on e2 is pinned, and the king has no square.
# budapest|6||White builds with e4|White gives the pawn back and takes the whole center.
e4: White supports nothing and takes space. / Nxe5: Take your pawn back. / f4: White chases the knight. / Nec6: It goes back and looks at d4. / Nf3: White develops. / Bc5: A strong bishop. White cannot castle for a while.
# budapest|6||White develops quietly|Your rook finds a surprising way into the attack.
Nf3: White protects the pawn. / Bc5: Aim at f2. / e3: White closes the diagonal. / Nc6: Attack e5 with a second knight. / Nc3: White develops. / O-O: Castle. / Be2: White prepares to castle. / Ngxe5: Now take the pawn. / Nxe5: White trades. / Nxe5: Take back. / O-O: White castles. / Re8: From here the rook can swing over to e6 and h6, straight at the king.
# budapest|5|g|Fajarowicz Variation|A rare sideline: go to the middle instead of chasing the pawn.
Ne4: The knight jumps forward. / Nf3: White develops. / Nc6: So do you. / a3: White stops the check on b4. / d6: Offer the pawn for good. / exd6: White takes and helps you.: mistake / Bxd6: Three pieces out against one. That is worth a pawn when White is not careful.

# stafford|8|g|If White pushes e5|One more trap, and this one wins the queen.
e5: White chases the knight. / Ne4: Jump into the middle. / d3: White attacks it. It looks strong.: mistake / Bc5: Leave it there! You attack f2. / dxe4: White takes the knight.: blunder / Bxf2+: Take the pawn with check. / Kxf2: The king has to take, and the queen loses her guard. / Qxd1: The queen is yours.
# stafford|8|g|If White castles too early|White develops quickly and castles into an open file.
Nc3: White develops. / Bc5: Your bishop aims at f2. / Be2: White wants to castle. / h5: A strange move with a clear plan: the knight on g4 cannot be chased. / O-O: White castles right into it.: mistake / Ng4: Attack f2, and look at h2. / h3: White attacks the knight. / Qf6: Leave it there! Three of your pieces look at f2 now. / hxg4: White takes the knight.: blunder / hxg4: Now your rook sees the whole h-file. / g3: White stops the queen on h2. / Qh6: Nothing stops her on h1. Mate next move.
# stafford|6||If White steps back|White does not take on c6. You win the pawn back at once.
Nf3: White goes home with the knight and gives the pawn back.: mistake / Nxe4: Take it. / d4: White takes the center. / d5: You take your share and protect the knight. / Bd3: White attacks it. / Be7: Develop and get ready to castle. / O-O: White castles. / O-O: You castle. An equal, honest game.
# stafford|10||When White knows it|A careful White keeps the pawn. Here is how to make it hard.
Be2: White develops and stops the tricks. / h5: Prepare a knight on g4 that nobody can chase away. / c3: White wants d4. / Ng4: Attack f2 twice. / d4: White blocks the bishop’s way. / Qh4: The queen joins in, and mate on f2 is a threat. / g3: White has to weaken the king. / Qf6: Keep looking at f2. Honestly, White is much better here. Save this opening for quick games with friends.
`.trim().split('\n# ').map(block => {
  const [head, body] = block.replace(/^# /, '').split('\n'), [id, at, g, name, idea, fan] = head.split('|').map(x => x.trim()), main = OPENINGS.find(o => o.id === id);
  if (!main) throw new Error('No opening called ' + id);
  // A move may carry a rating after its text: "a3: text: blunder".
  const own = body.trim().split(' / ').map(t => { const i = t.indexOf(': '), rest = t.slice(i + 2), r = /^(.*): (mistake|blunder|great)$/.exec(rest); return r ? [t.slice(0, i), r[1], r[2]] : [t.slice(0, i), rest]; });
  return { id: id + '/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), parent: id, at: +at, gambit: g === 'g', name, idea, fan: fan || null, side: main.side, level: main.level, own, line: main.line.slice(0, +at).concat(own) };
});
// An opening or a variation by its id, and the variations of an opening in the order in which they leave the main line.
const opening = id => OPENINGS.find(o => o.id === id) || VARIATIONS.find(v => v.id === id);
const branches = id => VARIATIONS.filter(v => v.parent === id).sort((a, b) => a.at - b.at);
/* Some lessons have to be earned. A reward opens its lessons the first time its bot is beaten, and they stay open on this device.
   `show` is the lesson a reward leads to, `opens` says which lessons it opens. */
const REWARDS = [{ id: 'hobbes-gambit', bot: 'hobbes', name: 'Hobbes Gambit', what: 'A new Special opening for Black', show: 'scandinavian/hobbes-gambit', opens: id => id.startsWith('scandinavian/hobbes-gambit') }];
const Rewards = {
  got: id => typeof Store !== 'undefined' && !!Store.get('rewards', {})[id],
  // The reward that still keeps a lesson shut, or null.
  lock: id => REWARDS.find(r => r.opens(id) && !Rewards.got(r.id)) || null,
  // A win against `bot`: what it earns for the first time.
  win(bot) {
    const had = Store.get('rewards', {}), now = REWARDS.filter(r => r.bot === bot && !had[r.id]);
    if (now.length) { for (const r of now) had[r.id] = Date.now(); Store.set('rewards', had); }
    return now;
  }
};
