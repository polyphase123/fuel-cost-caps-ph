/* The arithmetic of the Fuel Cost Caps Rules, kept apart from the screens so it can be tested (tests/check.js). */
(function (root) {
  const CAPS = { existing: 7018, ccgt: 6770, ocgt: 10870, engine: 8870 };
  const MAX_B = 7304, DEGR = 0.005, MAX_UNC = 1.5, REGAS_INTERIM = 1.0, PIPE = 0.25, STORAGE = 0.30, INTEREST = 0.06;

  /* linear interpolation on a curve [[loading %, factor], ...], held flat outside its ends (Sec. 2(d)) */
  function interp(curve, x) {
    const c = curve.slice().sort((a, b) => a[0] - b[0]);
    if (x <= c[0][0]) return c[0][1];
    for (let i = 1; i < c.length; i++) if (x <= c[i][0]) {
      const [x0, y0] = c[i - 1], [x1, y1] = c[i];
      return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
    return c[c.length - 1][1];
  }

  /* Sec. 2(d). hours = [[loading %, energy], ...]; Fm is weighted by energy. */
  function monthlyCap(o) {
    const tot = o.hours.reduce((s, h) => s + h[1], 0);
    const Fm = o.hours.reduce((s, h) => s + interp(o.curve, h[0]) * h[1], 0) / tot;
    const fR = interp(o.curve, 68);
    const proven = o.type === 'existing' && o.provenB > CAPS.existing;
    const B = proven ? Math.min(o.provenB, MAX_B) : CAPS[o.type];
    const formula = B * Fm / fR * (1 + DEGR * o.n);
    const list = [{ k: 'Formula', v: formula }];
    if (!proven && o.guarantee > 0) list.push({ k: 'Guaranteed heat rate', v: o.guarantee });
    if (!proven && o.verified > 0) list.push({ k: 'Verified test curve', v: o.verified * (1 + Math.min(o.unc || 0, MAX_UNC) / 100) * (1 + DEGR * (o.nTest || 0)) });
    const low = list.reduce((a, b) => (b.v < a.v ? b : a));
    return { Fm, fR, B, proven, formula, list, cap: low.v, by: low.k };
  }

  /* GAIR Sec. 18 and 23 with the caps of Sec. 3. Prices in US$/MMBtu, heat rate in Btu/kWh. */
  function fuelCost(o) {
    const lng = o.source === 'lng';
    const hr = Math.min(o.hr, o.hrCap), gas = Math.min(o.gas, o.gasRef);
    const add = [
      { k: 'Terminal fee', a: lng ? o.regas : 0, cap: lng ? o.regasCap : 0 },
      { k: 'Pipeline', a: o.pipe, cap: o.pipeOk ? PIPE : 0 },
      { k: 'Separate LNG storage', a: lng ? o.storage : 0, cap: lng ? STORAGE : 0 },
    ].map(x => Object.assign(x, { ok: Math.min(x.a, x.cap) }));
    const aoc = add.reduce((s, x) => s + x.ok, 0), aocActual = add.reduce((s, x) => s + x.a, 0);
    const k = h => h / 1e6 * o.fx, vat = 1 + (lng ? o.vat : 0) / 100, lvat = 1 + o.lvat / 100;
    const fcc = gas * k(hr) * vat, cllc = aoc * k(hr) * lvat;
    const spent = o.gas * k(o.hr) * vat + aocActual * k(o.hr) * lvat;
    return { hr, gas, add, aoc, fcc, cllc, fc: fcc + cllc, spent, borne: spent - fcc - cllc };
  }

  /* Sec. 3(h)(5) and (6) */
  function terminal(o) {
    const rate = o.fixed / o.refEnergy, got = rate * o.energy, diff = got - o.paid;
    const res = Math.abs(diff) < 0.005 ? 'even' : diff > 0 ? 'over' : o.cause === 'own' ? 'borne' : 'carry';
    return { rate, got, diff, res };
  }

  /* Sec. 4 */
  const share = o => {
    const a = o.resv / o.resvAll, b = o.vol / o.volAll;
    return { a, b, use: Math.min(a, b), pay: Math.min(a, b) * o.charge };
  };

  /* Sec. 5(d) and (e). q in MMBtu, e in kWh. */
  function startup(o) {
    const net = Math.max(0, Math.min(o.used, o.q) - o.e * o.hr / 1e6);
    const pesos = net * o.fx * (o.gas * (1 + o.vat / 100) + o.addon * (1 + o.lvat / 100));
    return { net, pesos, perKwh: pesos / o.energy, borne: Math.max(0, o.used - o.q) };
  }

  /* Sec. 6. prior = [[Fuel Cost, energy], ...] for up to three preceding months. */
  function smooth(o) {
    const p = o.prior.filter(x => x[0] > 0 && x[1] > 0).slice(-3);
    if (!p.length) return { first: true, bill: o.fc, defer: 0, parts: 0 };
    const avg = p.reduce((s, x) => s + x[0] * x[1], 0) / p.reduce((s, x) => s + x[1], 0);
    const rise = o.fc / avg - 1, line = 1.2 * avg, eps = 1e-9;
    if (rise <= 0.2 + eps) return { avg, rise, line, bill: o.fc, defer: 0, parts: 0 };
    const parts = rise <= 0.3 + eps ? 2 : rise <= 0.4 + eps ? 3 : 4, defer = o.fc - line;
    return { avg, rise, line, bill: line, defer, parts, pesos: defer * o.energy, each: defer * o.energy / parts };
  }

  /* Sec. 7 */
  const interest = (amount, days) => amount * INTEREST * days / 365;

  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const iso = d => d.toISOString().slice(0, 10);
  const addDays = (s, n) => { const d = parse(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const addMonths = (s, n) => {
    const d = parse(s), day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n);
    d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return iso(d);
  };
  const later = (a, b) => (a > b ? a : b);
  const between = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

  /* eff = effectivity, coa = Certificate of Award, dcd = Delivery Commencement Date, all YYYY-MM-DD */
  function deadlines(o) {
    const L = [];
    const add = (date, what, cite, note, rel) => L.push({ date, what, cite, note, rel: rel || 'by' });
    add(addDays(later(o.coa, o.eff), 30), 'File the part-load table', 'Sec. 2(d)', '30 days from the later of the award and effectivity');
    add(addDays(later(o.coa, o.eff), 30), 'File the first gas price forecast and gas contracts', 'Sec. 11(c), second', '30 days from the later of the award and effectivity');
    add(addDays(o.eff, 30), 'Make the pre-filing request for an above-cap cost, to be covered from the first billing month', 'Sec. 3(h)(1)', '30 days from effectivity');
    if (o.lng) {
      const d30 = addDays(o.eff, 30), before = addDays(o.dcd, -1), l = later(d30, before);
      add(l, 'File the terminal fee application', 'Sec. 3(h)(2)', 'Before deliveries start, or 30 days from effectivity, whichever is later');
    }
    if (o.type === 'existing') add(addDays(later(o.dcd, o.eff), 60), 'Finish the witnessed performance and start-up tests', 'Sec. 2(f)(1)', '60 days from the later of delivery start and effectivity');
    else add(addDays(o.dcd, -1), 'Finish the witnessed performance and start-up tests', 'Sec. 2(f)', 'Before the Delivery Commencement Date');
    add(addDays(o.eff, 60), 'Return any overpayment from interim arrangements, or interest starts', 'Sec. 9(a)(2)', '60 days from effectivity');
    add(addMonths(o.eff, 12), 'First annual review of the caps', 'Sec. 10; GAIR Sec. 20', 'At least once a year, counted from effectivity');
    const y2 = addMonths(o.dcd, 12);
    add(addDays(y2, -30), 'File the forecast and contracts for contract year 2', 'Sec. 11(c), second', 'At least 30 days before each contract year');
    add(y2, 'Wear allowance begins: +0.5%', 'Sec. 2(h)', 'After the first full year of operation', 'from');
    return L.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }

  root.CALC = { CAPS, MAX_B, interp, monthlyCap, fuelCost, terminal, share, startup, smooth, interest, addDays, addMonths, between, deadlines };
})(typeof window !== 'undefined' ? window : globalThis);
