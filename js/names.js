/* The names of the openings, for the label beside the board. One per line: the name, a bar, and the moves that lead there. The position counts and
   not the way to it, so another order of moves gets the same name. The last name that was reached stays on the label. */
const OPENING_NAMES = `
King’s Pawn Opening|e4
King’s Pawn Game|e4 e5
Center Game|e4 e5 d4
Center Game Accepted|e4 e5 d4 exd4 Qxd4
Danish Gambit|e4 e5 d4 exd4 c3
Danish Gambit Accepted|e4 e5 d4 exd4 c3 dxc3 Bc4
Portuguese Opening|e4 e5 Bb5
Wayward Queen Attack|e4 e5 Qh5
Napoleon Attack|e4 e5 Qf3
Alapin’s Opening|e4 e5 Ne2
Bongcloud Attack|e4 e5 Ke2
Bishop’s Opening|e4 e5 Bc4
Bishop’s Opening: Berlin Defense|e4 e5 Bc4 Nf6
Bishop’s Opening: Classical Defense|e4 e5 Bc4 Bc5
Bishop’s Opening: Ponziani Gambit|e4 e5 Bc4 Nf6 d4
Bishop’s Opening: Vienna Hybrid|e4 e5 Bc4 Nf6 d3 Nc6 Nc3
Vienna Game|e4 e5 Nc3
Vienna Game: Falkbeer Variation|e4 e5 Nc3 Nf6
Vienna Game: Max Lange Defense|e4 e5 Nc3 Nc6
Vienna Game: Stanley Variation|e4 e5 Nc3 Nf6 Bc4
Vienna Game: Frankenstein-Dracula Variation|e4 e5 Nc3 Nf6 Bc4 Nxe4
Vienna Game: Mieses Variation|e4 e5 Nc3 Nf6 g3
Vienna Gambit|e4 e5 Nc3 Nf6 f4
Vienna Gambit|e4 e5 Nc3 Nc6 f4
Vienna Gambit Accepted|e4 e5 Nc3 Nf6 f4 exf4
Vienna Gambit: Main Line|e4 e5 Nc3 Nf6 f4 d5
Vienna Gambit: Breyer Variation|e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7
King’s Gambit|e4 e5 f4
King’s Gambit Accepted|e4 e5 f4 exf4
King’s Gambit Accepted: Bishop’s Gambit|e4 e5 f4 exf4 Bc4
King’s Gambit Accepted: King’s Knight Gambit|e4 e5 f4 exf4 Nf3
King’s Gambit Accepted: Classical|e4 e5 f4 exf4 Nf3 g5
King’s Gambit Accepted: Kieseritzky Gambit|e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5
King’s Gambit Accepted: Muzio Gambit|e4 e5 f4 exf4 Nf3 g5 Bc4 g4 O-O
King’s Gambit Accepted: Fischer Defense|e4 e5 f4 exf4 Nf3 d6
King’s Gambit Accepted: Modern Defense|e4 e5 f4 exf4 Nf3 d5
King’s Gambit Accepted: Cunningham Defense|e4 e5 f4 exf4 Nf3 Be7
King’s Gambit Accepted: Schallopp Defense|e4 e5 f4 exf4 Nf3 Nf6
King’s Gambit Declined: Classical|e4 e5 f4 Bc5
King’s Gambit: Falkbeer Countergambit|e4 e5 f4 d5
King’s Knight Opening|e4 e5 Nf3
Damiano Defense|e4 e5 Nf3 f6
Damiano Defense: Knight Sacrifice|e4 e5 Nf3 f6 Nxe5
Elephant Gambit|e4 e5 Nf3 d5
Latvian Gambit|e4 e5 Nf3 f5
Gunderam Defense|e4 e5 Nf3 Qe7
Greco Defense|e4 e5 Nf3 Qf6
Philidor Defense|e4 e5 Nf3 d6
Philidor Defense: Exchange|e4 e5 Nf3 d6 d4 exd4
Philidor Defense: Hanham Variation|e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7
Philidor Defense: Countergambit|e4 e5 Nf3 d6 d4 f5
Petrov’s Defense|e4 e5 Nf3 Nf6
Petrov’s Defense: Classical Attack|e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4
Petrov’s Defense: Nimzowitsch Attack|e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3
Petrov’s Defense: Cochrane Gambit|e4 e5 Nf3 Nf6 Nxe5 d6 Nxf7
Petrov’s Defense: Stafford Gambit|e4 e5 Nf3 Nf6 Nxe5 Nc6
Petrov’s Defense: Steinitz Attack|e4 e5 Nf3 Nf6 d4
Petrov’s Defense: Three Knights|e4 e5 Nf3 Nf6 Nc3
King’s Knight Opening: Normal Variation|e4 e5 Nf3 Nc6
Ponziani Opening|e4 e5 Nf3 Nc6 c3
Three Knights Opening|e4 e5 Nf3 Nc6 Nc3
Four Knights Game|e4 e5 Nf3 Nc6 Nc3 Nf6
Four Knights Game: Spanish Variation|e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5
Four Knights Game: Italian Variation|e4 e5 Nf3 Nc6 Nc3 Nf6 Bc4
Four Knights Game: Scotch Variation|e4 e5 Nf3 Nc6 Nc3 Nf6 d4
Four Knights Game: Halloween Gambit|e4 e5 Nf3 Nc6 Nc3 Nf6 Nxe5
Scotch Game|e4 e5 Nf3 Nc6 d4
Scotch Gambit|e4 e5 Nf3 Nc6 d4 exd4 Bc4
Scotch Game: Göring Gambit|e4 e5 Nf3 Nc6 d4 exd4 c3
Scotch Game: Classical|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5
Scotch Game: Potter Variation|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nb3
Scotch Game: Steinitz Variation|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Qh4
Scotch Game: Schmidt Variation|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6
Scotch Game: Scotch Four Knights|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3
Scotch Game: Mieses Variation|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5
Italian Game|e4 e5 Nf3 Nc6 Bc4
Italian Game: Hungarian Defense|e4 e5 Nf3 Nc6 Bc4 Be7
Italian Game: Paris Defense|e4 e5 Nf3 Nc6 Bc4 d6
Italian Game: Rousseau Gambit|e4 e5 Nf3 Nc6 Bc4 f5
Italian Game: Blackburne Shilling Gambit|e4 e5 Nf3 Nc6 Bc4 Nd4
Italian Game: Giuoco Piano|e4 e5 Nf3 Nc6 Bc4 Bc5
Italian Game: Giuoco Pianissimo|e4 e5 Nf3 Nc6 Bc4 Bc5 d3
Italian Game: Giuoco Pianissimo|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3
Italian Game: Classical Variation|e4 e5 Nf3 Nc6 Bc4 Bc5 c3
Italian Game: Center Attack|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4
Italian Game: Jerome Gambit|e4 e5 Nf3 Nc6 Bc4 Bc5 Bxf7+
Evans Gambit|e4 e5 Nf3 Nc6 Bc4 Bc5 b4
Evans Gambit Accepted|e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4
Evans Gambit Declined|e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6
Italian Game: Two Knights|e4 e5 Nf3 Nc6 Bc4 Nf6
Two Knights: Modern Bishop’s Opening|e4 e5 Nf3 Nc6 Bc4 Nf6 d3
Two Knights: Open Variation|e4 e5 Nf3 Nc6 Bc4 Nf6 d4
Two Knights: Max Lange Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Bc5 e5
Two Knights: Knight Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5
Two Knights: Traxler Counterattack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5
Two Knights: Polerio Defense|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5
Two Knights: Fritz Variation|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nd4
Two Knights: Ulvestad Variation|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 b5
Two Knights: Lolli Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 d4
Fried Liver Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7
Ruy Lopez|e4 e5 Nf3 Nc6 Bb5
Ruy Lopez: Steinitz Defense|e4 e5 Nf3 Nc6 Bb5 d6
Ruy Lopez: Classical Defense|e4 e5 Nf3 Nc6 Bb5 Bc5
Ruy Lopez: Schliemann Defense|e4 e5 Nf3 Nc6 Bb5 f5
Ruy Lopez: Bird’s Defense|e4 e5 Nf3 Nc6 Bb5 Nd4
Ruy Lopez: Cozio Defense|e4 e5 Nf3 Nc6 Bb5 Nge7
Ruy Lopez: Smyslov Defense|e4 e5 Nf3 Nc6 Bb5 g6
Ruy Lopez: Berlin Defense|e4 e5 Nf3 Nc6 Bb5 Nf6
Ruy Lopez: Berlin Wall|e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8
Ruy Lopez: Morphy Defense|e4 e5 Nf3 Nc6 Bb5 a6
Ruy Lopez: Exchange Variation|e4 e5 Nf3 Nc6 Bb5 a6 Bxc6
Ruy Lopez: Modern Steinitz Defense|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6
Ruy Lopez: Open|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4
Ruy Lopez: Møller Defense|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Bc5
Ruy Lopez: Arkhangelsk Variation|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3 Bb7
Ruy Lopez: Closed|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7
Ruy Lopez: Marshall Attack|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5
Ruy Lopez: Closed Main Line|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3
Ruy Lopez: Chigorin Defense|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5
Ruy Lopez: Breyer Variation|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8
Ruy Lopez: Zaitsev Variation|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Bb7
Sicilian Defense|e4 c5
Sicilian Defense: Closed|e4 c5 Nc3
Sicilian Defense: Grand Prix Attack|e4 c5 Nc3 Nc6 f4
Sicilian Defense: Alapin Variation|e4 c5 c3
Sicilian Defense: Smith-Morra Gambit|e4 c5 d4 cxd4 c3
Sicilian Defense: Smith-Morra Accepted|e4 c5 d4 cxd4 c3 dxc3 Nxc3
Sicilian Defense: Wing Gambit|e4 c5 b4
Sicilian Defense: Bowdler Attack|e4 c5 Bc4
Sicilian Defense: McDonnell Attack|e4 c5 f4
Sicilian Defense: Modern Variations|e4 c5 Nf3 d6
Sicilian Defense: Old Sicilian|e4 c5 Nf3 Nc6
Sicilian Defense: French Variation|e4 c5 Nf3 e6
Sicilian Defense: Hyperaccelerated Dragon|e4 c5 Nf3 g6
Sicilian Defense: O’Kelly Variation|e4 c5 Nf3 a6
Sicilian Defense: Nimzowitsch Variation|e4 c5 Nf3 Nf6
Sicilian Defense: Moscow Variation|e4 c5 Nf3 d6 Bb5+
Sicilian Defense: Rossolimo Variation|e4 c5 Nf3 Nc6 Bb5
Sicilian Defense: Open|e4 c5 Nf3 d6 d4
Sicilian Defense: Open|e4 c5 Nf3 Nc6 d4
Sicilian Defense: Open|e4 c5 Nf3 e6 d4
Sicilian Defense: Chekhover Variation|e4 c5 Nf3 d6 d4 cxd4 Qxd4
Sicilian Defense: Kan Variation|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6
Sicilian Defense: Taimanov Variation|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6
Sicilian Defense: Pin Variation|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Bb4
Sicilian Defense: Four Knights|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6
Sicilian Defense: Accelerated Dragon|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6
Sicilian Defense: Maróczy Bind|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4
Sicilian Defense: Kalashnikov Variation|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5
Sicilian Defense: Sveshnikov Variation|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5
Sicilian Defense: Classical|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6
Sicilian Defense: Richter-Rauzer Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5
Sicilian Defense: Scheveningen Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6
Sicilian Defense: Keres Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 g4
Sicilian Defense: Najdorf|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6
Najdorf: English Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3
Najdorf: Main Line|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5
Najdorf: Opočenský Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2
Najdorf: Fischer-Sozin Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4
Najdorf: Adams Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 h3
Najdorf: Amsterdam Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 f4
Sicilian Defense: Dragon|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6
Dragon: Levenfish Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 f4
Dragon: Classical|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be2
Dragon: Yugoslav Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3
French Defense|e4 e6
French Defense: Knight Variation|e4 e6 Nf3
French Defense: King’s Indian Attack|e4 e6 d3
French Defense: Chigorin Variation|e4 e6 Qe2
French Defense: Normal Variation|e4 e6 d4 d5
French Defense: Exchange|e4 e6 d4 d5 exd5
French Defense: Advance|e4 e6 d4 d5 e5
French Defense: Advance, Main Line|e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3
French Defense: Milner-Barry Gambit|e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3
French Defense: Tarrasch|e4 e6 d4 d5 Nd2
French Defense: Paulsen Variation|e4 e6 d4 d5 Nc3
French Defense: Rubinstein Variation|e4 e6 d4 d5 Nc3 dxe4
French Defense: Winawer|e4 e6 d4 d5 Nc3 Bb4
French Defense: Classical|e4 e6 d4 d5 Nc3 Nf6
French Defense: Steinitz Variation|e4 e6 d4 d5 Nc3 Nf6 e5
French Defense: Burn Variation|e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4
French Defense: MacCutcheon Variation|e4 e6 d4 d5 Nc3 Nf6 Bg5 Bb4
Caro-Kann Defense|e4 c6
Caro-Kann: Accelerated Panov|e4 c6 c4
Caro-Kann: Hillbilly Attack|e4 c6 Bc4
Caro-Kann: Breyer Variation|e4 c6 d3
Caro-Kann: Two Knights|e4 c6 Nc3 d5 Nf3
Caro-Kann: Exchange|e4 c6 d4 d5 exd5
Caro-Kann: Panov Attack|e4 c6 d4 d5 exd5 cxd5 c4
Caro-Kann: Fantasy Variation|e4 c6 d4 d5 f3
Caro-Kann: Advance|e4 c6 d4 d5 e5
Caro-Kann: Advance, Short Variation|e4 c6 d4 d5 e5 Bf5 Nf3
Caro-Kann: Botvinnik-Carls Defense|e4 c6 d4 d5 e5 c5
Caro-Kann: Main Line|e4 c6 d4 d5 Nc3
Caro-Kann: Karpov Variation|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7
Caro-Kann: Classical|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5
Caro-Kann: Bronstein-Larsen Variation|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ gxf6
Caro-Kann: Tartakower Variation|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6
Scandinavian Defense|e4 d5
Scandinavian: Mieses-Kotroc|e4 d5 exd5 Qxd5
Scandinavian: Main Line|e4 d5 exd5 Qxd5 Nc3 Qa5
Scandinavian: Gubinsky-Melts Defense|e4 d5 exd5 Qxd5 Nc3 Qd6
Scandinavian: Valencian|e4 d5 exd5 Qxd5 Nc3 Qd8
Scandinavian: Modern|e4 d5 exd5 Nf6
Scandinavian: Portuguese Gambit|e4 d5 exd5 Nf6 d4 Bg4
Scandinavian: Icelandic Gambit|e4 d5 exd5 Nf6 c4 e6
Scandinavian: Blackburne-Kloosterboer Gambit|e4 d5 exd5 c6
Pirc Defense|e4 d6
Pirc Defense: Main Line|e4 d6 d4 Nf6 Nc3 g6
Pirc Defense: Austrian Attack|e4 d6 d4 Nf6 Nc3 g6 f4
Pirc Defense: Classical|e4 d6 d4 Nf6 Nc3 g6 Nf3
Pirc Defense: 150 Attack|e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2
Pirc Defense: Czech Defense|e4 d6 d4 Nf6 Nc3 c6
Modern Defense|e4 g6
Modern Defense: Standard Line|e4 g6 d4 Bg7 Nc3
Alekhine’s Defense|e4 Nf6
Alekhine’s Defense: Normal Variation|e4 Nf6 e5 Nd5
Alekhine’s Defense: Two Pawns Attack|e4 Nf6 e5 Nd5 c4 Nb6 c5
Alekhine’s Defense: Four Pawns Attack|e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4
Alekhine’s Defense: Modern Variation|e4 Nf6 e5 Nd5 d4 d6 Nf3
Alekhine’s Defense: Scandinavian Variation|e4 Nf6 Nc3 d5
Nimzowitsch Defense|e4 Nc6
Nimzowitsch Defense: Scandinavian Variation|e4 Nc6 d4 d5
Nimzowitsch Defense: Kennedy Variation|e4 Nc6 d4 e5
Owen’s Defense|e4 b6
St. George Defense|e4 a6
Borg Defense|e4 g5
Fred Defense|e4 f5
Queen’s Pawn Opening|d4
Queen’s Pawn Game|d4 d5
Queen’s Pawn Game: Zukertort Variation|d4 d5 Nf3
Queen’s Pawn Game: Colle System|d4 d5 Nf3 Nf6 e3
Queen’s Pawn Game: Levitsky Attack|d4 d5 Bg5
Queen’s Pawn Game: Stonewall Attack|d4 d5 e3 Nf6 Bd3 c5 c3 Nc6 f4
Blackmar-Diemer Gambit|d4 d5 e4
Blackmar-Diemer Gambit Accepted|d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3
Richter-Veresov Attack|d4 d5 Nc3 Nf6 Bg5
Rapport-Jobava System|d4 d5 Nc3 Nf6 Bf4
London System|d4 d5 Bf4
London System|d4 Nf6 Bf4
London System|d4 d5 Nf3 Nf6 Bf4
London System|d4 Nf6 Nf3 e6 Bf4
London System|d4 Nf6 Nf3 g6 Bf4
Queen’s Gambit|d4 d5 c4
Queen’s Gambit Accepted|d4 d5 c4 dxc4
Queen’s Gambit Accepted: Central Variation|d4 d5 c4 dxc4 e4
Queen’s Gambit Accepted: Classical Defense|d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5
Queen’s Gambit: Chigorin Defense|d4 d5 c4 Nc6
Queen’s Gambit: Albin Countergambit|d4 d5 c4 e5
Queen’s Gambit: Baltic Defense|d4 d5 c4 Bf5
Queen’s Gambit: Austrian Defense|d4 d5 c4 c5
Queen’s Gambit: Marshall Defense|d4 d5 c4 Nf6
Queen’s Gambit Declined|d4 d5 c4 e6
Queen’s Gambit Declined: Exchange|d4 d5 c4 e6 Nc3 Nf6 cxd5
Queen’s Gambit Declined: Modern Variation|d4 d5 c4 e6 Nc3 Nf6 Bg5
Queen’s Gambit Declined: Orthodox Defense|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7
Queen’s Gambit Declined: Lasker Defense|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 Ne4
Queen’s Gambit Declined: Tartakower Defense|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6
Queen’s Gambit Declined: Cambridge Springs|d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5
Queen’s Gambit Declined: Ragozin Defense|d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4
Queen’s Gambit Declined: Vienna Variation|d4 d5 c4 e6 Nc3 Nf6 Nf3 dxc4
Queen’s Gambit Declined: Harrwitz Attack|d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4
Tarrasch Defense|d4 d5 c4 e6 Nc3 c5
Semi-Tarrasch Defense|d4 d5 c4 e6 Nc3 Nf6 Nf3 c5
Slav Defense|d4 d5 c4 c6
Slav Defense: Exchange|d4 d5 c4 c6 cxd5 cxd5
Slav Defense: Modern Line|d4 d5 c4 c6 Nf3
Slav Defense: Winawer Countergambit|d4 d5 c4 c6 Nc3 e5
Slav Defense: Chebanenko Variation|d4 d5 c4 c6 Nf3 Nf6 Nc3 a6
Slav Defense: Czech Variation|d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5
Semi-Slav Defense|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6
Semi-Slav Defense: Meran Variation|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5
Semi-Slav Defense: Botvinnik System|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4
Semi-Slav Defense: Moscow Variation|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 h6
Indian Game|d4 Nf6
Trompowsky Attack|d4 Nf6 Bg5
Torre Attack|d4 Nf6 Nf3 e6 Bg5
Torre Attack|d4 Nf6 Nf3 g6 Bg5
Indian Game: Normal Variation|d4 Nf6 c4
Budapest Gambit|d4 Nf6 c4 e5
Budapest Gambit: Fajarowicz Variation|d4 Nf6 c4 e5 dxe5 Ne4
Old Indian Defense|d4 Nf6 c4 d6
Catalan Opening|d4 Nf6 c4 e6 g3
Catalan Opening: Open Defense|d4 Nf6 c4 e6 g3 d5 Bg2 dxc4
Catalan Opening: Closed|d4 Nf6 c4 e6 g3 d5 Bg2 Be7
Nimzo-Indian Defense|d4 Nf6 c4 e6 Nc3 Bb4
Nimzo-Indian Defense: Classical|d4 Nf6 c4 e6 Nc3 Bb4 Qc2
Nimzo-Indian Defense: Rubinstein|d4 Nf6 c4 e6 Nc3 Bb4 e3
Nimzo-Indian Defense: Sämisch Variation|d4 Nf6 c4 e6 Nc3 Bb4 a3
Nimzo-Indian Defense: Leningrad Variation|d4 Nf6 c4 e6 Nc3 Bb4 Bg5
Queen’s Indian Defense|d4 Nf6 c4 e6 Nf3 b6
Bogo-Indian Defense|d4 Nf6 c4 e6 Nf3 Bb4+
Blumenfeld Countergambit|d4 Nf6 c4 e6 Nf3 c5 d5 b5
King’s Indian Defense|d4 Nf6 c4 g6 Nc3 Bg7
King’s Indian Defense: Normal Variation|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6
King’s Indian Defense: Sämisch Variation|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3
King’s Indian Defense: Four Pawns Attack|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4
King’s Indian Defense: Averbakh Variation|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5
King’s Indian Defense: Orthodox Variation|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5
King’s Indian Defense: Petrosian Variation|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 d5
King’s Indian Defense: Mar del Plata|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6
Grünfeld Defense|d4 Nf6 c4 g6 Nc3 d5
Grünfeld Defense: Three Knights|d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7
Grünfeld Defense: Russian Variation|d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3
Grünfeld Defense: Brinckmann Attack|d4 Nf6 c4 g6 Nc3 d5 Bf4
Grünfeld Defense: Exchange|d4 Nf6 c4 g6 Nc3 d5 cxd5
Grünfeld Defense: Modern Exchange|d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3
Benoni Defense|d4 c5
Benoni Defense|d4 Nf6 c4 c5
Benoni Defense: Modern Variation|d4 Nf6 c4 c5 d5 e6
Benoni Defense: Czech Variation|d4 Nf6 c4 c5 d5 e5
Benko Gambit|d4 Nf6 c4 c5 d5 b5
Benko Gambit Accepted|d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6
Dutch Defense|d4 f5
Dutch Defense: Staunton Gambit|d4 f5 e4
Dutch Defense: Hopton Attack|d4 f5 Bg5
Dutch Defense: Leningrad Variation|d4 f5 g3 Nf6 Bg2 g6
Dutch Defense: Classical Variation|d4 f5 g3 Nf6 Bg2 e6 Nf3 Be7
Dutch Defense: Stonewall Variation|d4 f5 g3 Nf6 Bg2 e6 Nf3 d5
Englund Gambit|d4 e5
Horwitz Defense|d4 e6
Polish Defense|d4 b5
Mikėnas Defense|d4 Nc6
Queen’s Pawn Game: Modern Defense|d4 g6
English Opening|c4
English Opening: King’s English|c4 e5
English Opening: King’s English, Two Knights|c4 e5 Nc3 Nf6
English Opening: Closed|c4 e5 Nc3 Nc6
English Opening: Four Knights|c4 e5 Nc3 Nf6 Nf3 Nc6
English Opening: Reversed Dragon|c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5
English Opening: Symmetrical|c4 c5
English Opening: Symmetrical, Four Knights|c4 c5 Nc3 Nc6 Nf3 Nf6
English Opening: Botvinnik System|c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 e4
English Opening: Anglo-Indian Defense|c4 Nf6
English Opening: Mikėnas-Carls Variation|c4 Nf6 Nc3 e6 e4
English Opening: Agincourt Defense|c4 e6
English Opening: Caro-Kann Defense|c4 c6
English Opening: Great Snake|c4 g6
English Opening: Anglo-Dutch Defense|c4 f5
Réti Opening|Nf3
Réti Opening: Réti Gambit|Nf3 d5 c4
Réti Opening: Nimzowitsch-Larsen Attack|Nf3 d5 b3
King’s Indian Attack|Nf3 d5 g3
King’s Indian Attack|Nf3 Nf6 g3
Bird’s Opening|f4
Bird’s Opening: From’s Gambit|f4 e5
Bird’s Opening: Dutch Variation|f4 d5
Nimzo-Larsen Attack|b3
Nimzo-Larsen Attack: Modern Variation|b3 e5
Polish Opening|b4
Polish Opening: King’s Pawn Variation|b4 e5
King’s Fianchetto Opening|g3
Grob Opening|g4
Grob Opening: Grob Gambit|g4 d5 Bg2
Van Geet Opening|Nc3
Anderssen’s Opening|a3
Ware Opening|a4
Clemenz Opening|h3
Kádas Opening|h4
Sodium Attack|Na3
Amar Opening|Nh3
Saragossa Opening|c3
Mieses Opening|d3
Van ’t Kruijs Opening|e3
Barnes Opening|f3
`.trim().split('\n').map(l => l.split('|'));

