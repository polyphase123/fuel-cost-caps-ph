/* Draws one flowchart: boxes sit on a CSS grid, arrows are routed around them. */
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PAD = 5;

  const hitsBox = (p, q, b) => {
    const x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]), y0 = Math.min(p[1], q[1]), y1 = Math.max(p[1], q[1]);
    return x1 > b.l - PAD && x0 < b.r + PAD && y1 > b.t - PAD && y0 < b.b + PAD;
  };
  const overlap = (p, q, r, s) => {
    for (const i of [0, 1]) {
      const j = 1 - i;
      if (p[i] === q[i] && r[i] === s[i] && Math.abs(p[i] - r[i]) < 4) {
        const o = Math.min(Math.max(p[j], q[j]), Math.max(r[j], s[j])) - Math.max(Math.min(p[j], q[j]), Math.min(r[j], s[j]));
        if (o > 2) return o;
      }
    }
    return 0;
  };
  const segs = p => p.slice(1).map((q, i) => [p[i], q]).filter(([a, b]) => a[0] !== b[0] || a[1] !== b[1]);

  function route(a, b, boxes, gutters, done, e) {
    const c = [], ax = a.cx, ay = a.cy, bx = b.cx, by = b.cy;
    const down = b.t > a.b, up = b.b < a.t, side = bx > ax ? 'r' : 'l';
    if (down) {
      const mids = [b.t - 17, a.b + 14, b.t - 24, a.b + 21];
      if (Math.abs(ax - bx) < 4) c.push([[ax, a.b], [ax, b.t]]);
      else {
        c.push([[a[side], ay], [bx, ay], [bx, b.t]]);
        mids.forEach(y => c.push([[ax, a.b], [ax, y], [bx, y], [bx, b.t]]));
      }
      gutters.forEach(g => {
        const s = g > ax ? 'r' : 'l', bs = g > bx ? 'r' : 'l';
        c.push([[a[s], ay], [g, ay], [g, by], [b[bs], by]]);
        mids.forEach(y => c.push([[a[s], ay], [g, ay], [g, y], [bx, y], [bx, b.t]]));
      });
    } else if (up) {
      c.push([[a[side], ay], [bx, ay], [bx, b.b]]);
      gutters.forEach(g => c.push([[a[g > ax ? 'r' : 'l'], ay], [g, ay], [g, by], [b[g > bx ? 'r' : 'l'], by]]));
    } else c.push([[a[side], (Math.max(a.t, b.t) + Math.min(a.b, b.b)) / 2], [b[side === 'r' ? 'l' : 'r'], (Math.max(a.t, b.t) + Math.min(a.b, b.b)) / 2]]);
    let best, low = Infinity;
    for (const p of c) {
      const ss = segs(p);
      let v = ss.length * 14;
      for (const [q, r] of ss) {
        v += (Math.abs(q[0] - r[0]) + Math.abs(q[1] - r[1])) / 12;
        for (const x of boxes) if (x !== a && x !== b && hitsBox(q, r, x)) v += 5000;
        for (const d of done) for (const [t, u] of segs(d.p)) if (d.e.b !== e.b) v += overlap(q, r, t, u) * (d.e.a === e.a ? (e.l ? 14 : 1.5) : 12);
      }
      // a line may not run back through its own boxes
      ss.forEach(([q, r], i) => { if (i > 0 && hitsBox(q, r, { l: a.l + 6, r: a.r - 6, t: a.t + 6, b: a.b - 6 })) v += 5000; if (i < ss.length - 1 && hitsBox(q, r, { l: b.l + 6, r: b.r - 6, t: b.t + 6, b: b.b - 6 })) v += 5000; });
      if (v < low) { low = v; best = p; }
    }
    return { p: best, bad: low >= 5000 };
  }

  function draw(host, flow, hot) {
    const o = host.getBoundingClientRect(), box = {};
    host.querySelectorAll('.nd').forEach(n => {
      const r = n.getBoundingClientRect();
      box[n.dataset.id] = { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, cx: (r.left + r.right) / 2 - o.left, cy: (r.top + r.bottom) / 2 - o.top };
    });
    const boxes = Object.values(box), cols = getComputedStyle(host), gap = parseFloat(cols.columnGap), pl = parseFloat(cols.paddingLeft);
    const w = cols.gridTemplateColumns.split(' ').map(parseFloat), g1 = pl + w[0] + gap / 2, g2 = pl + w[0] + gap + w[1] + gap / 2;
    const k = gap > 30 ? 8 : 5, gutters = [g1, g2, g1 - k, g1 + k, g2 - k, g2 + k, pl / 2 - 1, o.width - pl / 2 + 1];
    const done = [], placed = [];
    let out = '', labels = '', bad = [];
    // answers to a question choose their way out first
    for (const e of flow.edges.slice().sort((a, b) => !!b.l - !!a.l)) {
      const r = route(box[e.a], box[e.b], boxes, gutters, done, e);
      if (r.bad) bad.push(e.a + '>' + e.b);
      done.push({ p: r.p, e });
      const on = hot && hot.has(e.a + '>' + e.b);
      out += `<path class="${on ? 'hot' : ''}" d="M${r.p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}" marker-end="url(#ar)"/>`;
      if (e.l) {
        // first spot near the start of the line that is clear of boxes, other labels and the edges
        const hw = e.l.length * 3.5 + 3, hh = 9, spots = [];
        for (const [q, t] of segs(r.p)) {
          const L = Math.abs(q[0] - t[0]) + Math.abs(q[1] - t[1]), ux = (t[0] - q[0]) / L, uy = (t[1] - q[1]) / L;
          for (let d = 9; d < L - 4; d += 3) spots.push([q[0] + ux * d, q[1] + uy * d]);
        }
        const cost = ([x, y]) => boxes.reduce((v, k) => v + Math.max(0, Math.min(x + hw, k.r) - Math.max(x - hw, k.l)) * Math.max(0, Math.min(y + hh, k.b) - Math.max(y - hh, k.t)), 0)
          + placed.reduce((v, k) => v + (Math.abs(x - k[0]) < hw + k[2] && Math.abs(y - k[1]) < 18 ? 900 : 0), 0) + (x - hw < -6 || x + hw > o.width + 6 ? 5 : 0);
        let at = spots[0], c = Infinity;
        for (const q of spots) { const v = cost(q); if (v < c) { c = v; at = q; } if (!v) break; }
        placed.push([at[0], at[1], hw]);
        labels += `<span class="lb" style="left:${at[0]}px;top:${at[1]}px">${esc(e.l)}</span>`;
      }
    }
    host.querySelector('svg').innerHTML = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>` + out;
    host.querySelectorAll('.lb').forEach(n => n.remove());
    host.insertAdjacentHTML('beforeend', labels);
    host.dataset.bad = bad.join(' ');
  }

  const html = flow => `<div class="chart" id="chart"><svg aria-hidden="true"></svg>${flow.nodes.map(n =>
    `<button class="nd ${n.t}" data-id="${n.id}" style="grid-column:${n.c + 1};grid-row:${n.r + 1}">${esc(n.label)}</button>`).join('')}</div>`;

  root.CHART = { html, draw, esc };
})(window);
