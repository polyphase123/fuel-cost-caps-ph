/* Calculator and deadline screens. Inputs are remembered in this browser only. */
(function (root) {
  const C = root.CALC, esc = root.CHART.esc;
  const KEY = 'fcc-inputs-v1';
  let mem = {};
  try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* storage off */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* storage off */ } };
  const n = (v, d = 2) => Number(v).toLocaleString('en-PH', { minimumFractionDigits: d, maximumFractionDigits: d });
  const peso = v => '₱' + (Math.abs(v) >= 1e6 ? n(v / 1e6, 2) + ' million' : n(v, 2));
  const day = s => { const [y, m, d] = s.split('-').map(Number); return d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + y; };
  const bar = (k, v, max, cls, txt) => `<div class="bar"><span>${esc(k)}</span><div><i class="${cls || ''}" style="width:${max > 0 ? Math.max(0, Math.min(100, v / max * 100)) : 0}%"></i></div><em>${txt}</em></div>`;
  /* field: [id, label, default, options?]  options: {sel:[[value,text]]} or {date:1} */
  const field = (t, f) => {
    const id = t + '-' + f[0], v = mem[id] !== undefined ? mem[id] : f[2], o = f[3] || {};
    const ctl = o.sel ? `<select id="${id}">${o.sel.map(s => `<option value="${s[0]}"${String(v) === String(s[0]) ? ' selected' : ''}>${esc(s[1])}</option>`).join('')}</select>`
      : `<input id="${id}" type="${o.date ? 'date' : 'number'}" ${o.date ? '' : 'inputmode="decimal" step="any" min="0"'} value="${esc(v)}">`;
    return `<div class="f"><label for="${id}">${esc(f[1])}</label>${ctl}</div>`;
  };
  const CURVE = [[40, 1.17], [50, 1.11], [60, 1.07], [68, 1.045], [80, 1.02], [100, 1]];

  const tools = [
    { id: 'cap', name: 'Monthly heat rate cap', cite: 'Sec. 2(d), 2(f)(8), 2(h)', flow: 'cap',
      eli: 'How much gas may this plant burn per kWh this month? Harder months and older plants get a bit more room.',
      fields: [['type', 'Plant type', 'existing', { sel: [['existing', 'Existing CCGT, 7,018'], ['ccgt', 'New CCGT, 6,770'], ['ocgt', 'New OCGT, 10,870'], ['engine', 'New gas engine, 8,870']] }],
        ['n', 'Full years since deliveries began (n)', 1], ['l1', 'Loading, first block of hours (%)', 100], ['e1', 'Share of the month\'s energy (%)', 30], ['l2', 'Loading, second block (%)', 68], ['e2', 'Share of energy (%)', 40], ['l3', 'Loading, third block (%)', 50], ['e3', 'Share of energy (%)', 30],
        ['hr', 'Actual heat rate this month (Btu/kWh)', 7150]],
      more: ['Guarantee, test result and plant curve', [['guar', 'Guaranteed heat rate at the same loading (0 if none)', 0], ['ver', 'Verified test curve at the same loading (0 if none)', 0], ['unc', 'Measuring uncertainty in the test report (%, limit 1.5)', 1], ['nt', 'Full years since that test', 0], ['b', 'Existing CCGT only: B re-established by the ERC (0 if none)', 0]].concat(CURVE.map(c => ['f' + c[0], `f at ${c[0]}% loading`, c[1]]))],
      run: v => {
        const r = C.monthlyCap({ type: v.type, n: v.n, hours: [[v.l1, v.e1], [v.l2, v.e2], [v.l3, v.e3]].filter(h => h[1] > 0), curve: CURVE.map(c => [c[0], v['f' + c[0]]]), guarantee: v.guar, verified: v.ver, unc: v.unc, nTest: v.nt, provenB: v.b });
        const use = Math.min(r.cap, v.hr), m = Math.max(r.cap, v.hr) * 1.02, over = v.hr > r.cap;
        return `<div class="big">${n(r.cap, 0)} <small>Btu/kWh cap</small></div>
          <p>${n(r.B, 0)} × (${n(r.Fm, 4)} ÷ ${n(r.fR, 4)}) × (1 + 0.005 × ${n(v.n, 0)}) = ${n(r.formula, 0)}${r.by !== 'Formula' ? `. The ${r.by.toLowerCase()} is lower, so it becomes the cap.` : ''}</p>
          ${bar('Cap', r.cap, m, '', n(r.cap, 0))}${bar('Actual', v.hr, m, over ? 'r' : 'g', n(v.hr, 0))}
          <p><b>${over ? `Customers pay for ${n(use, 0)}. The company bears the other ${n(v.hr - r.cap, 0)} Btu/kWh.` : `Customers pay for the actual ${n(use, 0)}. The unused room is not paid.`}</b></p>
          ${v.b > C.MAX_B ? '<p class="note">B was cut to the 7,304 ceiling.</p>' : ''}<p class="note">The curve is a made-up example. Replace it with the plant's filed table. For the test result, this tool multiplies by the uncertainty and by the wear allowance. The rules say only that the value is increased by them.</p>`;
      } },
    { id: 'fuel', name: 'Fuel Cost per kWh', cite: 'GAIR Sec. 18 and 23; Sec. 3', flow: 'big',
      eli: 'Turn gas prices into the pesos per kWh customers pay, with each cap applied one by one.',
      fields: [['source', 'Gas source', 'lng', { sel: [['lng', 'Imported LNG'], ['local', 'Local (indigenous) gas']] }], ['gas', 'Actual gas price (US$/MMBtu)', 12], ['gasRef', 'Reference Gas Price (US$/MMBtu)', 12.5], ['hr', 'Actual heat rate (Btu/kWh)', 7150], ['hrCap', 'Heat rate cap this month (Btu/kWh)', 7100], ['fx', 'Average exchange rate (₱ per US$)', 60],
        ['regas', 'Terminal fee charged (US$/MMBtu)', 1.2], ['regasCap', 'Terminal fee cap (1.00 until the ERC approves)', 1], ['pipe', 'Pipeline charge (US$/MMBtu)', 0.1], ['pipeOk', 'Pipeline meets the three conditions?', '1', { sel: [['1', 'Yes'], ['', 'No']] }], ['storage', 'Separate LNG storage (US$/MMBtu)', 0], ['vat', 'VAT on fuel (%), zero for local gas', 12], ['lvat', 'VAT on delivery services (%)', 12]],
      run: v => {
        const r = C.fuelCost(v), m = Math.max(r.spent, r.fc);
        return `<div class="big">₱${n(r.fc, 4)} <small>per kWh</small></div>
          <p>Gas ₱${n(r.fcc, 4)} + delivery ₱${n(r.cllc, 4)}, VAT included.</p>
          ${bar('Company spent', r.spent, m, '', '₱' + n(r.spent, 4))}${bar('Customers pay', r.fc, m, 'g', '₱' + n(r.fc, 4))}${bar('Company bears', r.borne, m, 'r', '₱' + n(r.borne, 4))}
          <table><tr><th>Item</th><th>Actual</th><th>Allowed</th></tr>
          <tr><td>Heat rate, Btu/kWh</td><td>${n(v.hr, 0)}</td><td>${n(r.hr, 0)}</td></tr><tr><td>Gas, US$</td><td>${n(v.gas)}</td><td>${n(r.gas)}</td></tr>
          ${r.add.map(x => `<tr><td>${x.k}, US$</td><td>${n(x.a)}</td><td>${n(x.ok)}</td></tr>`).join('')}</table>
          <p class="note">Sample prices, not market data. Blended gas, start-up gas and smoothing are left out. VAT rates are your input. Once the terminal fee has its own rate per kWh, set it to 0 here and add that rate.</p>`;
      } },
    { id: 'terminal', name: 'Terminal fee and true-up', cite: 'Sec. 3(h)(5) and (6)', flow: 'terminal',
      eli: 'A fixed yearly or monthly fee becomes a rate per kWh. If the plant delivers more or less than planned, the difference is settled.',
      fields: [['fixed', 'Approved fixed cost for the period (₱ million)', 400], ['ref', 'Reference energy (GWh)', 600], ['en', 'Energy actually delivered (GWh)', 540], ['paid', 'Approved fixed cost actually paid (₱ million)', 400], ['cause', 'If too little was collected, why?', 'so', { sel: [['so', 'Grid operator curtailment'], ['fm', 'Force majeure'], ['disp', 'Low dispatch, plant complied'], ['own', 'Plant fault, no fuel, or other cause']] }]],
      run: v => {
        const r = C.terminal({ fixed: v.fixed * 1e6, refEnergy: v.ref * 1e6, energy: v.en * 1e6, paid: v.paid * 1e6, cause: v.cause }), m = Math.max(r.got, v.paid * 1e6);
        const say = { even: 'Exactly right. Nothing to adjust.', over: `Over-collected ${peso(r.diff)}. The next rate goes down.`, carry: `Short by ${peso(-r.diff)}. It is added to the next rate, with no interest.`, borne: `Short by ${peso(-r.diff)}. The company bears it.` }[r.res];
        return `<div class="big">₱${n(r.rate, 4)} <small>per kWh</small></div><p>${n(v.fixed)} million pesos ÷ ${n(v.ref)} million kWh</p>
          ${bar('Collected', r.got, m, 'g', peso(r.got))}${bar('Paid to terminal', v.paid * 1e6, m, '', peso(v.paid * 1e6))}<p><b>${say}</b></p><p class="note">Sample amounts. If a shortfall has more than one cause, split it and run each part.</p>`;
      } },
    { id: 'share', name: 'Shared terminal split', cite: 'Sec. 4', flow: 'share',
      eli: 'When several users share a terminal, only the lower of two shares can be passed on.',
      fields: [['resv', 'Capacity reserved for this plant', 150], ['resvAll', 'Capacity reserved by everyone', 400], ['vol', 'Gas delivered to this plant', 3], ['volAll', 'Gas delivered to everyone', 10], ['charge', 'Total service charge (₱ million)', 100]],
      run: v => {
        const r = C.share(v);
        return `<div class="big">${n(r.use * 100)}% <small>= ₱${n(r.pay)} million</small></div>${bar('By reservation', r.a, 1, r.a <= r.b ? 'g' : '', n(r.a * 100) + '%')}${bar('By gas delivered', r.b, 1, r.b < r.a ? 'g' : '', n(r.b * 100) + '%')}<p>The green bar is the lower share. The result must still pass the cap for that cost.</p><p class="note">Use the same unit for both numbers in each pair. Sample amounts.</p>`;
      } },
    { id: 'startup', name: 'Start-up gas', cite: 'Sec. 5(d) and (e)', flow: 'startup',
      eli: 'Work out how much warm-up gas customers pay for, after removing gas for power already paid.',
      fields: [['q', 'Allowance gas for the month, Q (MMBtu)', 20000], ['used', 'Gas actually used in those starts (MMBtu)', 21000], ['e', 'Paid energy during start-up (MWh)', 1000], ['hr', 'Certified heat rate (Btu/kWh)', 7100], ['gas', 'Certified gas price (US$/MMBtu)', 12], ['addon', 'Certified add-on cost (US$/MMBtu)', 1.1], ['fx', 'Exchange rate (₱ per US$)', 60], ['vat', 'VAT on fuel (%)', 12], ['lvat', 'VAT on delivery (%)', 12], ['energy', 'Paid energy for the month (GWh)', 200]],
      run: v => {
        const r = C.startup(Object.assign({}, v, { e: v.e * 1000, energy: v.energy * 1e6 }));
        return `<div class="big">₱${n(r.perKwh, 4)} <small>added per kWh</small></div><p>Recoverable gas: ${n(r.net, 0)} MMBtu, worth ${peso(r.pesos)}.</p><p>${r.borne > 0 ? `The company bears ${n(r.borne, 0)} MMBtu above the allowance.` : 'Nothing above the allowance.'}</p><p class="note">If less gas was used than allowed, this tool counts only what was used, since only actual cost is recoverable (Sec. 1). Leave out a terminal fee already collected per kWh (Sec. 5(e)). Sample amounts.</p>`;
      } },
    { id: 'smooth', name: 'Rate-shock smoothing', cite: 'Sec. 6', flow: 'smooth',
      eli: 'See if a price jump is big enough to be spread out, and what is collected each month.',
      fields: [['f1', 'Fuel Cost 3 months ago (₱/kWh)', 5], ['g1', 'Energy that month (GWh)', 200], ['f2', 'Fuel Cost 2 months ago (₱/kWh)', 5.2], ['g2', 'Energy (GWh)', 180], ['f3', 'Fuel Cost last month (₱/kWh)', 5.1], ['g3', 'Energy (GWh)', 220], ['fc', 'Fuel Cost this month (₱/kWh)', 6.8], ['en', 'Energy this month (GWh)', 200]],
      run: v => {
        const r = C.smooth({ prior: [[v.f1, v.g1], [v.f2, v.g2], [v.f3, v.g3]], fc: v.fc, energy: v.en * 1e6 });
        if (r.first) return '<div class="big">No deferral</div><p>This is the first month, so there is no average to compare with.</p>';
        const rows = r.parts ? Array.from({ length: r.parts }, (_, i) => bar('Month ' + (i + 1) + ' after', r.each, r.pesos, '', peso(r.each))).join('') : '';
        return `<div class="big">${r.rise >= 0 ? '+' : ''}${n(r.rise * 100, 1)}% <small>vs 3-month average of ₱${n(r.avg, 4)}</small></div>
          ${r.parts ? `<p><b>Bill ₱${n(r.bill, 4)} now. Defer ₱${n(r.defer, 4)} per kWh, or ${peso(r.pesos)}, over ${r.parts} months.</b></p>${rows}` : '<p><b>Not more than 20%, so the full amount is billed now.</b></p>'}
          <p class="note">Collected sooner if fuel cost falls later. No interest is added. Enter 0 for months that do not exist yet. Exclude past deferrals from these numbers. Showing equal parts in pesos is this tool's reading of "equal parts". Sample prices.</p>`;
      } },
    { id: 'interest', name: 'Refund interest and the 5% test', cite: 'Sec. 7; GAIR Sec. 26', flow: 'refund',
      eli: 'If a cost is refused after it was paid, find the interest due and see if the award is at risk.',
      fields: [['amt', 'Disallowed amount (₱ million)', 50], ['from', 'Date paid to the company', '2027-03-25', { date: 1 }], ['to', 'Date returned', '2028-03-24', { date: 1 }], ['cert', 'Fuel Cost certified in the same 12 months (₱ million)', 2000], ['all', 'All disallowances in those 12 months (₱ million)', 90], ['cnt', 'Months with a disallowance in those 12 months', 2]],
      run: v => {
        const d = v.from && v.to ? C.between(v.from, v.to) : NaN;
        if (!(d >= 0)) return '<p>The return date must be on or after the payment date.</p>';
        const i = C.interest(v.amt * 1e6, d), pc = v.all / v.cert * 100, hit = pc > 5 || v.cnt >= 3;
        return `<div class="big">${peso(i)} <small>interest</small></div><p>${peso(v.amt * 1e6)} × 6% × ${d} ÷ 365 days. Total to return: <b>${peso(v.amt * 1e6 + i)}</b>.</p>${bar('Disallowed share', pc, 10, pc > 5 ? 'r' : 'g', n(pc) + '% (limit 5%)')}<p><b>${hit ? 'A show-cause order follows.' : 'Below both limits. No automatic show-cause order.'}</b></p><p class="note">The limits are more than 5% of certified Fuel Cost, or 3 or more months with a disallowance. The rules do not state a day count; this tool uses 365 days. True-ups bear no interest. Sample amounts.</p>`;
      } },
  ];

  const allFields = t => t.fields.concat(t.more ? t.more[1] : []);
  function values(t) {
    const v = {};
    for (const f of allFields(t)) {
      const el = document.getElementById(t.id + '-' + f[0]), o = f[3] || {};
      v[f[0]] = o.sel || o.date ? el.value : parseFloat(el.value);
    }
    return v;
  }
  function run(t) {
    const out = document.getElementById(t.id + '-out'), v = values(t);
    const miss = allFields(t).find(f => typeof f[2] === 'number' && !(v[f[0]] >= 0));
    let h = miss ? `<p>Enter a number, 0 or more, for “${esc(miss[1])}”.</p>` : t.run(v);
    if (/NaN|∞/.test(h)) h = '<p>One of the totals is zero. Check the energy, capacity or cost fields.</p>';
    out.innerHTML = h;
  }

  function calcView() {
    return `<h1>Calculators</h1><p class="lead">Change any number and the answer updates. The starting numbers are samples, not real plant data.</p>
      <div class="jump">${tools.map(t => `<a href="#calc-${t.id}">${esc(t.name)}</a>`).join('')}</div>
      ${tools.map(t => `<section class="tool" id="calc-${t.id}"><div><h2>${esc(t.name)}</h2><p>${esc(t.eli)}</p><p class="cite">${esc(t.cite)} · <a href="#${t.flow}">See the flowchart</a></p></div>
        <form>${t.fields.map(f => field(t.id, f)).join('')}${t.more ? `<details><summary>${esc(t.more[0])}</summary>${t.more[1].map(f => field(t.id, f)).join('')}</details>` : ''}<button type="button" class="btn alt" data-reset="${t.id}">Reset to samples</button></form>
        <div class="out" id="${t.id}-out" aria-live="polite"></div></section>`).join('')}`;
  }
  const D = [['eff', 'Effectivity of the Resolution', '2027-01-15', { date: 1 }], ['coa', 'Certificate of Award', '2027-01-20', { date: 1 }], ['dcd', 'Delivery Commencement Date', '2027-02-26', { date: 1 }], ['type', 'Plant', 'existing', { sel: [['existing', 'Existing CCGT'], ['new', 'New-Build']] }], ['lng', 'Uses an LNG terminal?', '1', { sel: [['1', 'Yes'], ['', 'No']] }]];
  const EVERY = [
    ['Within 10 calendar days after the billing month', 'File the Monthly Fuel Cost Report', 'GAIR Sec. 22'], ['By the 30th calendar day after the billing month', 'ERC certifies the Fuel Cost', 'GAIR Sec. 23'],
    ['Next monthly report', 'Report a major overhaul, with service records', 'Sec. 2(i)'], ['Within 60 days after a major overhaul', 'Repeat the witnessed test', 'Sec. 2(f)(6)'],
    ['Within 30 days from signing', 'File a new terminal contract while on interim recovery', 'Sec. 3(h)(2)'], ['At least 30 days before each contract year', 'File the gas price forecast and gas contracts', 'Sec. 11(c), second'],
    ['Within 60 days from the alarm', 'ERC completes a triggered review of the caps', 'Sec. 8'], ['At least 5 business days before', 'Notice of an on-site inspection, except suspected fraud or serious breach', 'Sec. 11(c), first'],
    ['At least 7 years', 'Keep all records, longer if a case is open', 'Sec. 11(a)'], ['At least 6 months before the first 5 years end', 'Lot 1 applies to the DOE for its extension', 'Resolution, p. 2 (Bid Bulletin No. 4)']];
  function datesView() {
    return `<h1>When is everything due?</h1><p class="lead">Enter your dates. The list below sorts itself.</p>
      <div class="two"><form>${D.map(f => field('dt', f)).join('')}<p class="note">These are sample dates. Effectivity is the day the full text is published, which this guide does not state. Days are calendar days (Sec. 1). Check the 2026 Rules of Practice and Procedure if a date falls on a weekend or holiday.</p></form><ol class="dl" id="dt-out" aria-live="polite"></ol></div>
      <h2 style="margin-top:44px">Deadlines that repeat</h2><ul class="dl" style="margin-top:14px">${EVERY.map(e => `<li><b>${e[0]}</b><div>${e[1]}<span>${e[2]}</span></div></li>`).join('')}</ul>`;
  }
  function runDates() {
    const v = {}; D.forEach(f => { v[f[0]] = document.getElementById('dt-' + f[0]).value; });
    document.getElementById('dt-out').innerHTML = v.eff && v.coa && v.dcd ? C.deadlines(v).map(d => `<li><b>${d.rel === 'from' ? 'From ' : ''}${day(d.date)}</b><div>${esc(d.what)}<span>${esc(d.note)}. ${esc(d.cite)}</span></div></li>`).join('') : '<li>Fill in all three dates.</li>';
  }

  document.addEventListener('input', e => {
    const id = e.target.id || '', k = id.split('-')[0], t = tools.find(x => x.id === k);
    if (!t && k !== 'dt') return;
    mem[id] = e.target.value; save();
    t ? run(t) : runDates();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-reset]'); if (!b) return;
    const t = tools.find(x => x.id === b.dataset.reset);
    allFields(t).forEach(f => { const id = t.id + '-' + f[0]; delete mem[id]; document.getElementById(id).value = f[2]; });
    save(); run(t);
  });
  document.addEventListener('submit', e => e.preventDefault());

  root.TOOLS = { list: tools, calcView, datesView, start: v => (v === 'calc' ? tools.forEach(run) : runDates()) };
})(window);
