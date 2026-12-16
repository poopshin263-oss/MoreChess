/* Saved settings and small helpers shared by every page. Loaded before board.js is used. */
const $ = (sel, el) => (el || document).querySelector(sel);
const $$ = (sel, el) => [...(el || document).querySelectorAll(sel)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// The size eight squares of whole screen pixels grow by. Zooming the page changes it.
const snap = () => document.documentElement.style.setProperty('--snap', 8 / Math.max(0.25, devicePixelRatio || 1) + 'px');
snap(); addEventListener('resize', snap);

// Browser storage can be missing or full; the site works without it.
const Store = {
  get(k, fallback) { try { const v = localStorage.getItem('chess64.' + k); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
  set(k, v) { try { localStorage.setItem('chess64.' + k, JSON.stringify(v)); } catch (e) { /* not saved */ } },
  drop(k) { try { localStorage.removeItem('chess64.' + k); } catch (e) { /* nothing to remove */ } }
};

const PREF_DEFAULTS = {
  ui: 'violet', mode: 'light',
  board: 'violet', pieces: 'classic', sound: true, boardSound: true, uiSound: true, volume: 70,
  motion: true, anim: 180, hints: true, last: true, coords: true, input: 'both',
  premoves: true, autoQueen: false, confirmResign: true, chat: true, cursor: true, marks: 'review',
  arrowTips: true, arrowThreats: false
};
// Devices that ask for less motion start still. site.js then offers the animations once, and Settings has the switch.
const CALM_DEFAULTS = calm.matches ? { anim: 0, motion: false } : null;
const Prefs = Object.assign({}, PREF_DEFAULTS, CALM_DEFAULTS, Store.get('prefs', {}));
document.documentElement.dataset.motion = Prefs.motion ? 'full' : 'calm';

// The colours of the interface. They live in themes.css; here are only their names.
const COLOURS = [['violet', 'Violet'], ['sky', 'Sky'], ['mint', 'Mint'], ['sunset', 'Sunset'], ['rose', 'Rose'], ['graphite', 'Graphite']];
const night = matchMedia('(prefers-color-scheme: dark)');
const dark = () => Prefs.mode === 'dark' || (Prefs.mode === 'auto' && night.matches);
const BOARDS = [['violet', 'Violet'], ['lilac', 'Lilac'], ['walnut', 'Walnut'], ['forest', 'Forest'], ['ocean', 'Ocean'], ['slate', 'Slate'], ['berry', 'Berry']];
const SETS = [['classic', 'Classic'], ['bold', 'Bold'], ['wooden', 'Wooden'], ['letters', 'Letters']];

// `k` is the one setting that changed. Most of them touch a single thing, so a slider or a switch never redraws ten boards on its way.
const QUIET = new Set(['volume', 'boardSound', 'uiSound', 'chat', 'anim', 'input', 'premoves', 'autoQueen', 'confirmResign', 'marks', 'arrowTips', 'arrowThreats']);
function applyPrefs(k) {
  if (QUIET.has(k)) { Sound.set(Prefs.volume / 100, Prefs.sound, Prefs.boardSound, Prefs.uiSound); return; }
  const d = document.documentElement.dataset;
  d.ui = COLOURS.some(c => c[0] === Prefs.ui) ? Prefs.ui : 'violet'; d.mode = dark() ? 'dark' : 'light';
  // The frame of the browser takes the new colour once the page has arrived at it.
  clearTimeout(applyPrefs.t); applyPrefs.t = setTimeout(() => { $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--main-d').trim(); }, 320);
  d.board = Prefs.board; d.pieces = Prefs.pieces; d.coords = Prefs.coords ? 'on' : 'off'; d.motion = Prefs.motion ? 'full' : 'calm'; d.cursor = Prefs.cursor ? 'on' : 'off';
  Sound.set(Prefs.volume / 100, Prefs.sound, Prefs.boardSound, Prefs.uiSound);
  // Colours follow the stylesheet; only the letter set needs different shapes.
  const letters = Prefs.pieces === 'letters';
  if (letters !== applyPrefs.letters) for (const b of Board.all) b.restyle();
  if (!k || k === 'hints' || k === 'last') for (const b of Board.all) b.paint();
  applyPrefs.letters = letters;
  for (const b of $$('[data-mute]')) {
    b.innerHTML = Art.icon(Prefs.sound ? 'sound' : 'mute') + `<span>${Prefs.sound ? 'Sound on' : 'Sound off'}</span>`;
    b.setAttribute('aria-pressed', !Prefs.sound);
    b.setAttribute('aria-label', Prefs.sound ? 'Turn sound off' : 'Turn sound on');
  }
}
function setPref(k, v) {
  // A new board colour runs over the squares instead of switching.
  if (k === 'board' && Motion.on) { const c = document.documentElement.classList; c.add('recolor'); clearTimeout(setPref.t); setPref.t = setTimeout(() => c.remove('recolor'), 260); }
  const look = skin();
  Prefs[k] = v; Store.set('prefs', Prefs);
  wear(look, () => { applyPrefs(k); dispatchEvent(new CustomEvent('prefs', { detail: k })); });
}
const skin = () => Prefs.ui + dark();
// Run `change`, and if that puts the site in other colours, let them glide there instead of switching.
function wear(before, change) { if (skin() === before) change(); else { Sound.play('wash'); Motion.wash(change); } }
night.addEventListener('change', () => { if (Prefs.mode === 'auto') Motion.wash(() => applyPrefs()); });

// Piece codes from a FEN placement, for boards that only display a position.
const boardOf = fen => new CC.Chess(fen).b;

// "1. e4 e5" style list. `ply` is the move currently shown, `grades` the ratings to hang on the moves, if there are any.
function moveRows(game, ply, grades) {
  const first = new CC.Chess(game.start), off = first.turn ? 1 : 0;
  let out = '';
  const tag = i => { const k = grades && grades[i] && grades[i].kind; return k ? Rate.badge(k) + `<span class="sr">${Rate.KINDS[k].name}</span>` : ''; };
  const cell = i => i < 0 ? '<span class="mv gap">…</span>' : i < game.moves.length ? `<button type="button" class="mv${i + 1 === ply ? ' on' : ''}" data-ply="${i + 1}"${i + 1 === ply ? ' aria-current="true"' : ''}>${game.moves[i].san}${tag(i)}</button>` : '<span class="mv gap"></span>';
  for (let i = -off, n = first.full; i < game.moves.length; i += 2, n++) out += `<div class="mrow"><b>${n}.</b>${cell(i)}${cell(i + 1)}</div>`;
  return out;
}

function kingInCheck(board, colour) { for (const s of CC.SQUARES) if (board[s] === (6 | colour)) return s; return null; }

function copyText(text, btn) {
  const done = ok => { const old = btn.innerHTML; btn.innerHTML = Art.icon(ok ? 'check' : 'close') + (ok ? 'Copied' : 'Could not copy'); setTimeout(() => { btn.innerHTML = old; }, 1600); };
  try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch (e) { done(false); }
}
