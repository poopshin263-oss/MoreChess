/* Every sound is drawn from scratch, sample by sample, instead of being played from a file.
   The board is a thick wooden one, heard from close by: a weighted piece set down firmly. A round, hollow tock in the high seven hundreds, plenty of
   board under it and only a little click of the edge on top, all gone in a few hundredths of a second. It starts at once, with no silence before it,
   so it lands exactly with the piece. No two are quite alike.
   Taking a piece is a short, bright tak of piece against piece, then the same tock. A check adds one small, high tick.
   Longer notes are plucked wood, so even the tunes belong to the board. The Brilliant sound is the one bright thing: three glass bells run up over
   the knock of the landing at once, quick as a spark. */
const Sound = (() => {
  const RATE = 44100, TAU = Math.PI * 2;

  // t: when, in seconds. pitch: the note of the knock. gain: how loud it peaks. mass 0..1: how much body is under it. snap 0..1: how much crack is on top.
  const knock = (t, pitch, gain, mass, snap) => ({ kind: 'knock', t, pitch, gain, mass, snap, span: 0.11 + mass * 0.05 });
  // A piece set down on the board. pitch: the note of the tok. mass: how much of the hollow board is in it. click: how much grain of the wood is heard.
  // rock: how loud the second touch is, from 0 for none to 1 for as loud as the first.
  const thock = (t, pitch, gain, mass = 0.5, click = 0.5, rock = 0.3) => ({ kind: 'thock', t, pitch, gain, mass, click, rock, span: 0.3 });
  // Two wooden pieces that meet.
  const clack = (t, pitch, gain) => ({ kind: 'clack', t, pitch, gain, span: 0.1 });
  const bar = (t, pitch, gain, hold = 0.24) => ({ kind: 'bar', t, pitch, gain, hold, span: hold * 5 });
  const slide = (t, span, gain) => ({ kind: 'slide', t, span, gain });
  const blip = (t, from, to, span, gain) => ({ kind: 'blip', t, from, to, span, gain });
  // glass: a struck bowl, with two voices that beat slowly against each other, for the move ratings. drop: a drop falling into water.
  const glass = (t, pitch, gain, hold = 0.5) => ({ kind: 'glass', t, pitch, gain, hold, span: hold * 5 });
  const drop = (t, pitch, gain) => ({ kind: 'drop', t, pitch, gain, span: 0.16 });
  // A piece set down firmly on a hard board. body 0..1: how much thump is under it. snap 0..1: how bright the click on top is. rock: a second, quieter touch.
  const tock = (t, pitch, gain, body = 0.5, snap = 0.6, rock = 0) => ({ kind: 'tock', t, pitch, gain, body, snap, rock, span: 0.12 });
  // A soft tone that opens up slowly and fades for `hold` seconds, with a second voice a hair apart so it breathes.
  const swell = (t, pitch, gain, hold = 0.8, rise = 0.05) => ({ kind: 'swell', t, pitch, gain, hold, rise, span: hold * 3.4 });

  const RECIPES = {
    // The board
    move: [tock(0, 780, 0.86, 0.72, 0.45, 0.18)],
    capture: [tock(0, 1550, 0.7, 0.1, 1), tock(0.01, 760, 0.8, 0.7, 0.5, 0.12)],
    castle: [tock(0, 820, 0.7, 0.7, 0.4), tock(0.075, 740, 0.86, 0.78, 0.44, 0.12)],
    check: [tock(0, 790, 0.86, 0.8, 0.5, 0.1), knock(0.026, 2150, 0.2, 0.02, 0.7), bar(0.03, 1174.7, 0.1, 0.07)],
    promote: [tock(0, 770, 0.82, 0.75, 0.45, 0.1), bar(0.07, 880, 0.15, 0.1), bar(0.14, 1174.7, 0.16, 0.1), bar(0.21, 1760, 0.17, 0.24), bar(0.21, 440, 0.12, 0.24)],
    premove: [tock(0, 940, 0.4, 0.4, 0.35)],
    cancel: [tock(0, 1150, 0.3, 0.3, 0.4), tock(0.06, 860, 0.34, 0.4, 0.35)],
    // Picking a piece up is the base letting go of the board.
    pick: [slide(0, 0.04, 0.06), tock(0.004, 1300, 0.1, 0.1, 0.4)],
    glide: [slide(0, 0.11, 0.06)],
    nope: [knock(0, 420, 0.34, 0.5, 0), knock(0.07, 360, 0.28, 0.5, 0)],
    arrow: [slide(0, 0.05, 0.1), knock(0.03, 1320, 0.34, 0.12, 0.5)],
    snap: [knock(0, 1700, 0.07, 0, 0.1)],
    // How things turn out
    start: [tock(0, 800, 0.66, 0.7, 0.4), bar(0.05, 587.3, 0.2, 0.14), bar(0.17, 880, 0.24, 0.3), bar(0.17, 440, 0.1, 0.3)],
    win: [tock(0, 1380, 0.56, 0.2, 1), tock(0.012, 900, 0.92, 0.8, 0.55, 0.14), bar(0.12, 523.3, 0.26, 0.14), bar(0.2, 659.3, 0.26, 0.14), bar(0.28, 784, 0.26, 0.14), bar(0.4, 1046.5, 0.3, 0.4), bar(0.4, 659.3, 0.18, 0.4), bar(0.4, 261.6, 0.2, 0.4)],
    lose: [tock(0, 1250, 0.5, 0.2, 0.9), tock(0.012, 820, 0.92, 0.8, 0.4, 0.14), bar(0.16, 587.3, 0.26, 0.16), bar(0.31, 466.2, 0.26, 0.18), bar(0.49, 392, 0.3, 0.4), bar(0.49, 196, 0.16, 0.4)],
    draw: [tock(0, 980, 0.84, 0.7, 0.5, 0.14), bar(0.14, 587.3, 0.26, 0.18), bar(0.31, 587.3, 0.24, 0.3), bar(0.31, 880, 0.14, 0.3)],
    solved: [thock(0, 900, 0.66, 0.5, 0.4, 0.3), bar(0.03, 659.3, 0.24, 0.1), bar(0.105, 784, 0.24, 0.1), bar(0.18, 987.8, 0.25, 0.12), bar(0.275, 1318.5, 0.28, 0.32), bar(0.275, 659.3, 0.18, 0.32), bar(0.275, 329.6, 0.14, 0.32)],
    unlock: [knock(0, 1250, 0.4, 0.2, 0.6), knock(0.06, 860, 0.52, 0.6, 0.3), bar(0.14, 784, 0.2, 0.1), bar(0.22, 1174.7, 0.24, 0.24)],
    clash: [clack(0, 1000, 0.7), thock(0.01, 660, 0.96, 0.9, 0.6, 0.3), bar(0.02, 196, 0.3, 0.2), bar(0.02, 293.7, 0.24, 0.2), bar(0.06, 587.3, 0.16, 0.16)],
    launch: [slide(0, 0.16, 0.2), thock(0.16, 870, 0.7, 0.6, 0.35, 0.3)],
    page: [slide(0, 0.2, 0.15)],
    wash: [slide(0, 0.42, 0.2), bar(0.05, 587.3, 0.07, 0.1), bar(0.13, 784, 0.08, 0.12), bar(0.21, 1174.7, 0.09, 0.2)],
    right: [thock(0, 930, 0.6, 0.5, 0.35, 0.3), bar(0.045, 587.3, 0.22, 0.1), bar(0.13, 880, 0.26, 0.22)],
    wrong: [knock(0, 400, 0.6, 0.7, 0), knock(0.11, 330, 0.62, 0.8, 0)],
    hurry: [knock(0, 1500, 0.4, 0.1, 0.4), knock(0.12, 1500, 0.4, 0.1, 0.4)],
    /* Move ratings. They start the moment the piece lands, and their times are the times of the pictures in rate.js. A mistake and a blunder make
       no sound of their own: the mark is enough.
       leap         the piece takes off and turns in the air
       brilliant    in the instant the piece lands (its own knock is the move sound), three glass bells run up a bright chord, quick as a spark, with a
                    deep, warm note under them and a few tiny glints on top, and the room carries it away. Bright, but round, so it is lovely the tenth time too
       gem          the badge settles: one round bell              great    a bright, confident pair of notes                         */
    leap: [slide(0, 0.42, 0.3), blip(0.02, 190, 520, 0.26, 0.07)],
    brilliant: [swell(0, 164.8, 0.12, 0.5, 0.008), glass(0, 1318.5, 0.3, 0.5), glass(0.04, 1661.2, 0.27, 0.5), glass(0.08, 1975.5, 0.26, 0.6), swell(0.005, 329.6, 0.14, 0.7, 0.02),
      swell(0.01, 493.9, 0.1, 0.65, 0.02), knock(0.11, 3500, 0.05, 0, 1), knock(0.16, 4200, 0.04, 0, 1), knock(0.22, 3900, 0.03, 0, 1)],
    gem: [glass(0, 2637, 0.1, 0.2), knock(0, 2200, 0.06, 0.02, 0.6)],
    great: [tock(0, 1200, 0.36, 0.3, 0.7), bar(0.01, 783.99, 0.2, 0.16), bar(0.075, 1174.7, 0.22, 0.26), bar(0.075, 587.3, 0.12, 0.26), glass(0.08, 1568, 0.06, 0.24)],
    badge: [tock(0, 1500, 0.32, 0.2, 0.8), bar(0.005, 1975.5, 0.08, 0.1)],
    // The acting pieces, see CUES in acts.js. All of it is small and soft, like toys on a table.
    pull: [slide(0, 0.16, 0.17), knock(0.13, 1400, 0.2, 0.1, 0.2)],
    clang: [knock(0, 1900, 0.36, 0.2, 1), glass(0, 830, 0.2, 0.14), glass(0.004, 1245, 0.14, 0.1), knock(0.004, 520, 0.32, 0.6, 0.1)],
    unsheathe: [slide(0, 0.2, 0.12), glass(0.12, 2093, 0.11, 0.1), glass(0.13, 3136, 0.07, 0.08)],
    swish: [slide(0, 0.2, 0.24)],
    sweet: [bar(0, 784, 0.17, 0.1), bar(0.09, 987.8, 0.17, 0.1), bar(0.18, 1318.5, 0.19, 0.18)],
    chains: [0, 0.05, 0.11, 0.16, 0.22, 0.27, 0.33, 0.38].map((t, i) => knock(t, 2300 + (i * 37 % 7) * 110, 0.17, 0.02, 0.9)),
    lock: [knock(0, 1500, 0.42, 0.3, 0.9), knock(0.05, 900, 0.44, 0.6, 0.4)],
    twinkle: [glass(0, 1568, 0.4, 0.16), glass(0.07, 2093, 0.44, 0.16), glass(0.14, 2637, 0.5, 0.2)],
    hum: [bar(0, 523.3, 0.15, 0.07), bar(0.19, 659.3, 0.15, 0.07), bar(0.38, 784, 0.15, 0.07), bar(0.57, 659.3, 0.13, 0.08), bar(0.76, 880, 0.15, 0.1)],
    snore: [slide(0, 0.7, 0.13), slide(1, 0.8, 0.1)],
    boing: [blip(0, 260, 900, 0.16, 0.22), bar(0.02, 330, 0.16, 0.07)],
    whirl: [blip(0, 500, 760, 0.16, 0.1), blip(0.18, 760, 500, 0.16, 0.09), blip(0.36, 500, 760, 0.16, 0.08)],
    whoosh: [slide(0, 0.5, 0.3), knock(0.06, 300, 0.24, 0.8, 0)],
    patter: Array.from({ length: 9 }, (_, i) => knock(i * 0.08, i % 2 ? 790 : 700, 0.19 - i * 0.01, 0.2, 0.05)),
    hush: [slide(0, 0.28, 0.1)],
    flutter: [slide(0, 0.11, 0.2), slide(0.13, 0.1, 0.17), slide(0.26, 0.12, 0.14)],
    ticking: [0, 0.15, 0.27, 0.36, 0.43, 0.48].map((t, i) => knock(t, i % 2 ? 1500 : 1800, 0.26, 0.04, 0.5)),
    ring: Array.from({ length: 15 }, (_, i) => glass(i * 0.056, i % 2 ? 1760 : 2217.5, 0.56, 0.045)),
    cheer: [...Array.from({ length: 34 }, (_, i) => knock(0.02 + i * 0.034 + (i * 61 % 17) * 0.001, 1300 + (i * 53 % 19) * 45, 0.15 * Math.pow(1 - i / 36, 0.7), 0.08, 0.9)), glass(0.1, 1318.5, 0.26, 0.18), glass(0.2, 1975.5, 0.32, 0.2), glass(0.32, 2637, 0.4, 0.24)],
    tumble: [thock(0, 690, 0.84, 0.8, 0.5, 0), thock(0.14, 780, 0.48, 0.6, 0.4, 0), thock(0.235, 870, 0.26, 0.5, 0.35, 0), thock(0.3, 930, 0.14, 0.4, 0.3, 0)],
    worry: [drop(0, 700, 0.22), drop(0.13, 860, 0.14)],
    // Buttons, tabs, switches and sliders
    tap: [knock(0, 1120, 0.3, 0.25, 0.15)],
    tab: [knock(0, 960, 0.3, 0.3, 0.12)],
    tick: [knock(0, 1500, 0.2, 0.08, 0.2)],
    on: [knock(0, 980, 0.2, 0.2, 0.1), knock(0.055, 1340, 0.27, 0.15, 0.25)],
    off: [knock(0, 1300, 0.2, 0.15, 0.15), knock(0.055, 900, 0.27, 0.22, 0.08)],
    notch: [knock(0, 1750, 0.13, 0.04, 0.2)],
    pop: [blip(0, 420, 900, 0.055, 0.16)]
  };
  const INTERFACE = new Set(['tap', 'tab', 'tick', 'on', 'off', 'notch', 'pop', 'launch', 'unlock', 'page', 'wash', 'arrow', 'snap']);
  // The sounds heard most often get several different takes, as on a real board.
  const TAKES = { move: 9, capture: 7, castle: 4, check: 4, pick: 4, premove: 3, glide: 3, tap: 4, tab: 3, tick: 3, arrow: 3, snap: 4 };
  // How a piece's weight changes its knock: pawns are lighter and higher, the king is the deepest. By piece number, so the first is unused.
  const WEIGHT = [1, 1.12, 1.04, 1.03, 0.95, 0.91, 0.87];

  // A few sounds stand in a wide room instead of on a table: how much of the room is heard, and for how long after the last note.
  const HALL = { brilliant: [0.24, 0.9], gem: [0.2, 0.6], great: [0.12, 0.35] };

  // Repeatable noise keeps every take identical each time it is drawn, which makes the sounds testable.
  function noise(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }; }

  // The tok of the board, as shares of its pitch: [ratio, loudness, how long it rings in seconds]. The two lowest are the hollow board under the square
  // and only sound as much as the piece has `mass`. Nothing here is higher than about two and a half times the pitch.
  const TOK = [[0.32, 0.3, 0.016], [0.6, 0.46, 0.011], [1, 1, 0.0095], [1.04, 0.14, 0.02], [1.52, 0.55, 0.006], [2.21, 0.32, 0.0038], [2.64, 0.16, 0.003]];
  // The grain of the wood: three short notes between two and four kilohertz, gone in a few thousandths, just enough to keep the tok clear. In hertz.
  const GRAIN = [[2350, 1, 0.0028], [3100, 0.75, 0.002], [3900, 0.4, 0.0014]];
  // The tock of the hard board, as shares of its pitch: [ratio, loudness, how long it rings]. The lowest is the board under the square and sounds as much as
  // the piece has `body`. CLICK is the edge of the base meeting the board, in hertz, at the pitch of a thousand: very short, and only as loud as `snap`.
  const SNAP = [[0.45, 0.55, 0.011], [1, 1, 0.0058], [1.56, 0.62, 0.004], [2.33, 0.4, 0.0028], [3.05, 0.22, 0.002]];
  const CLICK = [[3300, 1, 0.0013], [4700, 0.7, 0.0009], [6200, 0.38, 0.0006]];
  // A gentle slope down above a few kilohertz, as a thick board and the air in a room give it.
  function soften(x, hz) { const k = 1 - Math.exp(-TAU * hz / RATE); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { a += k * (x[i] - a); b += k * (a - b); x[i] = b; } }

  /* Push one resonance with the force `x` and add what it does to `out`. Each sample follows from the last two, so there is no sine to
     work out per sample. A longer, softer push leaves the high resonances almost still, just as felt does. */
  function ring(out, at, x, freq, amp, decay) {
    const w = TAU * freq / RATE, r = Math.exp(-1 / (decay * RATE)), k = 2 * r * Math.cos(w), q = r * r, g = amp * Math.sin(w);
    const end = Math.min(out.length - at, x.length + Math.ceil(decay * 8 * RATE));
    let a = 0, b = 0;
    for (let i = 0; i < end; i++) { const c = k * b - q * a + (i < x.length ? g * x[i] : 0); out[at + i] += c; a = b; b = c; }
  }
  // Two surfaces meeting for `ms` milliseconds. Bare wood is a little rough.
  function contact(ms, rough, rnd, least = 6) {
    const n = Math.max(least, Math.round(ms * RATE / 1000)), x = new Float32Array(n);
    let sum = 0;
    for (let i = 0; i < n; i++) sum += x[i] = Math.pow(Math.sin(Math.PI * (i + 0.5) / n), 2) * (1 + rnd() * rough);
    for (let i = 0; i < n; i++) x[i] /= sum;
    return x;
  }

  const DRAW = {
    knock(out, at, p, rnd) {
      const { pitch, gain, mass, snap } = p, tmp = new Float32Array(Math.min(out.length - at, Math.ceil(p.span * RATE)));
      const about = (v, by) => v * (1 + rnd() * by);
      // The bodies push each other for a third of a millisecond; the grain of the two surfaces meets in an instant, and only that stirs the bright part.
      const body = contact(0.34 + 0.2 * (1 - snap), 0.25, rnd), grain = contact(0.09, 0.5, rnd);
      for (const [ratio, amp, decay] of [[0.36, 0.3 * mass, 0.009], [0.64, 0.62 * mass, 0.0072], [1, 1, 0.0058 + 0.0016 * mass + 0.002 * snap], [1.27, 0.3, 0.005], [1.72, 0.2 + 0.3 * snap, 0.0042 + 0.004 * snap]])
        ring(tmp, 0, body, pitch * about(ratio, 0.012), about(amp, 0.1), about(decay, 0.07));
      for (const [ratio, amp, decay] of [[2.45, 0.1 + 0.62 * snap, 0.0016 + 0.0046 * snap], [3.7, 0.05 + 0.5 * snap, 0.0011 + 0.0026 * snap], [5.6, 0.42 * snap, 0.0024], [8.1, 0.26 * snap, 0.0014]])
        ring(tmp, 0, grain, Math.min(12500, pitch * about(ratio, 0.02)), about(amp, 0.14), about(decay, 0.1));
      let peak = 0;
      for (const v of tmp) peak = Math.max(peak, Math.abs(v));
      for (let i = 0; i < tmp.length; i++) out[at + i] += tmp[i] / peak * gain;
    },
    thock(out, at, p, rnd) {
      const { pitch, gain, mass, click, rock } = p, tmp = new Float32Array(Math.min(out.length - at, Math.ceil(p.span * RATE))), about = (v, by) => v * (1 + rnd() * by);
      // The felt under the piece presses for most of a millisecond, which wakes the tok and the board; a slightly quicker edge of it wakes the grain.
      const touch = (when, loud, grain) => {
        const body = contact(about(0.46, 0.12), 0.15, rnd), edge = contact(0.14, 0.3, rnd);
        for (const [ratio, amp, decay] of TOK) ring(tmp, when, body, pitch * about(ratio, 0.01), about(amp * (ratio < 0.7 ? mass : 1), 0.1) * loud, about(decay, 0.08));
        if (grain) for (const [f, amp, decay] of GRAIN) ring(tmp, when, edge, about(f * pitch / 700, 0.02), about(amp, 0.15) * loud * grain * 1.1, about(decay, 0.1));
      };
      touch(0, 1, click);
      // The piece settles and touches down once more, quietly, with no grain.
      if (rock) touch(Math.round(about(0.022, 0.15) * RATE), about(rock, 0.12), 0);
      soften(tmp, 5200);
      let peak = 0;
      for (const v of tmp) peak = Math.max(peak, Math.abs(v));
      for (let i = 0; i < tmp.length; i++) out[at + i] += tmp[i] * gain / peak;
    },
    tock(out, at, p, rnd) {
      const { pitch, gain, body, snap, rock } = p, tmp = new Float32Array(Math.min(out.length - at, Math.ceil(p.span * RATE))), about = (v, by) => v * (1 + rnd() * by);
      // A firm touch lasts a fifth of a millisecond: short enough to wake the whole tock at once. The edge of it is quicker still, and that is the click.
      const hit = (when, loud, bright) => {
        const x = contact(about(0.2, 0.12), 0.2, rnd, 4), edge = contact(0.055, 0.4, rnd, 2);
        for (const [ratio, amp, decay] of SNAP) ring(tmp, when, x, pitch * about(ratio, 0.012), about(amp * (ratio < 0.8 ? body : 1), 0.08) * loud, about(decay, 0.08));
        if (bright) for (const [f, amp, decay] of CLICK) ring(tmp, when, edge, about(f * pitch / 1000, 0.02), about(amp, 0.12) * loud * bright * 0.9, about(decay, 0.1));
      };
      hit(0, 1, snap);
      if (rock) hit(Math.round(about(0.019, 0.1) * RATE), about(rock, 0.1), snap * 0.25);
      soften(tmp, 7600);
      let peak = 0;
      for (const v of tmp) peak = Math.max(peak, Math.abs(v));
      for (let i = 0; i < tmp.length; i++) out[at + i] += tmp[i] * gain / peak;
    },
    // Each voice turns by itself, sample after sample, so there is no sine to work out on the way: it is drawn in a few milliseconds.
    swell(out, at, p) {
      const n = Math.min(out.length - at, Math.ceil(p.span * RATE)), rise = Math.exp(-1 / (p.rise * RATE)), fall = Math.exp(-1 / (p.hold * RATE));
      for (const [ratio, amp, ph] of [[1, 0.7, 0], [1.0035, 0.3, 1], [2, 0.08, 0]]) {
        const w = TAU * p.pitch * ratio / RATE, c = 2 * Math.cos(w), g = amp * p.gain;
        let a = Math.sin(ph - w), b = Math.sin(ph), up = 1, down = 1;
        for (let i = 0; i < n; i++) { out[at + i] += b * (1 - up) * down * g; const nb = c * b - a; a = b; b = nb; up *= rise; down *= fall; }
      }
    },
    clack(out, at, p, rnd) {
      // Two lacquered wooden pieces: a short, round tock with no ring after it.
      const tmp = new Float32Array(Math.min(out.length - at, Math.ceil(p.span * RATE))), about = (v, by) => v * (1 + rnd() * by), hit = contact(0.3, 0.3, rnd);
      for (const [ratio, amp, decay] of [[0.55, 0.45, 0.009], [1, 1, 0.0065], [1.47, 0.55, 0.0045], [2.1, 0.28, 0.003], [2.9, 0.12, 0.002]]) ring(tmp, 0, hit, p.pitch * about(ratio, 0.02), about(amp, 0.15), about(decay, 0.1));
      soften(tmp, 5600);
      let peak = 0;
      for (const v of tmp) peak = Math.max(peak, Math.abs(v));
      for (let i = 0; i < tmp.length; i++) out[at + i] += tmp[i] / peak * p.gain;
    },
    // A plucked strip of wood: a quick, clear note with a little knock at the front.
    bar(out, at, p, rnd) {
      const x = contact(0.7, 0.1, rnd);
      ring(out, at, x, p.pitch, p.gain * 0.8, p.hold);
      ring(out, at, x, p.pitch * 1.004, p.gain * 0.16, p.hold * 0.8);
      ring(out, at, x, p.pitch * 2.76, p.gain * 0.34, p.hold * 0.2);
      ring(out, at, x, p.pitch * 5.4, p.gain * 0.16, p.hold * 0.07);
      ring(out, at, x, 900, p.gain * 0.3, 0.005);
    },
    // A felt base over wood: soft, low noise with the slight grain of a real surface.
    slide(out, at, p, rnd) {
      const n = Math.min(out.length - at, Math.ceil(p.span * RATE));
      let lo = 0, lo2 = 0, hi = 0, grain = 0;
      for (let i = 0; i < n; i++) {
        const k = i / n, x = rnd();
        lo += (0.07 + 0.05 * k) * (x - lo); lo2 += 0.16 * (lo - lo2); hi += 0.03 * (lo2 - hi); grain += 0.004 * (rnd() - grain);
        out[at + i] += (lo2 - hi) * p.gain * 3.2 * Math.sin(Math.PI * Math.pow(k, 0.7)) * (1 + grain * 9);
      }
    },
    glass(out, at, p, rnd) {
      const x = contact(1.1, 0.05, rnd);
      for (const [ratio, amp, hold] of [[1, 0.62, 1], [1.0028, 0.34, 0.92], [2.32, 0.24, 0.5], [2.327, 0.12, 0.46], [4.25, 0.13, 0.24], [6.63, 0.07, 0.11], [9.38, 0.04, 0.06]])
        if (p.pitch * ratio < 13000) ring(out, at, x, p.pitch * ratio, p.gain * amp, p.hold * hold);
    },
    // The sound of a drop is the bubble it leaves: a pure note that slides up as the bubble closes.
    drop(out, at, p) {
      const n = Math.min(out.length - at, Math.ceil(p.span * RATE));
      let ph = 0;
      for (let i = 0; i < n; i++) { const t = i / RATE, k = i / n; ph += TAU * p.pitch * (1 + 1.5 * k * k) / RATE; out[at + i] += Math.sin(ph) * p.gain * Math.min(1, i / 90) * Math.exp(-t / 0.036); }
    },
    // A cork-like pop: a quick rise in pitch.
    blip(out, at, p) {
      const n = Math.min(out.length - at, Math.ceil(p.span * RATE));
      let ph = 0;
      for (let i = 0; i < n; i++) { const k = i / n; ph += TAU * (p.from + (p.to - p.from) * k * k) / RATE; out[at + i] += Math.sin(ph) * p.gain * Math.min(1, i / 60) * Math.pow(1 - k, 1.6); }
    }
  };

  /* The room: four echoes of different lengths that feed themselves and lose their brightness, smeared by two more. The left and the right ear get
     slightly different lengths, which is what makes it sound wide. */
  function room(x, wet, side) {
    const out = new Float32Array(x.length), tune = side ? 1.031 : 1;
    for (const [ms, back] of [[41.1, 0.84], [47.3, 0.82], [53.9, 0.8], [61.7, 0.78]]) {
      const n = Math.round(ms * tune * RATE / 1000), line = new Float32Array(n);
      let dull = 0;
      for (let i = 0, j = 0; i < x.length; i++) { const v = line[j]; dull += 0.62 * (v - dull); line[j] = x[i] + dull * back; out[i] += v * 0.25; if (++j === n) j = 0; }
    }
    for (const ms of [7.3, 2.9]) {
      const n = Math.round(ms * tune * RATE / 1000), line = new Float32Array(n);
      for (let i = 0, j = 0; i < out.length; i++) { const v = line[j], y = v - 0.6 * out[i]; line[j] = out[i] + 0.6 * y; out[i] = y; if (++j === n) j = 0; }
    }
    for (let i = 0; i < out.length; i++) out[i] = x[i] + out[i] * wet;
    return out;
  }

  function render(recipe, take, hall, side) {
    const len = Math.max(...recipe.map(p => p.t + p.span)) + 0.03 + (hall ? hall[1] : 0);
    let dry = new Float32Array(Math.ceil(len * RATE)), out = new Float32Array(dry.length);
    recipe.forEach((p, n) => DRAW[p.kind](dry, Math.round(p.t * RATE), p, noise(1234 + n * 77 + (take || 0) * 991)));
    if (hall) dry = room(dry, hall[0], side);
    // The table top, very close by: one faint early reflection. Any more would smear the knock.
    const A = Math.round(0.0034 * RATE);
    let dull = 0;
    for (let i = 0; i < out.length; i++) {
      dull += 0.3 * ((i >= A ? dry[i - A] * 0.1 : 0) - dull);
      // Leaning a little on the loud part rounds it off without dulling it.
      out[i] = Math.tanh((dry[i] + dull) * 1.15) * 0.98;
    }
    const fade = Math.min(out.length, 900);
    for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
    return out;
  }

  let ctx = null, master = null, volume = 0.7, on = true, board = true, ui = true;
  const buffers = {}, last = {}, log = [];

  function take(name, n) {
    const k = name + (n || 0);
    if (!buffers[k]) {
      const ears = HALL[name] ? 2 : 1;
      for (let e = 0; e < ears; e++) { const data = render(RECIPES[name], n, HALL[name], e); if (!e) buffers[k] = ctx.createBuffer(ears, data.length, RATE); buffers[k].getChannelData(e).set(data); }
    }
    return buffers[k];
  }
  // Draw everything ahead of time, one at a time while nothing else is happening.
  function prepare() {
    const todo = Object.keys(RECIPES).flatMap(n => Array.from({ length: TAKES[n] || 1 }, (_, i) => [n, i]));
    const idle = window.requestIdleCallback || (f => setTimeout(f, 30));
    const next = () => { const j = todo.shift(); if (j) { take(...j); idle(next); } };
    idle(next);
  }

  function wake() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      try { ctx = new A({ latencyHint: 'interactive' }); } catch (e) { return null; }
      master = ctx.createGain();
      const warm = ctx.createBiquadFilter(), even = ctx.createDynamicsCompressor();
      warm.type = 'lowpass'; warm.frequency.value = 9500; warm.Q.value = 0.4;
      // Slow enough to let the first punch through, quick enough to be gone before the next knock.
      even.threshold.value = -9; even.ratio.value = 3.5; even.attack.value = 0.008; even.release.value = 0.09;
      master.connect(warm).connect(even).connect(ctx.destination);
      prepare();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  // Browsers only allow sound after the visitor has touched the page.
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, wake, { capture: true, passive: true });

  // `delay` in milliseconds lets a knock wait until the piece has landed. `sample` plays a kind that is switched off.
  // `how` says which piece made it and where on the board, from -1 on the left to 1 on the right.
  function play(name, delay, sample, how) {
    if (!RECIPES[name]) return;
    log.push(name); if (log.length > 60) log.shift();
    if (!on || !volume || !ctx || !(sample || (INTERFACE.has(name) ? ui : board))) return;
    const t = performance.now();
    if (INTERFACE.has(name) && t - (last[name] || -99) < 28) return;
    last[name] = t;
    if (ctx.state === 'running') emit(name, delay || 0, how);
    else ctx.resume().then(() => { const late = performance.now() - t; if (late < 600) emit(name, Math.max(0, (delay || 0) - late), how); }, () => {});
  }
  const turn = {};
  function emit(name, delay, how) {
    const src = ctx.createBufferSource(), loud = ctx.createGain(), n = TAKES[name] || 1, p = (how && how.piece) & 7;
    // Never the same take twice running, and no two quite alike: each is a touch higher or lower, softer or firmer.
    const k = turn[name] = n < 2 ? 0 : turn[name] === undefined ? Math.floor(Math.random() * n) : (turn[name] + 1 + Math.floor(Math.random() * (n - 1))) % n;
    const tune = RECIPES[name].some(x => x.kind === 'bar' || x.kind === 'glass' || x.kind === 'swell'), weight = tune || !p ? 1 : WEIGHT[p];
    src.buffer = take(name, k);
    src.playbackRate.value = weight * (tune ? 1 : 0.965 + Math.random() * 0.07);
    loud.gain.value = (0.86 + Math.random() * 0.14) * (1 + (1 - weight) * 0.9);
    master.gain.value = Math.pow(volume, 1.5) * 1.6;
    let end = src.connect(loud) || loud;
    // Just enough to place the knock on its side of the board.
    if (how && how.x && ctx.createStereoPanner) { const pan = ctx.createStereoPanner(); pan.pan.value = how.x * 0.3; end = loud.connect(pan); }
    end.connect(master);
    src.start(ctx.currentTime + delay / 1000);
    // A piece that travels by itself brushes over the board on its way.
    if (how && delay > 90 && name !== 'castle') emit('glide', Math.max(0, delay - 150));
  }

  // Which sound a move makes.
  function forMove(rec, status) {
    if (status && status.over) return null;
    if (rec.check) return 'check';
    if (rec.promo) return 'promote';
    if (rec.castled) return 'castle';
    return rec.captured ? 'capture' : 'move';
  }

  return { play, forMove, render, RECIPES, HALL, INTERFACE, log, set(v, enabled, b, i) { volume = v; on = enabled; board = b !== false; ui = i !== false; } };
})();
