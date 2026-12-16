/* MoreChess rules engine.
   Written as one self-contained factory so the same source can run on the page and inside a Web Worker.

   Squares use 0x88 numbering: a1 = 0, h1 = 7, a2 = 16 ... h8 = 119. file = sq & 7, rank = sq >> 4.
   Pieces: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king; add 8 for Black. Colours: 0 White, 8 Black.
   A move is one integer: from | to << 7 | promotion << 14 | flags << 17. */
function ChessCore() {
  'use strict';
  const WHITE = 0, BLACK = 8;
  const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6;
  const CAP = 1, DBL = 2, EP = 4, OO = 8, OOO = 16;
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const LETTERS = ' pnbrqk';
  const KNIGHT_D = [33, 31, 18, 14, -33, -31, -18, -14];
  const KING_D = [1, -1, 16, -16, 15, 17, -15, -17];
  const DIAG = [15, 17, -15, -17];
  const ORTH = [1, -1, 16, -16];

  // Castling bits: 1 K, 2 Q, 4 k, 8 q. Touching a king or rook home square removes the matching rights.
  const RIGHTS = new Uint8Array(128).fill(15);
  RIGHTS[0] = 13; RIGHTS[7] = 14; RIGHTS[4] = 12;
  RIGHTS[112] = 7; RIGHTS[119] = 11; RIGHTS[116] = 3;

  const SQUARES = [];
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) SQUARES.push(r * 16 + f);

  const name = s => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
  const square = n => (n.charCodeAt(0) - 97) + (n.charCodeAt(1) - 49) * 16;
  const from = m => m & 127;
  const to = m => (m >> 7) & 127;
  const promo = m => (m >> 14) & 7;
  const flags = m => m >> 17;
  const uci = m => name(from(m)) + name(to(m)) + (promo(m) ? LETTERS[promo(m)] : '');

  class Chess {
    constructor(fen) { this.load(fen || START); }

    load(fen) {
      const part = fen.trim().split(/\s+/);
      this.b = new Uint8Array(128);
      this.kings = [-1, -1];
      this.st = [];
      let r = 7, f = 0;
      for (const ch of part[0]) {
        if (ch === '/') { r--; f = 0; continue; }
        if (ch >= '1' && ch <= '8') { f += +ch; continue; }
        const type = LETTERS.indexOf(ch.toLowerCase());
        const colour = ch === ch.toLowerCase() ? BLACK : WHITE;
        const s = r * 16 + f++;
        this.b[s] = type | colour;
        if (type === KING) this.kings[colour >> 3] = s;
      }
      this.turn = part[1] === 'b' ? BLACK : WHITE;
      this.castle = 0;
      const c = part[2] || '-';
      if (c.includes('K')) this.castle |= 1;
      if (c.includes('Q')) this.castle |= 2;
      if (c.includes('k')) this.castle |= 4;
      if (c.includes('q')) this.castle |= 8;
      // Ignore rights that the piece placement cannot support.
      const b = this.b;
      if (b[4] !== KING) this.castle &= 12;
      if (b[7] !== ROOK) this.castle &= 14;
      if (b[0] !== ROOK) this.castle &= 13;
      if (b[116] !== (KING | 8)) this.castle &= 3;
      if (b[119] !== (ROOK | 8)) this.castle &= 11;
      if (b[112] !== (ROOK | 8)) this.castle &= 7;
      this.ep = part[3] && part[3] !== '-' ? square(part[3]) : -1;
      this.half = +(part[4] || 0);
      this.full = +(part[5] || 1);
    }

    placement() {
      let out = '';
      for (let r = 7; r >= 0; r--) {
        let gap = 0;
        for (let f = 0; f < 8; f++) {
          const p = this.b[r * 16 + f];
          if (!p) { gap++; continue; }
          if (gap) { out += gap; gap = 0; }
          out += p & 8 ? LETTERS[p & 7] : LETTERS[p & 7].toUpperCase();
        }
        if (gap) out += gap;
        if (r) out += '/';
      }
      return out;
    }

    rightsText() {
      const c = this.castle;
      return ((c & 1 ? 'K' : '') + (c & 2 ? 'Q' : '') + (c & 4 ? 'k' : '') + (c & 8 ? 'q' : '')) || '-';
    }

    fen() {
      return `${this.placement()} ${this.turn ? 'b' : 'w'} ${this.rightsText()} ${this.epLegal() ? name(this.ep) : '-'} ${this.half} ${this.full}`;
    }

    // Two positions are "the same" for threefold only if an en passant capture is really available in both.
    key() {
      return `${this.placement()} ${this.turn ? 'b' : 'w'} ${this.rightsText()} ${this.epLegal() ? name(this.ep) : '-'}`;
    }

    epLegal() {
      if (this.ep < 0) return false;
      const back = this.turn ? 16 : -16;
      for (const side of [-1, 1]) {
        const s = this.ep + back + side;
        if (s & 0x88 || this.b[s] !== (PAWN | this.turn)) continue;
        const m = s | this.ep << 7 | (CAP | EP) << 17;
        this.make(m);
        const ok = !this.attacked(this.kings[(this.turn ^ 8) >> 3], this.turn);
        this.undo();
        if (ok) return true;
      }
      return false;
    }

    attacked(s, by) {
      const b = this.b;
      if (s < 0) return false;
      const d = by ? 16 : -16;
      if (!((s + d - 1) & 0x88) && b[s + d - 1] === (PAWN | by)) return true;
      if (!((s + d + 1) & 0x88) && b[s + d + 1] === (PAWN | by)) return true;
      for (let i = 0; i < 8; i++) {
        let t = s + KNIGHT_D[i];
        if (!(t & 0x88) && b[t] === (KNIGHT | by)) return true;
        t = s + KING_D[i];
        if (!(t & 0x88) && b[t] === (KING | by)) return true;
      }
      for (let i = 0; i < 4; i++) {
        let t = s + DIAG[i];
        while (!(t & 0x88)) {
          const p = b[t];
          if (p) { if (p === (BISHOP | by) || p === (QUEEN | by)) return true; break; }
          t += DIAG[i];
        }
        t = s + ORTH[i];
        while (!(t & 0x88)) {
          const p = b[t];
          if (p) { if (p === (ROOK | by) || p === (QUEEN | by)) return true; break; }
          t += ORTH[i];
        }
      }
      return false;
    }

    inCheck() { return this.attacked(this.kings[this.turn >> 3], this.turn ^ 8); }

    pseudo(capturesOnly) {
      const b = this.b, us = this.turn, them = us ^ 8, out = [];
      for (let s = 0; s < 120; s++) {
        if (s & 0x88) { s += 7; continue; }
        const p = b[s];
        if (!p || (p & 8) !== us) continue;
        const type = p & 7;
        if (type === PAWN) {
          const d = us ? -16 : 16, last = us ? 0 : 7, home = us ? 6 : 1;
          const one = s + d;
          if (!(one & 0x88) && !b[one]) {
            if ((one >> 4) === last) { for (let q = QUEEN; q >= KNIGHT; q--) out.push(s | one << 7 | q << 14); }
            else if (!capturesOnly) {
              out.push(s | one << 7);
              const two = one + d;
              if ((s >> 4) === home && !b[two]) out.push(s | two << 7 | DBL << 17);
            }
          }
          for (let k = -1; k <= 1; k += 2) {
            const t = s + d + k;
            if (t & 0x88) continue;
            if (b[t] && (b[t] & 8) === them) {
              if ((t >> 4) === last) { for (let q = QUEEN; q >= KNIGHT; q--) out.push(s | t << 7 | q << 14 | CAP << 17); }
              else out.push(s | t << 7 | CAP << 17);
            } else if (t === this.ep && !b[t] && b[t - d] === (PAWN | them)) out.push(s | t << 7 | (CAP | EP) << 17);
          }
        } else if (type === KNIGHT || type === KING) {
          const D = type === KNIGHT ? KNIGHT_D : KING_D;
          for (let i = 0; i < 8; i++) {
            const t = s + D[i];
            if (t & 0x88) continue;
            if (!b[t]) { if (!capturesOnly) out.push(s | t << 7); }
            else if ((b[t] & 8) === them) out.push(s | t << 7 | CAP << 17);
          }
          if (type === KING && !capturesOnly) {
            const base = us ? 112 : 0;
            const k = us ? 4 : 1, q = us ? 8 : 2;
            if (s === base + 4 && this.castle & (k | q) && !this.attacked(s, them)) {
              if (this.castle & k && !b[base + 5] && !b[base + 6] && b[base + 7] === (ROOK | us)
                && !this.attacked(base + 5, them) && !this.attacked(base + 6, them)) out.push(s | (base + 6) << 7 | OO << 17);
              if (this.castle & q && !b[base + 3] && !b[base + 2] && !b[base + 1] && b[base] === (ROOK | us)
                && !this.attacked(base + 3, them) && !this.attacked(base + 2, them)) out.push(s | (base + 2) << 7 | OOO << 17);
            }
          }
        } else {
          for (let i = 0; i < 8; i++) {
            const d = KING_D[i];
            if (type === ROOK && i > 3) break;
            if (type === BISHOP && i < 4) continue;
            let t = s + d;
            while (!(t & 0x88)) {
              if (!b[t]) { if (!capturesOnly) out.push(s | t << 7); }
              else { if ((b[t] & 8) === them) out.push(s | t << 7 | CAP << 17); break; }
              t += d;
            }
          }
        }
      }
      return out;
    }

    make(m) {
      const b = this.b, us = this.turn, f = m & 127, t = (m >> 7) & 127, pr = (m >> 14) & 7, fl = m >> 17;
      const p = b[f];
      const capSq = fl & EP ? t + (us ? 16 : -16) : t;
      const cap = b[capSq];
      this.st.push(m, cap, this.castle, this.ep, this.half);
      b[f] = 0;
      if (fl & EP) b[capSq] = 0;
      b[t] = pr ? pr | us : p;
      if ((p & 7) === KING) {
        this.kings[us >> 3] = t;
        if (fl & OO) { b[t + 1] = 0; b[t - 1] = ROOK | us; }
        else if (fl & OOO) { b[t - 2] = 0; b[t + 1] = ROOK | us; }
      }
      this.castle &= RIGHTS[f] & RIGHTS[t];
      this.ep = fl & DBL ? (f + t) >> 1 : -1;
      this.half = cap || (p & 7) === PAWN ? 0 : this.half + 1;
      if (us) this.full++;
      this.turn = us ^ 8;
    }

    undo() {
      const st = this.st, b = this.b;
      this.half = st.pop(); this.ep = st.pop(); this.castle = st.pop();
      const cap = st.pop(), m = st.pop();
      const us = this.turn ^= 8, f = m & 127, t = (m >> 7) & 127, fl = m >> 17;
      if (us) this.full--;
      const p = (m >> 14) & 7 ? PAWN | us : b[t];
      b[f] = p;
      if (fl & EP) { b[t] = 0; b[t + (us ? 16 : -16)] = cap; }
      else b[t] = cap;
      if ((p & 7) === KING) {
        this.kings[us >> 3] = f;
        if (fl & OO) { b[t - 1] = 0; b[t + 1] = ROOK | us; }
        else if (fl & OOO) { b[t + 1] = 0; b[t - 2] = ROOK | us; }
      }
      return m;
    }

    legal(capturesOnly) {
      const us = this.turn;
      return this.pseudo(capturesOnly).filter(m => {
        this.make(m);
        const ok = !this.attacked(this.kings[us >> 3], us ^ 8);
        this.undo();
        return ok;
      });
    }

    // Dead positions only: no sequence of legal moves could ever end in mate.
    insufficient() {
      let knights = 0, light = 0, dark = 0;
      for (const s of SQUARES) {
        const type = this.b[s] & 7;
        if (!type || type === KING) continue;
        if (type === KNIGHT) knights++;
        else if (type === BISHOP) ((s >> 4) + s) & 1 ? light++ : dark++;
        else return false;
      }
      if (knights) return knights === 1 && !light && !dark;
      return !(light && dark);
    }

    // Used when a clock runs out: a bare king, or a king with one minor piece, cannot win on time.
    canWinOnTime(colour) {
      let minors = 0;
      for (const s of SQUARES) {
        const p = this.b[s];
        if (!p || (p & 8) !== colour) continue;
        const type = p & 7;
        if (type === PAWN || type === ROOK || type === QUEEN) return true;
        if (type !== KING) minors++;
      }
      return minors > 1;
    }

    san(m) {
      const fl = flags(m), f = from(m), t = to(m), type = this.b[f] & 7;
      let out;
      if (fl & OO) out = 'O-O';
      else if (fl & OOO) out = 'O-O-O';
      else if (type === PAWN) {
        out = (fl & CAP ? name(f)[0] + 'x' : '') + name(t) + (promo(m) ? '=' + LETTERS[promo(m)].toUpperCase() : '');
      } else {
        const rivals = this.legal().filter(x => to(x) === t && from(x) !== f && this.b[from(x)] === this.b[f]);
        let tell = '';
        if (rivals.length) {
          const sameFile = rivals.some(x => (from(x) & 7) === (f & 7));
          const sameRank = rivals.some(x => (from(x) >> 4) === (f >> 4));
          tell = !sameFile ? name(f)[0] : !sameRank ? name(f)[1] : name(f);
        }
        out = LETTERS[type].toUpperCase() + tell + (fl & CAP ? 'x' : '') + name(t);
      }
      this.make(m);
      if (this.inCheck()) out += this.legal().length ? '+' : '#';
      this.undo();
      return out;
    }

    fromSan(text) {
      const tidy = x => x.replace(/[+#!?x=]/g, '').replace(/0/g, 'O');
      const want = tidy(text);
      for (const m of this.legal()) if (tidy(this.san(m)) === want) return m;
      return null;
    }

    fromUci(text) {
      for (const m of this.legal()) if (uci(m) === text) return m;
      return null;
    }

    perft(depth) {
      const moves = this.legal();
      if (depth <= 1) return depth ? moves.length : 1;
      let n = 0;
      for (const m of moves) { this.make(m); n += this.perft(depth - 1); this.undo(); }
      return n;
    }
  }

  /* A whole game: a start position, the moves played, and the draw bookkeeping that needs history. */
  class Game {
    constructor(fen) {
      this.start = fen || START;
      this.pos = new Chess(this.start);
      this.moves = [];
      this.keys = [this.pos.key()];
      this.boards = [this.pos.b.slice()];
    }
    play(m) {
      const p = this.pos, f = from(m), t = to(m), fl = flags(m);
      const rec = {
        m, uci: uci(m), san: p.san(m), from: f, to: t, colour: p.turn, piece: p.b[f] & 7, promo: promo(m),
        captured: fl & EP ? PAWN : p.b[t] & 7, castled: !!(fl & (OO | OOO)), ep: !!(fl & EP)
      };
      p.make(m);
      rec.check = p.inCheck();
      this.moves.push(rec);
      this.keys.push(p.key());
      this.boards.push(p.b.slice());
      return rec;
    }
    playUci(u) { const m = this.pos.fromUci(u); return m === null ? null : this.play(m); }
    playSan(s) { const m = this.pos.fromSan(s); return m === null ? null : this.play(m); }
    undo() {
      if (!this.moves.length) return null;
      this.pos.undo(); this.keys.pop(); this.boards.pop();
      return this.moves.pop();
    }
    repeats() { const k = this.keys[this.keys.length - 1]; return this.keys.filter(x => x === k).length; }
    status() {
      const p = this.pos;
      if (!p.legal().length) {
        return p.inCheck() ? { over: true, reason: 'checkmate', winner: p.turn ^ 8 } : { over: true, reason: 'stalemate', winner: null };
      }
      if (p.insufficient()) return { over: true, reason: 'insufficient material', winner: null };
      if (this.repeats() >= 3) return { over: true, reason: 'threefold repetition', winner: null };
      if (p.half >= 100) return { over: true, reason: 'the 50-move rule', winner: null };
      return { over: false };
    }
    pgn(tags, result) {
      let out = Object.entries(tags || {}).map(([k, v]) => `[${k} "${String(v).replace(/"/g, "'")}"]`).join('\n');
      if (this.start !== START) out += `\n[SetUp "1"]\n[FEN "${this.start}"]`;
      const first = new Chess(this.start);
      let n = first.full, black = first.turn === BLACK;
      const words = this.moves.map((r, i) => {
        const pre = !black ? `${n}. ` : i === 0 ? `${n}... ` : '';
        if (black) n++;
        black = !black;
        return pre + r.san;
      });
      return (out ? out + '\n\n' : '') + words.concat(result || '*').join(' ');
    }
  }

  /* Premoves. These work on geometry alone, because the opponent's reply is not known yet:
     a piece may be aimed at any square its movement pattern reaches, through or onto anything. */
  function premoveTargets(board, s, rights) {
    const p = board[s];
    if (!p) return [];
    const type = p & 7, us = p & 8, out = [];
    const add = t => { if (!(t & 0x88)) out.push(t); };
    if (type === PAWN) {
      const d = us ? -16 : 16;
      add(s + d);
      if ((s >> 4) === (us ? 6 : 1)) add(s + 2 * d);
      add(s + d - 1); add(s + d + 1);
    } else if (type === KNIGHT) KNIGHT_D.forEach(d => add(s + d));
    else if (type === KING) {
      KING_D.forEach(d => add(s + d));
      const base = us ? 112 : 0;
      if (s === base + 4) {
        if (rights & (us ? 4 : 1)) add(s + 2);
        if (rights & (us ? 8 : 2)) add(s - 2);
      }
    } else {
      const D = type === ROOK ? ORTH : type === BISHOP ? DIAG : KING_D;
      for (const d of D) for (let t = s + d; !(t & 0x88); t += d) out.push(t);
    }
    return out;
  }

  // Shows the board as it would look if every queued premove came true.
  function applyPremoves(board, rights, queue, us) {
    const b = board.slice();
    let used = 0;
    for (const q of queue) {
      const p = b[q.from];
      if (!p || (p & 8) !== us || !premoveTargets(b, q.from, rights).includes(q.to)) break;
      b[q.from] = 0;
      b[q.to] = q.promo ? q.promo | us : p;
      if ((p & 7) === KING && Math.abs(q.to - q.from) === 2) {
        if (q.to > q.from) { b[q.to + 1] = 0; b[q.to - 1] = ROOK | us; }
        else { b[q.to - 2] = 0; b[q.to + 1] = ROOK | us; }
      }
      rights &= RIGHTS[q.from] & RIGHTS[q.to];
      used++;
    }
    return { board: b, rights, used };
  }

  return {
    WHITE, BLACK, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, CAP, DBL, EP, OO, OOO, START, LETTERS, SQUARES, RIGHTS,
    KNIGHT_D, KING_D, DIAG, ORTH, name, square, from, to, promo, flags, uci, Chess, Game, premoveTargets, applyPremoves
  };
}
const CC = ChessCore();
