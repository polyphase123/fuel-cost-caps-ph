/* Screens and navigation. Routes: #home, #<chart id>, #calc, #calc-<id>, #dates, #rules, #rule-<n>, #words */
(function () {
  const F = window.FLOWS, esc = window.CHART.esc, $ = s => document.querySelector(s), main = $('#main');
  const groups = [...new Set(F.map(f => f.group))];
  const TYPE = { start: 'Start', step: 'Step', ask: 'Question', ok: 'Allowed or done', no: 'Stop or cost to the company', calc: 'Number', end: 'End' };
  let flow = null, trail = [], ro = null;

  const src = n => n.cite.startsWith('GAIR') ? 'ERC Resolution No. 38, s. 2026, ' + n.cite.replace('GAIR ', '') : 'Resolution No. 42, Annex “A”, ' + n.cite + ' (PDF page ' + n.page + ')';
  const secOf = c => { const m = /^Sec\. (\d+)/.exec(c); return m && +m[1]; };

  /* ---------- home ---------- */
  function home() {
    main.innerHTML = `<h1>Who pays for the gas? Follow the chart.</h1>
      <p class="lead">When a gas power plant wins a mid-merit contract, customers pay back its fuel. ERC Resolution No. 42, Series of 2026 sets the limits. Pick a line and tap through it, box by box, in plain words with the exact rule beside it.</p>
      <div class="row"><a class="btn" href="#big">Start with one month of fuel cost</a><a class="btn alt" href="#calc">Try the numbers</a></div>
      <div class="map">${groups.slice(1).map((g, i) => `<section class="ln l${i + 1}"><h2>${esc(g)}</h2><ol>${F.filter(f => f.group === g).map(f => `<li><a href="#${f.id}">${esc(f.title)}<small>${esc(f.sub)}</small></a></li>`).join('')}</ol></section>`).join('')}</div>
      <div class="figs"><div><b>7,018</b><span>Btu per kWh, the heat rate cap for existing combined-cycle plants (Sec. 2)</span></div><div><b>US$1.00</b><span>per MMBtu, the most a terminal fee can recover until the ERC approves the final amount (Sec. 3(h)(2))</span></div><div><b>20%</b><span>the jump over the three-month average that starts smoothing (Sec. 6)</span></div><div><b>6%</b><span>simple interest a year on money that must go back (Sec. 7)</span></div></div>
      <h2 style="margin-top:40px">About the resolution</h2>
      <p style="margin-top:12px">Resolution No. 42 adopts the Fuel Cost Caps Rules, attached as Annex “A”. It is dated 23 December 2026 and was approved by referendum on 22 December 2026. It fills in the values left open by Resolution No. 38, the main auction rules known as the GAIR. It takes effect right after its complete publication (Sec. 19).</p>
      <p>The quotes come from the 24-page signed copy. A few steps, such as the 10-day monthly report, come from Resolution No. 38 and are marked GAIR.</p>`;
  }

  /* ---------- chart ---------- */
  const node = id => flow.nodes.find(n => n.id === id);
  function redraw() {
    const c = $('#chart'); if (!c || !flow) return;
    const hot = new Set(trail.slice(1).map((id, i) => trail[i] + '>' + id));
    window.CHART.draw(c, flow, hot);
    c.querySelectorAll('.nd').forEach(b => { const on = b.dataset.id === trail[trail.length - 1]; b.classList.toggle('cur', on); b.setAttribute('aria-pressed', on); });
  }
  function showNode(id, how) {
    if (how === 'next') trail.push(id); else if (how === 'back') trail.pop(); else trail = [id];
    const n = node(trail[trail.length - 1]), out = flow.edges.filter(e => e.a === n.id), p = $('#panel'), s = secOf(n.cite);
    const go = n.go && F.find(f => f.id === n.go), tool = n.calc && window.TOOLS.list.find(t => t.id === n.calc);
    p.innerHTML = `<button class="x" data-close aria-label="Close">×</button><p class="cite">${TYPE[n.t]}</p><h3>${esc(n.label)}</h3>
      <h4>In plain words</h4><p>${esc(n.eli)}</p><h4>What the rule says</h4><blockquote>${esc(n.q)}</blockquote>
      <p class="cite">${esc(src(n))}${s && !n.cite.startsWith('GAIR') ? ` · <a href="#rule-${s}">Read Section ${s}</a>` : ''}</p>
      <div class="nx">${out.map(e => `<button class="btn" data-next="${e.b}">${e.l ? `<b>${esc(e.l)}</b>` : ''}${esc(e.l ? '→ ' : 'Next: ')}${esc(node(e.b).label)}</button>`).join('')}
      ${tool ? `<a class="btn alt" href="#calc-${tool.id}">Open the calculator: ${esc(tool.name)}</a>` : ''}${go ? `<a class="btn alt" href="#${go.id}">Open the chart: ${esc(go.title)}</a>` : ''}${n.page2 ? '<a class="btn alt" href="#dates">Work out the date</a>' : ''}
      ${trail.length > 1 ? '<button class="btn alt" data-back>Back one box</button>' : ''}</div>`;
    p.hidden = false; p.scrollTop = 0; document.body.classList.add('open'); redraw();
    const b = $(`.nd[data-id="${n.id}"]`), r = b.getBoundingClientRect(), small = innerWidth <= 980, floor = small ? innerHeight * 0.44 : innerHeight - 30;
    if (how !== 'init' && (r.top < 70 || r.bottom > floor)) scrollBy({ top: r.top - (small ? 90 : 160), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  function closePanel() { const p = $('#panel'); if (p) p.hidden = true; document.body.classList.remove('open'); trail = []; redraw(); }

  function chart(f) {
    flow = f; trail = [];
    const i = F.indexOf(f), nx = F[i + 1];
    main.innerHTML = `<p class="crumb"><a href="#home">All charts</a> · ${esc(f.group)}</p><h1>${esc(f.title)}</h1><p class="lead">${esc(f.sub)}</p>
      <div class="eli"><b>Explain it like I'm 15</b><p>${esc(f.eli)}</p></div>
      <div class="row"><button class="btn" data-walk>Walk me through it</button></div>
      <div class="key"><span><i class="ask"></i>Question</span><span><i class="ok"></i>Allowed or done</span><span><i class="no"></i>Company pays or stop</span><span><i class="calc"></i>Number</span><span>Tap any box for the plain words and the rule.</span></div>
      <div class="work">${window.CHART.html(f)}<aside class="panel" id="panel" aria-live="polite" hidden></aside></div>
      <details><summary>Read this chart as text</summary><ol class="steps">${f.nodes.map(n => `<li><b>${esc(n.label)}</b><br>${esc(n.eli)}<br><span class="cite">${esc(src(n))}</span>${f.edges.filter(e => e.a === n.id).map(e => `<br><span class="cite">${esc(e.l || 'Next')} → ${esc(node(e.b).label)}</span>`).join('')}</li>`).join('')}</ol></details>
      <div class="row">${nx ? `<a class="btn alt" href="#${nx.id}">Next chart: ${esc(nx.title)}</a>` : ''}</div>`;
    ro = new ResizeObserver(redraw); ro.observe($('#chart'));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
    if (innerWidth > 980) showNode(f.nodes[0].id, 'init'); else redraw();
  }

  /* ---------- rules ---------- */
  const T2 = `<table><tr><th>Facility Type</th><th>Reference Heat Rate Cap, HHV (Btu/kWh)</th></tr><tr><td>Existing CCGT (Lots 1 and 2)</td><td>7,018</td></tr><tr><td>CCGT – New-Build</td><td>6,770</td></tr><tr><td>OCGT – New-Build</td><td>10,870</td></tr><tr><td>Gas-Reciprocating Engine – New-Build</td><td>8,870</td></tr></table>`;
  const T3 = `<table><tr><th>Add-On Cost Component</th><th>Maximum Cap (US$/MMBtu)</th><th>Applies to</th></tr>${[
    ['Regasification / Terminal Fees', 'As approved by the Commission under paragraph (h), with no mark-up (pending approval: lesser of actual and 1.00, subject to true-up under that paragraph)', 'Costs of LNG regasification at a Floating Storage and Regasification Unit (FSRU) or onshore import terminal, including terminal access charges, regasification service fees, and boil-off gas charges. Applicable to Imported LNG only.'],
    ['Pipeline Transportation', '0.25', 'All Fuel Source Categories, only where paragraph (f) allows'],
    ['LNG Storage', '0.30', 'Imported LNG only, where provided under an agreement separate from the terminal service, by a party other than the terminal operator or its affiliate (see paragraph (l))'],
    ['Marine / Trucking Transportation', '0.00', 'First Auction Round'], ['Gas Processing / Conditioning', '0.00', 'First Auction Round'],
    ['Measurement, Testing, and Metering', '0.00', 'First Auction Round; port, measurement, and custody-transfer services at the terminal, including the fee of the independent surveyor or laboratory under Section 11(b)(1), are within the Regasification / Terminal Fees cap'],
    ['Total cap, Imported LNG', 'Sum of approved component caps', 'Sum of the components above, as approved'], ['Total cap, Indigenous Natural Gas', '0.25', 'Pipeline Transportation only, where paragraph (f) allows'],
    ['Total cap, Blended Natural Gas', 'Weighted', 'Weighted by the MMBtu of each source in the month under Section 16 of the Rules']].map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
  const CAP = `<p class="fm">Cap<sub>m</sub> = B × <span class="fr"><span>F<sub>m</sub></span><span>f(L<sub>R</sub>)</span></span> × (1 + 0.005 × n)</p>`;
  const plain = h => h.replace(/<[^>]+>/g, ' ');
  function rules(open, q) {
    const words = (q || '').trim().toLowerCase();
    const hit = s => !words || (s.title + ' ' + s.p.map(p => (p[2] === '@T2' ? plain(T2) : p[2] === '@T3' ? plain(T3) : p[2])).join(' ')).toLowerCase().includes(words);
    const markup = t => { const e = esc(t); if (!words) return e; const w = esc(words).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return e.replace(new RegExp(w, 'gi'), m => `<mark>${m}</mark>`); };
    const list = window.ANNEX.filter(hit);
    $('#list').innerHTML = (words ? `<p class="note">${list.length} of 19 sections contain “${esc(q)}”.</p>` : '') + list.map(s => {
      const note = window.SECTION_NOTES[s.n]; let pg = 0;
      return `<details class="sec" id="rule-${s.n}"${open === s.n || words ? ' open' : ''}><summary>Section ${s.n}. ${markup(s.title)}</summary>
        <div class="eli"><b>${esc(note[0])}</b><p>${esc(note[1])}</p></div>${note[2].length ? `<div class="row">${note[2].map(id => `<a class="btn alt" href="#${id}">${esc(F.find(f => f.id === id).title)}</a>`).join('')}</div>` : ''}
        <div class="tx">${s.p.map(p => { let h = ''; if (p[3] !== pg) { pg = p[3]; h = `<p class="pg">PDF page ${pg}</p>`; }
          return h + (p[2] === '@T2' ? T2 : p[2] === '@T3' ? T3 : p[2] === '@CAP' ? CAP : `<p class="i${p[1]}">${p[0] ? `<span class="mk">${esc(p[0])}</span>` : ''}${markup(p[2])}</p>`); }).join('')}</div></details>`;
    }).join('');
  }
  function rulesView(n) {
    main.innerHTML = `<h1>The rules, word for word</h1><p class="lead">All 19 sections of Annex “A”, each with a short plain-language note on top.</p><div class="search"><label for="find">Search the text</label><input id="find" type="search" placeholder="Try: take-or-pay, overhaul, affiliate"></div><div id="list"></div>`;
    rules(n, '');
    if (n) $('#rule-' + n).scrollIntoView();
  }
  function wordsView() {
    main.innerHTML = `<h1>Words to know</h1><p class="lead">The terms that make these rules look harder than they are.</p><dl class="words">${window.WORDS.map(w => `<div><dt>${esc(w[0])}</dt><dd>${esc(w[1])}<br><small>${esc(w[2])}</small></dd></div>`).join('')}</dl>`;
  }

  /* ---------- router ---------- */
  function route(first) {
    if (ro) { ro.disconnect(); ro = null; }
    flow = null; document.body.classList.remove('open');
    const h = location.hash.slice(1) || 'home', f = F.find(x => x.id === h);
    let v = 'home';
    if (f) chart(f);
    else if (/^calc/.test(h)) { v = 'calc'; main.innerHTML = window.TOOLS.calcView(); window.TOOLS.start('calc'); }
    else if (h === 'dates') { v = 'dates'; main.innerHTML = window.TOOLS.datesView(); window.TOOLS.start('dates'); }
    else if (/^rule/.test(h)) { v = 'rules'; rulesView(+h.split('-')[1] || 0); }
    else if (h === 'words') { v = 'words'; wordsView(); }
    else home();
    document.querySelectorAll('nav a').forEach(a => { const on = a.dataset.v === v; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    const t = /^(calc|rule)-/.test(h) && document.getElementById(h);
    if (t) t.scrollIntoView(); else scrollTo(0, 0);
    if (first !== true) main.focus({ preventScroll: true });
  }
  addEventListener('hashchange', route);
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.id) showNode(b.dataset.id);
    else if (b.dataset.next) showNode(b.dataset.next, 'next');
    else if ('back' in b.dataset) showNode(null, 'back');
    else if ('close' in b.dataset) closePanel();
    else if ('walk' in b.dataset) showNode(flow.nodes[0].id);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && innerWidth <= 980) closePanel(); });
  document.addEventListener('input', e => { if (e.target.id === 'find') rules(0, e.target.value); });
  route(true);
})();
