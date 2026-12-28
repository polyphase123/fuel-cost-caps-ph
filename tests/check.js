/* node tests/check.js : quotes match the rules, charts are sound, arithmetic is right. */
const path = require('path'), root = path.join(__dirname, '..', 'js');
for (const f of ['text', 'flows', 'content', 'calc']) require(path.join(root, f + '.js'));
let fail = 0, count = 0;
const ok = (c, m) => { count++; if (!c) { fail++; console.log('FAIL', m); } };
const near = (a, b, m, e = 1e-6) => ok(Math.abs(a - b) <= e, `${m}: got ${a}, want ${b}`);
const norm = s => s.replace(/’/g, "'").replace(/- /g, '-').replace(/\s+/g, ' ');

/* quotes: same words, right section, right page */
const TABLE = [/^Existing CCGT \(Lots/, /^CCGT – New/, /^OCGT – New/, /^Gas-Recip/, /^Pipeline Transportation 0/, /^include receiving/];
for (const f of FLOWS) {
  const ids = new Set(f.nodes.map(n => n.id)), cells = new Set();
  const from = new Set(f.edges.map(e => e.a)), into = new Set(f.edges.map(e => e.b));
  for (const e of f.edges) ok(ids.has(e.a) && ids.has(e.b), `${f.id} edge ${e.a}>${e.b}`);
  for (const n of f.nodes) {
    const w = `${f.id}/${n.id} ${n.cite}`;
    ok(!cells.has(n.c + ',' + n.r), w + ' shares a cell'); cells.add(n.c + ',' + n.r);
    ok(!n.go || FLOWS.some(x => x.id === n.go), w + ' opens a missing chart');
    ok(from.has(n.id) || into.has(n.id) || n.alone || (f.id === 'above' && n.id === 'k') || (f.id === 'who' && n.id === 'i'), w + ' is not connected');
    if (n.t === 'ask') ok(f.edges.filter(e => e.a === n.id).length > 1 || (f.id === 'base' && n.id === 'h'), w + ' question with one way out');
    const m = /^Sec\. (\d+)/.exec(n.cite); if (!m || TABLE.some(t => t.test(n.q))) continue;
    const s = ANNEX.find(x => x.n === +m[1]), all = norm(s.p.map(p => p[2]).join(' '));
    ok(all.includes(norm(n.q)), w + ' quote not in the section: ' + n.q.slice(0, 60));
    const p = s.p.findIndex((x, i) => norm(x[2] + ' ' + (s.p[i + 1] || ['', 0, ''])[2]).includes(norm(n.q)));
    ok(p < 0 || n.page === s.p[p][3] || n.page === s.p[p][3] + 1, w + ` page ${n.page}, text starts on ${p >= 0 && s.p[p][3]}`);
  }
}
ok(ANNEX.length === 19 && ANNEX.every((s, i) => s.n === i + 1 && SECTION_NOTES[s.n]), '19 sections with notes');

/* arithmetic, worked by hand */
const curve = [[50, 1.1], [68, 1.04], [100, 1]];
near(CALC.interp(curve, 59), 1.07, 'interpolation');
const base = { type: 'existing', n: 0, hours: [[68, 1]], curve };
near(CALC.monthlyCap(base).cap, 7018, 'cap at 68% in year 1');
near(CALC.monthlyCap({ ...base, n: 2 }).cap, 7088.18, 'cap in year 3 is +1.0%');
near(CALC.monthlyCap({ ...base, hours: [[50, 1], [100, 1]] }).cap, 7018 * 1.05 / 1.04, 'Fm by energy');
near(CALC.monthlyCap({ ...base, guarantee: 6950 }).cap, 6950, 'lower guarantee wins');
near(CALC.monthlyCap({ ...base, verified: 6800, unc: 3 }).cap, 6902, 'uncertainty is limited to 1.5%');
near(CALC.monthlyCap({ ...base, provenB: 7400, guarantee: 6950 }).cap, 7304, 'proven B stops at 7,304 and drops the guarantee limit');
near(CALC.monthlyCap({ ...base, type: 'ccgt', provenB: 7400 }).cap, 6770, 'the 7,304 route is for existing plants only');
const fc = CALC.fuelCost({ source: 'lng', gas: 10, gasRef: 12, hr: 7000, hrCap: 7018, fx: 60, regas: 1.5, regasCap: 1, pipe: 0.5, pipeOk: '', storage: 0.5, vat: 12, lvat: 12 });
near(fc.fcc, 4.704, 'gas cost'); near(fc.aoc, 1.3, 'add-ons capped one by one'); near(fc.cllc, 0.61152, 'delivery cost');
const loc = CALC.fuelCost({ source: 'local', gas: 10, gasRef: 9, hr: 7100, hrCap: 7000, fx: 60, regas: 1, regasCap: 1, pipe: 0.5, pipeOk: '1', storage: 1, vat: 12, lvat: 0 });
near(loc.fcc, 3.78, 'local gas has no VAT and no LNG costs'); near(loc.aoc, 0.25, 'pipeline cap');
const S = x => CALC.smooth({ prior: [[5, 1], [5, 1], [5, 1]], fc: x, energy: 100 });
ok(S(6).parts === 0 && S(6.01).parts === 2 && S(6.5).parts === 2 && S(6.51).parts === 3 && S(7).parts === 3 && S(7.01).parts === 4, 'smoothing steps at 20, 30 and 40%');
near(S(7).defer, 1, 'only the part above 120% is deferred'); near(S(7).each * 3, 100, 'equal parts');
near(CALC.smooth({ prior: [[4, 300], [8, 100]], fc: 5, energy: 1 }).avg, 5, 'average weighted by energy');
ok(CALC.smooth({ prior: [], fc: 9, energy: 1 }).first, 'no deferral in the first period');
near(CALC.share({ resv: 1, resvAll: 2, vol: 1, volAll: 4, charge: 100 }).pay, 25, 'lower share');
near(CALC.startup({ q: 1000, used: 1200, e: 50000, hr: 7000, gas: 10, addon: 0, vat: 0, lvat: 0, fx: 60, energy: 1e6 }).perKwh, 0.39, 'start-up gas');
ok(CALC.terminal({ fixed: 100, refEnergy: 100, energy: 90, paid: 100, cause: 'own' }).res === 'borne' && CALC.terminal({ fixed: 100, refEnergy: 100, energy: 90, paid: 100, cause: 'so' }).res === 'carry' && CALC.terminal({ fixed: 100, refEnergy: 100, energy: 110, paid: 100 }).res === 'over', 'terminal true-up');
near(CALC.interest(1e6, 365), 60000, 'one year of interest');
const d = CALC.deadlines({ eff: '2027-01-15', coa: '2027-01-20', dcd: '2027-02-26', type: 'existing', lng: '1' }), get = w => d.find(x => x.what.includes(w)).date;
ok(get('part-load') === '2027-02-19' && get('witnessed') === '2027-04-27' && get('terminal') === '2027-02-25' && get('overpayment') === '2027-03-16' && get('year 2') === '2028-01-27', 'deadlines ' + JSON.stringify(d.map(x => x.date)));
console.log(`${count - fail} of ${count} checks passed, ${FLOWS.length} charts, ${FLOWS.reduce((s, f) => s + f.nodes.length, 0)} boxes`);
process.exit(fail ? 1 : 0);
