(() => {
  const bad = [];
  for (const o of OPENINGS) {
    Openings.start(o.id, 'watch'); Video.pause();
    const V = Video.compile(o.id), st = document.querySelector('.vd-stage').getBoundingClientRect();
    for (const s of V.segs) {
      Video.seek(s.t1 - 350);
      if (s.kind === 'intro') { const h = document.querySelector('.vd-name').getBoundingClientRect(), p = document.querySelector('.vd-title .vd-hi').getBoundingClientRect(); if (h.bottom > st.bottom || h.right > st.right + 1) bad.push(o.id + ' title'); continue; }
      if (s.kind === 'band') { const n = document.querySelector('.vd-band span'); if (n.getBoundingClientRect().right > st.right - 4) bad.push(o.id + ' band ' + s.text); continue; }
      if (s.kind === 'outro') { const r = [...document.querySelectorAll('.vd-keep li')].pop().getBoundingClientRect(); if (r.bottom > st.bottom) bad.push(o.id + ' outro'); continue; }
      const c = document.querySelector('.vd-cap').getBoundingClientRect(), m = document.querySelector('.vd-man').getBoundingClientRect(), y = document.querySelector('.vd-say').getBoundingClientRect(), mv = document.querySelector('.vd-moves').getBoundingClientRect();
      const low = Math.max(c.bottom, mv.height ? mv.bottom : 0);
      if (s.say && y.top < low - 2) bad.push(`${o.id}: bubble over words by ${Math.round(low - y.top)}: ${s.text.slice(0, 40)}`);
      if (m.top < low - 30) bad.push(`${o.id}: head under words by ${Math.round(low - m.top)}: ${s.text.slice(0, 40)}`);
      if (s.say && y.right > st.right + 1) bad.push(`${o.id}: bubble too wide: ${s.say}`);
      if (c.right > st.right + 1 || c.bottom > st.bottom) bad.push(`${o.id}: words too big: ${s.text.slice(0, 40)}`);
    }
  }
  return { w: innerWidth, bad };
})()
