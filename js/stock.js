/* Stockfish, the strongest chess engine there is, for everything that judges a move: Classify, the Analysis page and marks during a game.
   It is free software (GPL 3, https://github.com/nmrugg/stockfish.js) and comes as one script from a public library the first time it is needed.
   It runs in workers of its own, so the page never waits for it.

   Two of them share the work. A small Stockfish (one megabyte) answers within a second or so. The full one is ten times the size and takes over the moment it has
   arrived. Each is tried along two roads: a worker that loads the script itself, and, where that is not allowed, a script tag whose engine is then handed to a
   worker. They come from two different libraries, so one bad day of one of them changes nothing. Only if all of that fails does engine.js do the judging.
     Stock.look({ start, moves, nodes, lines, rank, fresh, tell })   what is this position worth?
       -> { lines: [{ uci, s, pv }], depth, early }, best line first. `s` is in hundredths of a pawn for the side to move, and a mate in n
          is 100000 minus its half moves, as in engine.js. `early[d]` is the move it liked best after d steps. The promise has a stop(). */
const Stock = (() => {
  const MATE = 100000;
  const QUICK = { name: 'Stockfish 10', url: 'https://cdn.jsdelivr.net/npm/stockfish@10.0.2/src/stockfish.asm.js', wait: 20000 };
  const FULL = { name: 'Stockfish 18', url: 'https://unpkg.com/stockfish@18.0.8/bin/stockfish-18-asm.js', wait: 120000, tag: true };
  const LITE = { name: 'Stockfish 19 Lite', url: 'https://unpkg.com/stockfish@19.0.1/bin/stockfish-19-asm.js', wait: 90000, tag: true };
  const small = matchMedia('(pointer: coarse)').matches || !!(navigator.connection && navigator.connection.saveData);
  const BEST = small ? LITE : FULL;
  const MOST = small ? 1 : Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 4) - 2));

  let state = 'idle', home = null, loading = null, settled = null, why = '';        // idle | loading | ready | off
  let team = [];
  const queue = [], memory = new Map();

  /* ---------- roads ---------- */
  const blob = s => URL.createObjectURL(new Blob([s], { type: 'text/javascript' }));
  // What the script would do by itself in a worker: feed the engine one command at a time, and hold back new questions while it is thinking.
  const GLUE = `;var M={listener:function(s){postMessage(s)},locateFile:function(f){return f}},I=[],Q=[];
    function say(c){M.ccall('command',null,['string'],[c],{async:/^go\\b/.test(c)})}
    function next(){while(Q.length&&(!M._isSearching||!M._isSearching()))say(Q.shift())}
    function hear(c){c=c.trim();if(/^(go|setoption)/.test(c))Q.push(c);else say(c);next()}
    onmessage=function(e){if(M.up)hear(e.data);else I.push(e.data)};
    ENGINE(M).then(function up(){if(M._isReady&&!M._isReady())return setTimeout(up,10);M.onDoneSearching=function(){setTimeout(next,1)};M.up=true;I.forEach(hear)});`;
  const tags = new Map();
  function viaTag(kit) {
    if (!tags.has(kit)) tags.set(kit, new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = kit.url; s.async = true;
      s.onerror = () => no(new Error('the script was blocked or is not there'));
      s.onload = () => { const f = s._exports; s.remove(); if (typeof f !== 'function') no(new Error('the script brought no engine')); else ok(blob(`var TA='',A='';var ENGINE=${f.toString()}${GLUE}`)); };
      document.head.append(s);
    }));
    return tags.get(kit);
  }

  function hire(kit, road) {
    return new Promise((ok, no) => {
      const h = { w: null, job: null, up: false, kit };
      const lost = e => { clearTimeout(late); if (h.w) h.w.terminate(); team = team.filter(t => t !== h); const j = h.job; h.job = null; if (j) { queue.unshift(j); pump(); } no(new Error(e)); };
      const late = setTimeout(() => lost('it took too long to arrive'), kit.wait);
      const begin = url => {
        try { h.w = new Worker(url); } catch (e) { lost('this page may not start a worker'); return; }
        h.w.onerror = e => { e.preventDefault(); lost(String(e.message || 'the script was blocked').slice(0, 140)); };
        h.w.onmessage = e => {
          const s = String(e.data);
          if (s === 'uciok') { h.w.postMessage('setoption name Hash value 32'); h.w.postMessage('isready'); }
          else if (s === 'readyok') { if (!h.up) { h.up = true; clearTimeout(late); ok(h); } }
          else if (h.job) hear(h, s);
        };
        h.w.postMessage('uci');
      };
      if (road === 'tag') viaTag(kit).then(begin, e => lost(e.message)); else begin(blob(`importScripts(${JSON.stringify(kit.url)})`));
    });
  }
  // The first worker of a kit also finds out which road is open. The others take the same one.
  async function fetchKit(kit) {
    for (const road of kit.tag ? ['file', 'tag'] : ['file']) try { const h = await hire(kit, road); kit.road = road; return h; } catch (e) { why = `${kit.name}: ${e.message}`; }
    return null;
  }
  function use(h) {
    // The old hands finish what they are doing and go home.
    for (const t of team) if (!t.job) t.w.terminate(); else t.leaving = true;
    team = [h]; home = h.kit; memory.clear(); state = 'ready'; why = ''; news(); pump();
  }

  // Ready or not: resolves to true when Stockfish can be asked, and to false when this page has to do without it.
  function load() {
    if (loading) return loading;
    state = 'loading'; news();
    let best = false;
    const big = sleep(250).then(() => fetchKit(BEST)).then(h => { if (h) { best = true; use(h); } return !!h; });
    const quick = fetchKit(QUICK).then(h => { if (!h) return false; if (best) h.w.terminate(); else use(h); return true; });
    settled = Promise.all([big, quick]);
    loading = new Promise(done => {
      big.then(ok => ok && done(true)); quick.then(ok => ok && done(true));
      settled.then(([a, b]) => { if (a || b) return; state = 'off'; home = null; news(); done(false); });
    });
    return loading;
  }
  // For a review that wants the full one: waits for it a while, then takes what is there.
  const best = (ms = 15000) => load().then(ok => ok && home !== BEST ? Promise.race([settled, sleep(ms)]).then(() => true) : ok);
  function again() { if (state !== 'off') return load(); loading = null; tags.clear(); return load(); }
  const news = () => dispatchEvent(new CustomEvent('stock', { detail: state }));

  /* ---------- one question ---------- */
  function hear(h, s) {
    const j = h.job;
    if (s.startsWith('info ')) {
      const d = / depth (\d+)/.exec(s), v = / score (cp|mate) (-?\d+)/.exec(s), pv = / pv (.+)$/.exec(s), c = / nodes (\d+)/.exec(s);
      if (!d || !v || !pv || / (lower|upper)bound/.test(s)) return;
      const n = +(/ multipv (\d+)/.exec(s) || [0, 1])[1] - 1, x = +v[2], moves = pv[1].replace(/ bmc .*$/, '').trim().split(' ');
      // A line that is still from the step before is kept until its own step is done, so the list never mixes good news with old.
      j.lines[n] = { uci: moves[0], s: v[1] === 'cp' ? x : x > 0 ? MATE - 2 * x + 1 : -MATE - 2 * x, pv: moves };
      if (c) j.seen = +c[1];
      if (!n) { j.depth = +d[1]; j.early[j.depth] = moves[0]; }
      if (j.o.tell && n === j.want - 1 && !j.over) j.o.tell(result(j));
      return;
    }
    if (s.startsWith('bestmove')) { h.job = null; if (h.leaving) h.w.terminate(); finish(j, h.kit !== home); pump(); }
  }
  // Two lines can start with the same move while a step is half done: the first one counts.
  const result = j => { const seen = new Set(), all = j.lines.filter(l => l && !seen.has(l.uci) && seen.add(l.uci)); return { lines: all.slice(0, 1).concat(all.slice(1).sort((a, b) => b.s - a.s)), depth: j.depth, early: j.early.slice(), nodes: j.o.nodes, seen: j.seen, fresh: !!j.o.fresh }; };
  function finish(j, old) {
    const r = result(j);
    if (!old && !j.over && r.lines.length) { const was = memory.get(j.key); if (!was || was.nodes < r.nodes || (was.nodes === r.nodes && (r.fresh || !was.fresh))) { memory.set(j.key, r); if (memory.size > 900) memory.delete(memory.keys().next().value); } }
    j.over = true; j.done(r.lines.length ? r : null);
  }
  function pump() {
    while (queue.length) {
      const h = team.find(t => !t.job);
      if (!h) {
        // Another pair of hands, if there is enough to do and the device can spare them.
        if (team.length && team.length + pump.coming < Math.min(MOST, queue.length + team.length)) { const kit = home; pump.coming++; hire(kit, kit.road).then(n => { pump.coming--; if (kit === home) { team.push(n); pump(); } else n.w.terminate(); }, () => { pump.coming--; }); }
        return;
      }
      queue.sort((a, b) => (b.o.rank || 0) - (a.o.rank || 0));
      const j = queue.shift();
      if (j.over) { j.done(null); continue; }
      h.job = j; j.h = h; j.lines = []; j.early = []; j.depth = 0; j.seen = 0;
      // `fresh`: nothing remembered from other positions, so `early` tells the truth about how hard a move is to find.
      if (j.o.fresh) h.w.postMessage('ucinewgame');
      h.w.postMessage('setoption name MultiPV value ' + j.want);
      h.w.postMessage(`position ${j.o.start ? 'fen ' + j.o.start : 'startpos'}${j.o.moves && j.o.moves.length ? ' moves ' + j.o.moves.join(' ') : ''}`);
      h.w.postMessage('go nodes ' + j.o.nodes);
    }
  }
  pump.coming = 0;

  // Questions that are waiting or being worked on, by their key, so that the same question asked twice is only worked out once.
  const busy = new Map();
  function look(o) {
    const start = o.start === undefined || o.start === CC.START ? '' : o.start;
    o = Object.assign({ nodes: 60000, lines: 1 }, o, { start });
    const key = `${start}|${(o.moves || []).join(' ')}|${o.lines}`, known = memory.get(key), same = busy.get(key);
    if (!(known && known.nodes >= o.nodes && (known.fresh || !o.fresh)) && same && !same.over && same.o.nodes >= o.nodes && (same.o.fresh || !o.fresh) && !o.tell) {
      // Somebody is already working this one out, perhaps ahead of time: wait for that answer, and lend it this one's hurry.
      if ((o.rank || 0) > (same.o.rank || 0)) { same.o.rank = o.rank; pump(); }
      let mine = null;
      const q = new Promise(done => { mine = done; same.ends.push(done); });
      q.stop = () => { const i = same.ends.indexOf(mine); if (i >= 0) { same.ends.splice(i, 1); mine(null); } };
      return q;
    }
    let j = null, own = null;
    const p = known && known.nodes >= o.nodes && (known.fresh || !o.fresh) ? Promise.resolve(known) : new Promise(done => {
      own = done;
      const ends = [done];
      j = { o, key, want: o.lines, lines: [], early: [], depth: 0, seen: 0, over: false, ends, done: r => { if (busy.get(key) === j) busy.delete(key); for (const f of ends.splice(0)) f(r); } };
      busy.set(key, j);
      if (known && o.tell) o.tell(known);
      queue.push(j); pump();
    });
    p.stop = () => {
      if (!j || j.over) return;
      // Others are waiting for the same answer: only this one stops waiting.
      if (j.ends.length > 1) { const i = j.ends.indexOf(own); if (i >= 0) { j.ends.splice(i, 1); own(null); } return; }
      j.over = true; if (j.h && j.h.job === j) j.h.w.postMessage('stop'); else { const i = queue.indexOf(j); if (i >= 0) queue.splice(i, 1); j.done(null); }
    };
    return p;
  }

  return { load, best, again, look, MATE, get state() { return state; }, get why() { return why; }, get full() { return home === BEST; }, get name() { return state === 'ready' ? home.name : 'the MoreChess engine'; }, get lanes() { return MOST; } };
})();