/* Mistakes so well known that every book warns of them. Some need more foresight than a quick look by the engine has, so Classify takes the word of
   the books: the rating, the better move (or nothing), the moves that lead there and, where a lesson teaches it, the answer that punishes the slip.
   That answer is great. */
const SLIP_LINES = [
  ['mistake', 'Na5', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5'], ['mistake', 'd5', 'e4 e5 Nc3 Nf6 f4 exf4'], ['blunder', 'e6', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6', 'Nd6#'], ['mistake', 'Nc6', 'e4 e5 Nf3 f6'],
  ['mistake', 'c3', 'e4 e5 Nf3 Nc6 Bc4 Bc5 Bxf7+'], ['blunder', '', 'f3 e5 g4'], ['blunder', '', 'd4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5', 'Qf3'], ['blunder', 'Bd7', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4'],
  ['blunder', 'Bg7', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Ng4'], ['blunder', '', 'e4 e5 Qh5 Nc6 Bc4 Nf6'], ['blunder', '', 'e4 e5 Bc4 Nc6 Qh5 Nf6'], ['mistake', 'd6', 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6']
];

/* Positions by name, worked out the first time somebody asks. Lines that begin the same way share the work, so a long list stays quick.
   `map` has the positions with a name, `book` every position on the way to one as well and how many lines go through it, `slips` the famous mistakes. */
const OPENING_INDEX = (() => {
  let made = null;
  function make() {
    const map = new Map(), book = new Map(), slips = new Map(), c = new CC.Chess(), now = [], keys = [];
    // A lesson may show a mistake. That position is in no book, but what follows it is.
    const all = [...OPENING_NAMES.map(([n, t]) => [n, t.split(' '), []]), ...[...OPENINGS, ...VARIATIONS].map(o => [null, o.line.map(l => l[0]), o.line.map(l => l[2] === 'mistake' || l[2] === 'blunder')])].sort((a, b) => (a[1].join(' ') < b[1].join(' ') ? -1 : 1));
    for (const [name, line, wrong] of all) {
      let same = 0;
      while (same < now.length && now[same] === line[same]) same++;
      while (now.length > same) { c.undo(); now.pop(); keys.pop(); }
      for (const s of line.slice(same)) { const m = c.fromSan(s); if (m === null) throw new Error(`${name || 'A lesson'} breaks at ${s}: ${line.join(' ')}`); c.make(m); now.push(s); keys.push(c.key()); }
      keys.forEach((k, i) => { if (!wrong[i]) book.set(k, (book.get(k) || 0) + 1); });
      if (name) map.set(c.key(), name);
    }
    for (const [kind, better, text, answer] of SLIP_LINES) {
      const s = new CC.Chess(); for (const san of text.split(' ')) { const m = s.fromSan(san); if (m === null) throw new Error(`A slip breaks at ${san}: ${text}`); s.make(m); }
      const a = answer ? s.fromSan(answer) : null; if (answer && a === null) throw new Error(`The answer ${answer} does not fit: ${text}`);
      book.delete(s.key()); slips.set(s.key(), { kind, better, slip: text.split(' ').at(-1), answer: a === null ? null : CC.uci(a), answerSan: answer || null });
    }
    return { map, book, slips };
  }
  return { get map() { return (made || (made = make())).map; }, get book() { return (made || (made = make())).book; }, get slips() { return (made || (made = make())).slips; } };
})();
function openingName(game) {
  for (let i = game.keys.length - 1; i > 0; i--) { const n = OPENING_INDEX.map.get(game.keys[i]); if (n) return n; }
  return '';
}

// How many half moves of a game are in the book, and the moves the book knows from here: [san, name], the most common ones first.
function bookPly(game) {
  if (game.start !== CC.START) return 0;
  for (let i = game.keys.length - 1; i > 0; i--) if (OPENING_INDEX.book.has(game.keys[i])) return i;
  return 0;
}
function bookMoves(game) {
  const c = game.pos, all = [];
  if (game.start !== CC.START) return all;
  for (const m of c.legal()) {
    const san = c.san(m); c.make(m); const k = c.key(); c.undo();
    if (OPENING_INDEX.book.has(k)) all.push([san, OPENING_INDEX.map.get(k) || '', OPENING_INDEX.book.get(k)]);
  }
  return all.sort((a, b) => b[2] - a[2]).map(x => x.slice(0, 2));
}
// The sign above a list of moves: the name of the opening, and nothing else. It never says whether a move was the one from the book, because that would be a hint.
function bookSign(node, game, idle) {
  const text = openingName(game) || (game.start !== CC.START ? 'Your own position' : game.moves.length ? 'Your own opening' : idle || 'Starting position');
  if (node.textContent !== text) node.innerHTML = `<b>${text}</b>`;
}

// Famous traps and tricks. They are in every book, so Classify never calls one of their moves great; a sacrifice in one that works is brilliant all the same,
// unless it is one of the PLAIN_TRAPS below.
const TRAP_LINES = [
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4 O-O c6 d4', 'e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+ Ke7 Qxe5+ Kf7 Bc4+ d5 Bxd5+ Kg6 h4 h5 Bxb7 Bxb7 Qf5+ Kh6 d4+ g5 Qf7',
  'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#', 'e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#', 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#',
  'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Nf6 e5 dxe5 Qxd8+ Nxd8 Nb5', 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Nf6 e5 Nxe5 Nxe5 dxe5 Bxf7+ Kxf7 Qxd8', 'd4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8',
  'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#', 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+', 'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#', 'f3 e5 g4 Qh4#', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4',
  'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4 Bb5+', 'd4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5 axb4 Nd3#', 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3',
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Ng4 Bb5+ Bd7 Qxg4', 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Bg5 Nxe4 Bxd8 Bxf2+ Ke2 Bg4#', 'd4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3',
  'e4 e5 f4 exf4 Nf3 g5 Bc4 g4 O-O gxf3 Qxf3 Qf6 e5 Qxe5 Bxf7+ Kxf7 d4', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7 Bxf2+ Kxf2 Nxe4+', 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8 Nxa8'
];
/* Gambits from the books. The last move of each line is the one that gives something away for the attack, and Classify praises it whenever it is played, as
   long as it is no mistake: finding the nerve to play it is the point. A pawn makes it great, a whole piece brilliant. The Queen’s Gambit is not here, because
   its pawn is not really given. */
const GAMBIT_LINES = [
  ['Vienna Gambit', 'e4 e5 Nc3 Nf6 f4'], ['Vienna Gambit', 'e4 e5 Nc3 Nc6 f4'], ['King’s Gambit', 'e4 e5 f4'], ['Muzio Gambit', 'e4 e5 f4 exf4 Nf3 g5 Bc4 g4 O-O'],
  ['Falkbeer Countergambit', 'e4 e5 f4 d5'], ['Danish Gambit', 'e4 e5 d4 exd4 c3'], ['Danish Gambit', 'e4 e5 d4 exd4 c3 dxc3 Bc4'], ['Göring Gambit', 'e4 e5 Nf3 Nc6 d4 exd4 c3'],
  ['Evans Gambit', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4'], ['Fried Liver Attack', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7'], ['Traxler Counterattack', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5'],
  ['Traxler Counterattack', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7 Bxf2+'], ['Jerome Gambit', 'e4 e5 Nf3 Nc6 Bc4 Bc5 Bxf7+'], ['Halloween Gambit', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Nxe5'],
  ['Cochrane Gambit', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nxf7'], ['Stafford Gambit', 'e4 e5 Nf3 Nf6 Nxe5 Nc6'], ['Elephant Gambit', 'e4 e5 Nf3 d5'], ['Latvian Gambit', 'e4 e5 Nf3 f5'],
  ['Marshall Attack', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5'], ['Smith-Morra Gambit', 'e4 c5 d4 cxd4 c3'], ['Wing Gambit', 'e4 c5 b4'],
  ['Milner-Barry Gambit', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3'], ['Tennison Gambit', 'e4 d5 Nf3'], ['ICBM Gambit', 'e4 d5 Nf3 dxe4 Ng5 Nf6 d3 exd3 Bxd3 h6 Nxf7'],
  ['Icelandic Gambit', 'e4 d5 exd5 Nf6 c4 e6'], ['Portuguese Gambit', 'e4 d5 exd5 Nf6 d4 Bg4'], ['Blackmar-Diemer Gambit', 'd4 d5 e4'], ['Marshall Gambit', 'd4 d5 c4 c6 Nc3 e6 e4'],
  ['Albin Countergambit', 'd4 d5 c4 e5'], ['Budapest Gambit', 'd4 Nf6 c4 e5'], ['Benko Gambit', 'd4 Nf6 c4 c5 d5 b5'], ['Englund Gambit', 'd4 e5'], ['Staunton Gambit', 'd4 f5 e4'],
  ['From’s Gambit', 'f4 e5']
];
// The position right after each of those moves, and the name of its gambit. Worked out the first time somebody asks.
const GAMBITS = (() => {
  let map = null;
  function make() {
    map = new Map();
    for (const [name, text] of GAMBIT_LINES) { const c = new CC.Chess(); for (const s of text.split(' ')) { const m = c.fromSan(s); if (m === null) throw new Error('Gambit breaks at ' + s + ' in: ' + text); c.make(m); } map.set(c.key(), name); }
    return map;
  }
  return { get: k => (map || make()).get(k) };
})();
/* The sacrifices that every beginner's book teaches. They work, but anybody who has read one book knows them by heart, so Classify calls them great, not brilliant.
   The last move of each line is the sacrifice. */
const PLAIN_LINES = [
  ['Fried Liver Attack', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7'], ['Damiano Defense', 'e4 e5 Nf3 f6 Nxe5'],
  ['Légal Trap', 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5'], ['Légal Trap', 'e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5 Nxe5']
];
const PLAIN_TRAPS = (() => {
  let map = null;
  function make() {
    map = new Map();
    for (const [name, text] of PLAIN_LINES) { const c = new CC.Chess(); for (const s of text.split(' ')) { const m = c.fromSan(s); if (m === null) throw new Error('Trap breaks at ' + s + ' in: ' + text); c.make(m); } map.set(c.key(), name); }
    return map;
  }
  return { get: k => (map || make()).get(k) };
})();
const TRAPS = (() => {
  let set = null;
  function make() {
    set = new Set();
    for (const text of TRAP_LINES) { const c = new CC.Chess(); for (const s of text.split(' ')) { const m = c.fromSan(s); if (m === null) throw new Error('Trap breaks at ' + s + ' in: ' + text); c.make(m); set.add(c.key()); } }
    return set;
  }
  return { has: k => (set || make()).has(k) };
})();
