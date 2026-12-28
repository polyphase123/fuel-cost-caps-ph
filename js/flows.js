/* Flowcharts. Every node carries a plain-language explanation, a citation and a word-for-word quote.
   N(id, type, column 0-2, row, label, eli15, cite, pdfPage, quote, options)
   types: start, step, ask, ok, no, calc, end.  opt: go = opens another chart, calc = opens a calculator, span = columns wide.
   cite starting with "GAIR" quotes ERC Resolution No. 38, s. 2026; all others quote Resolution No. 42, s. 2026 (Annex "A" unless it says Resolution).
   tests/check.js verifies every quote against the source text. */
(function (root) {
  const N = (id, t, c, r, label, eli, cite, page, q, o) => Object.assign({ id, t, c, r, label, eli, cite, page, q }, o || {});
  const E = (a, b, l) => ({ a, b, l: l || '' });
  const flows = [];
  const flow = (id, group, title, sub, eli, nodes, edges) => flows.push({ id, group, title, sub, eli, nodes, edges });

  /* ---------------------------------------------------------------- 1 */
  flow('big', 'Start here', 'One month of fuel cost, start to finish',
    'From burning gas to the peso amount customers pay',
    'Think of a school van driver. Parents pay back the fuel, but only what the driver really spent, only up to what a decent van should burn, and only with receipts. Here the van is a gas power plant, the parents are electricity customers, and the ERC checks the receipts every month.',
    [
      N('a', 'start', 1, 0, 'Plant burns gas and delivers power for one billing month', 'The clock runs per billing month, the same month the electricity spot market (WESM) uses. The company that won the auction is called the Winning Bidder.', 'Sec. 1', 7, 'A billing month is the billing period of the Wholesale Electricity Spot Market (WESM)'),
      N('b', 'step', 1, 1, 'File the Monthly Fuel Cost Report within 10 calendar days', 'The company hands in its receipts: how much gas, at what price, how efficiently it was burned, and the delivery costs.', 'GAIR Sec. 22', 0, 'within ten (10) calendar days after the close of each billing month, submit to the Commission a Monthly Fuel Cost Report', { go: 'records' }),
      N('c', 'ask', 1, 2, 'Is the cost actual, reasonable, prudent and within the caps?', 'The company has to prove it. The ERC does not have to disprove it. If a rule allows two different values for the same item, the lower one wins.', 'Sec. 1', 7, 'The Winning Bidder bears the burden of showing that each cost it recovers is actual, reasonable, prudent, and within the caps.'),
      N('x', 'no', 2, 2, 'Company pays for it, not customers', 'Anything not proven or above a cap stays with the company. It also cannot be hidden inside another charge.', 'Sec. 1', 7, 'A cost that is not recoverable under these Rules shall not be recovered by including it in the gas price, a premium, an index adder, or any other component.'),
      N('d', 'calc', 0, 3, 'Check 1: Heat rate', 'Heat rate is fuel economy in reverse: how much gas it takes to make one kilowatt-hour. Lower is better. Customers pay only up to the cap.', 'Sec. 2', 8, 'Each cap applies at a loading of sixty-eight percent (68%). It is adjusted each month under paragraph (d).', { go: 'cap' }),
      N('e', 'calc', 1, 3, 'Check 2: Add-on costs', 'Getting gas to the plant costs extra: unloading the ship, warming the liquid gas, piping it. Each of these has its own ceiling.', 'Sec. 3(a)', 12, 'Each component is certified at the lesser of its actual, reasonable, and prudent cost and its cap, component by component', { go: 'addon' }),
      N('f', 'calc', 2, 3, 'Check 3: Start-up gas', 'A plant burns gas while warming up, before it makes much power. A fixed allowance covers a normal start.', 'Sec. 5(a)', 18, 'The allowance is the natural gas consumed per start-up and shut-down cycle of a unit.', { go: 'startup' }),
      N('g', 'calc', 1, 4, 'Fuel Cost = gas cost + delivery cost, in pesos per kWh', 'Gas cost is price × heat rate × exchange rate, plus VAT. Delivery cost uses the same recipe with the add-on costs in place of the gas price.', 'GAIR Sec. 18', 0, 'shall be the sum of the Fuel Commodity Cost (FCC) and the Capped Landed Logistics Cost (CLLC)', { calc: 'fuel' }),
      N('h', 'ask', 1, 5, 'Did it jump more than 20% over the 3-month average?', 'A sudden spike is hard on households, so the part above 20% is spread over the next months.', 'Sec. 6', 19, 'an increase of twenty percent (20%) in the certified Fuel Cost per kilowatt-hour over the three (3)-month rolling average', { go: 'smooth' }),
      N('i', 'step', 2, 6, 'Defer the excess over 2, 3 or 4 months', 'Like splitting a big bill into equal instalments, with no interest added.', 'Sec. 6', 19, 'No carrying cost applies to the deferred amount.', { go: 'smooth' }),
      N('j', 'ok', 1, 7, 'ERC certifies the Fuel Cost by the 30th day', 'The certified number goes to the market operator, which uses it to settle payments. Certified does not mean final forever. It can still be audited.', 'GAIR Sec. 23', 0, 'on or before the thirtieth (30th) calendar day after the close of the applicable billing month'),
      N('k', 'ask', 1, 8, 'Does a later audit find a problem?', 'The ERC can look back at the records. Silence or delay by the ERC is not approval.', 'Sec. 11(e)', 22, 'The certification of a Fuel Cost is without prejudice to its later audit and disallowance', { go: 'records' }),
      N('l', 'no', 2, 9, 'Money goes back with 6% interest', 'If customers paid too much, the extra is returned with simple interest of 6% a year.', 'Sec. 7', 20, 'shall bear simple interest at the legal rate of six percent (6%) per annum', { go: 'refund' }),
      N('m', 'end', 1, 10, 'Month closed. Keep the records at least 7 years', 'The records must stay available for seven years, or longer if an audit or case is still running.', 'Sec. 11(a)', 21, 'The Winning Bidder shall keep, for at least seven (7) years from the date of the transaction'),
    ],
    [E('a', 'b'), E('b', 'c'), E('c', 'x', 'No'), E('c', 'e', 'Yes'), E('e', 'd'), E('e', 'f'), E('d', 'g'), E('e', 'g'), E('f', 'g'), E('g', 'h'), E('h', 'i', 'Yes'), E('h', 'j', 'No'), E('i', 'j'), E('j', 'k'), E('k', 'l', 'Yes'), E('k', 'm', 'No'), E('l', 'm')]);

  /* ---------------------------------------------------------------- 2 */
  flow('base', 'Heat rate (Section 2)', 'Which starting cap does my plant get?',
    'The four reference numbers, called B',
    'Different vehicles get different fuel limits. A motorcycle and a bus are not judged by the same number. Four plant types get four starting caps.',
    [
      N('a', 'start', 1, 0, 'What kind of plant is it?', 'All caps are in Btu per kWh: units of heat needed to make one unit of electricity. A smaller number means a more efficient plant.', 'Sec. 2', 8, 'The caps are stated in Btu/kWh.'),
      N('b', 'ask', 1, 1, 'Existing plant, or New-Build?', 'Existing CCGT means a combined-cycle plant offered under Lot 1 or Lot 2. New-Build is a new plant under the auction terms.', 'Sec. 1(b)', 7, 'Existing CCGT means a combined-cycle gas turbine facility offered under Lot 1 or Lot 2'),
      N('c', 'ok', 0, 2, 'Existing CCGT: 7,018', 'CCGT means combined-cycle gas turbine. It uses its hot exhaust to make steam and squeeze out more power, so it burns less gas per kWh.', 'Sec. 2, table', 8, 'Existing CCGT (Lots 1 and 2) 7,018'),
      N('d', 'ask', 2, 2, 'Which New-Build type?', 'New plants can be a CCGT, an open-cycle turbine, or gas engines.', 'Sec. 2', 8, 'separate caps apply to existing facilities and to New-Build facilities'),
      N('e', 'ok', 0, 4, 'New CCGT: 6,770', 'New plants are expected to be more efficient than existing ones, so their cap is tighter.', 'Sec. 2, table', 8, 'CCGT – New-Build 6,770'),
      N('f', 'ok', 1, 4, 'OCGT: 10,870', 'An open-cycle gas turbine is like a jet engine turning a generator, without the steam half. It starts fast but burns more gas.', 'Sec. 2, table', 8, 'OCGT – New-Build 10,870'),
      N('g', 'ok', 2, 4, 'Gas engine: 8,870', 'Big piston engines running on gas.', 'Sec. 2, table', 8, 'Gas-Reciprocating Engine – New- 8,870 Build'),
      N('h', 'ask', 0, 3, 'Proved a higher heat rate in a witnessed test?', 'An existing plant may ask for its own number, but never above 7,304.', 'Sec. 2(f)(8)', 10, 'the Reference Heat Rate Cap of 7,018 Btu/kWh applies unless the Commission re-establishes B for the facility', { go: 'b7304' }),
      N('i', 'end', 1, 5, 'This number is B. Now adjust it for the month', 'B is only the starting point, measured at 68% loading. Each month it moves with how hard the plant ran and how old it is.', 'Sec. 2(d)', 8, 'B is the Reference Heat Rate Cap in the table for the Facility Type', { go: 'cap' }),
    ],
    [E('a', 'b'), E('b', 'c', 'Existing'), E('b', 'd', 'New'), E('c', 'h'), E('d', 'e', 'CCGT'), E('d', 'f', 'OCGT'), E('d', 'g', 'Engine'), E('e', 'i'), E('f', 'i'), E('g', 'i'), E('h', 'i')]);

  /* ---------------------------------------------------------------- 3 */
  flow('cap', 'Heat rate (Section 2)', 'How the monthly heat rate cap is computed',
    'Cap = B × (Fm ÷ f(68%)) × (1 + 0.005 × n)',
    'A van in slow traffic burns more fuel per kilometre than on a highway. The cap allows for that, plus a little for age. It does not allow for a badly maintained engine.',
    [
      N('a', 'start', 1, 0, 'Start with B, the reference cap', 'B is the plant\'s starting number from the table, or the higher one it proved in a test.', 'Sec. 2(d)', 8, 'B is the Reference Heat Rate Cap in the table for the Facility Type', { go: 'base' }),
      N('b', 'step', 1, 1, 'Take out start-up and shut-down gas', 'Warming up is handled by a separate allowance, so it is not mixed into this test.', 'Sec. 2(g)', 11, 'The monthly Heat Rate tested against the cap excludes all gas consumed and energy delivered during start-up and shut-down.', { go: 'startup' }),
      N('c', 'calc', 1, 2, 'Work out Fm, the month\'s part-load average', 'f says how much worse fuel economy gets when the plant runs below full power. Fm is the average of f over the month. Periods with more energy count more.', 'Sec. 2(d)', 9, 'weighted by the energy delivered in each, using the metered quantities in the settlement data of the Market Operator'),
      N('d', 'calc', 1, 3, 'Divide by f at 68% loading', 'B was set at 68% loading. Dividing by f(68%) puts the month on the same scale as B.', 'Sec. 2(d)', 8, 'is the reference loading of sixty-eight percent (68%) of maximum capacity'),
      N('e', 'calc', 1, 4, 'Add 0.5% for each full year, n', 'Machines wear. The allowance starts after the first full year and is simple, not compounded: year 2 is +0.5%, year 3 is +1.0%.', 'Sec. 2(h)', 11, 'the cap shall rise by 0.5% a year, not compounded', { go: 'age' }),
      N('f', 'ask', 1, 5, 'Was B re-established by a test (up to 7,304)?', 'If the plant proved its own B, the limits based on the maker\'s guarantee no longer apply.', 'Sec. 2(j)', 11, 'the limitations under paragraph (d) based on the guaranteed Heat Rate or the submitted Net Plant Heat Rate table shall no longer apply', { go: 'b7304' }),
      N('g', 'ask', 1, 6, 'Is the company\'s own guaranteed heat rate lower?', 'If the company promised better fuel economy than the cap, it is held to its promise.', 'Sec. 2(d)', 9, 'is lower than Capm, the lower value shall be the cap for month m'),
      N('h', 'ask', 1, 7, 'Is the verified test curve lower?', 'After a witnessed test, the tested result can also pull the cap down. A small margin for measuring error is added first, at most 1.5%.', 'Sec. 2(d)', 9, 'increased by the measurement uncertainty stated in the test report, not exceeding one and one-half percent (1.5%)', { go: 'test' }),
      N('i', 'step', 2, 8, 'Use the lowest value as the cap', 'Of all the values that apply, the lowest becomes the cap for that month.', 'Sec. 1', 7, 'Where these Rules allow more than one value for the same item, the lower value applies.'),
      N('j', 'ask', 1, 9, 'Is the actual heat rate above the cap?', 'Now compare what the plant really burned with what it was allowed.', 'Sec. 2(e)(2)', 9, 'any amount paid on a Heat Rate above the lower of the verified actual Heat Rate and the cap is refunded with interest under Section 7'),
      N('k', 'ok', 0, 10, 'No: customers pay for the actual heat rate', 'An efficient plant is paid what it really used. It does not get paid up to the cap.', 'Sec. 10', 21, 'The caps are maximum values and give no right to recover up to them.'),
      N('l', 'no', 2, 10, 'Yes: customers pay only up to the cap', 'The extra gas is the company\'s problem, unless the grid operator caused it.', 'Sec. 2(e)', 9, 'The formula in paragraph (d) excludes from disallowance the heat rate variance from part- load operation.', { go: 'who' }),
      N('m', 'end', 1, 11, 'Try it with your own numbers', 'Open the calculator and change the loading, age and guarantee to see the cap move.', 'Sec. 2(d)', 8, 'The cap for month m is:', { calc: 'cap' }),
    ],
    [E('a', 'b'), E('b', 'c'), E('c', 'd'), E('d', 'e'), E('e', 'f'), E('f', 'j', 'Yes'), E('f', 'g', 'No'), E('g', 'h', 'No'), E('g', 'i', 'Yes'), E('h', 'i', 'Yes'), E('h', 'j', 'No'), E('i', 'j'), E('j', 'k', 'No'), E('j', 'l', 'Yes'), E('k', 'm'), E('l', 'm')]);

  /* ---------------------------------------------------------------- 4 */
  flow('who', 'Heat rate (Section 2)', 'Who pays when the plant burns extra gas?',
    'Part load, grid orders, or the plant\'s own fault',
    'If a traffic officer makes the van detour, the extra fuel is fair to charge. If the driver forgot to change the oil, it is not.',
    [
      N('a', 'start', 1, 0, 'Heat rate went up this month. Why?', 'The answer decides whether customers or the company pay.', 'Sec. 2(e)', 9, 'The formula in paragraph (d) excludes from disallowance the heat rate variance from part- load operation.'),
      N('b', 'ask', 1, 1, 'Did it simply run below full power?', 'Running at part load is normal for this kind of plant.', 'Sec. 2(e)(1)', 9, 'Part load is reflected only through Fm, and no allowance for capacity factor or hours of operation is added to any cap.'),
      N('c', 'ok', 2, 1, 'Already inside the cap, through Fm', 'The formula loosens the cap for part load, so nothing extra is added.', 'Sec. 2(d)', 9, 'using the metered quantities in the settlement data of the Market Operator', { go: 'cap' }),
      N('d', 'ask', 1, 2, 'Was it caused by a System Operator order?', 'The System Operator runs the grid. It can tell a plant to ramp or cycle in ways that waste gas.', 'Sec. 2(e)(3)', 9, 'variance from ramping, cycling, or operation directed by the System Operator'),
      N('e', 'ask', 1, 3, 'Did the plant\'s own outage, derating or offer cause that order?', 'If the grid had to act because the plant broke down or made a bad offer, it is still the plant\'s doing.', 'Sec. 2(e)(4)', 9, 'or by an instruction of the System Operator that results from any of these'),
      N('f', 'ask', 1, 4, 'Is it quantified, reported and verified?', 'The company must put a number on it in the monthly report, and the ERC must confirm it from dispatch records and plant data.', 'Sec. 2(e)(3)', 9, 'to the extent directly attributable to a dispatch instruction, quantified in the Monthly Fuel Cost Report, and verified by the Commission'),
      N('g', 'ok', 1, 5, 'Excluded: the plant is not penalised for it', 'This part is taken out of the comparison with the cap.', 'Sec. 2(e)(3)', 9, 'is also excluded, to the extent directly attributable to a dispatch instruction'),
      N('h', 'no', 0, 5, 'The company bears it', 'Breakdowns, weak offers, bad maintenance and unproven claims are not passed to customers.', 'Sec. 2(e)(4)', 9, 'The Winning Bidder bears any heat rate variance caused by its own outage, derating, offer, or bidding decision'),
      N('i', 'no', 2, 5, 'Wrong fuel? The company bears that too', 'Using a different fuel, or gas outside the maker\'s specification, is not a Fuel Cost unless it was allowed as Replacement Fuel.', 'Sec. 2', 11, 'is not Fuel Cost under these Rules and shall be borne by the Winning Bidder, unless allowed as Replacement Fuel'),
    ],
    [E('a', 'b'), E('b', 'c', 'Yes'), E('b', 'd', 'No'), E('d', 'e', 'Yes'), E('d', 'h', 'No'), E('e', 'f', 'No'), E('e', 'h', 'Yes'), E('f', 'g', 'Yes'), E('f', 'h', 'No')]);

  /* ---------------------------------------------------------------- 5 */
  flow('age', 'Heat rate (Section 2)', 'How plant age (n) is counted',
    'When the wear counter runs and when it resets',
    'Shoes wear out a bit each year, so you get a small allowance. When you buy new soles, the counter starts again.',
    [
      N('a', 'start', 1, 0, 'Count from the Delivery Commencement Date', 'n is the number of full years since the plant began delivering under its award. In the first year, n is 0.', 'Sec. 2(h)(3)', 11, 'is the number of full years of operation from the Delivery Commencement Date'),
      N('b', 'ask', 1, 1, 'Was there a major overhaul?', 'A major overhaul is a big inspection that restores performance, like a full engine rebuild.', 'Sec. 2(h)(4)', 11, 'A major overhaul is a major inspection or hot-gas-path inspection that restores performance.'),
      N('c', 'ask', 0, 2, 'Reported in the next Monthly Fuel Cost Report?', 'The service records must go in with the very next report.', 'Sec. 2(i)', 11, 'The Winning Bidder shall report each major overhaul, with the service-agreement records, in its next Monthly Fuel Cost Report.'),
      N('d', 'no', 0, 4, 'Not reported: n = 0 until the test is done', 'Hiding an overhaul costs the plant its age allowance.', 'Sec. 2(i)', 11, 'n is taken as zero from that date until the test is completed'),
      N('e', 'ask', 1, 3, 'Retested within 60 days?', 'After an overhaul the plant must prove its new fuel economy in a test the ERC watches.', 'Sec. 2(f)(6)', 10, 'within sixty (60) days after each major overhaul', { go: 'test' }),
      N('f', 'no', 1, 4, 'Late: n = 0 after day 60 until tested', 'The allowance drops to zero until the plant is tested.', 'Sec. 2(f)(6)', 10, 'n is taken as zero from the end of that period until the test is completed'),
      N('g', 'ok', 2, 4, 'New curve applies the month after the test', 'For the value based on the new curve, age is counted from the date of that test.', 'Sec. 2(h)(3)', 11, 'n is counted from the date of the test that verified it'),
      N('h', 'ask', 2, 2, 'Lot 1 upgrade, or B re-established?', 'Two other events also restart the count.', 'Sec. 2(h)(3)', 11, 'Paragraphs (f)(4), (f)(6), (f)(8), and (i) state when n is counted differently.'),
      N('i', 'end', 1, 5, 'Allowance = 0.5% × n, or less if the test shows less wear', 'If the test shows the plant aged less than the allowance, it only gets what really happened.', 'Sec. 2(h)(1)', 11, 'the allowance is reduced to that shown from the month after the test', { calc: 'cap' }),
      N('j', 'step', 2, 3, 'Restart n from the upgrade or test', 'For an upgrade, count from its completion. For a re-established B, count from the test date.', 'Sec. 2(f)(4)', 10, 'n is counted from the completion of the retrofitting or upgrading'),
    ],
    [E('a', 'b'), E('b', 'c', 'Yes'), E('b', 'h', 'No'), E('c', 'd', 'No'), E('c', 'e', 'Yes'), E('e', 'f', 'No'), E('e', 'g', 'Yes'), E('h', 'j', 'Yes'), E('h', 'i', 'No'), E('j', 'i'), E('d', 'i'), E('f', 'i'), E('g', 'i')]);

  /* ---------------------------------------------------------------- 6 */
  flow('test', 'Heat rate (Section 2)', 'Filing the curve and passing the test',
    'What to file, when to test, when to retest',
    'Before the van can claim part-load fuel, someone from the school rides along with a measuring cup. The ERC does the same with the power plant.',
    [
      N('a', 'start', 1, 0, 'File the part-load table within 30 days', 'The table shows fuel use at every 1% step of output. The 30 days run from the later of the Certificate of Award and the effectivity of the Resolution.', 'Sec. 2(d)', 8, 'The table is filed within thirty (30) days from the later of the issuance of the Certificate of Award and the effectivity of the Fuel Cost Caps Resolution.', { page2: 'dates' }),
      N('b', 'ask', 1, 1, 'Filed on time?', 'Once filed, the table binds the company and changes only after a test.', 'Sec. 2(d)', 9, 'The filed table is binding and changes only after a test under paragraph (f).'),
      N('c', 'no', 2, 1, 'No: table cap, or a lower one from ERC data', 'Without a curve there is no part-load allowance. The ERC may even use a lower cap from the best data it has.', 'Sec. 2(f)(3)', 10, 'the cap for each month shall be the cap in the table, or, where lower, the cap computed under paragraph (d) from the best data available to the Commission'),
      N('d', 'ask', 1, 2, 'New-Build or Existing?', 'The deadline for the witnessed test depends on this.', 'Sec. 2(f)', 10, 'A New-Build facility shall complete its performance test and start-up test, witnessed by the Commission'),
      N('e', 'step', 0, 3, 'New-Build: test before deliveries start', 'It is done together with the Certificate of Compliance process.', 'Sec. 2(f)', 10, 'before its Delivery Commencement Date'),
      N('f', 'step', 2, 3, 'Existing: test before, or within 60 days after', 'The 60 days run from the later of its delivery start and the effectivity of the Resolution. Old test curves apply in the meantime, with a true-up later.', 'Sec. 2(f)(1)', 10, 'within sixty (60) days after, the later of its Delivery Commencement Date and the effectivity of the Fuel Cost Caps Resolution'),
      N('g', 'step', 1, 4, 'Test at 4 or more loading points, ERC watching', 'The method is ASME PTC 46 or an approved equal. One point must be between 40% and 60% load, and one at 68%.', 'Sec. 2(f)(5)', 10, 'at not fewer than four (4) loading points from minimum stable load to full load'),
      N('h', 'ok', 1, 5, 'Verified curve is now the plant\'s yardstick', 'The curve cannot be worse than the maker\'s guarantee for a new plant, or the guaranteed table in the approved supply agreement for an existing one.', 'Sec. 2(d)', 9, 'It is verified in a performance test witnessed by the Commission.'),
      N('i', 'ask', 1, 6, 'Does something trigger a retest?', 'Three triggers: a major overhaul, an ERC order, or a drift of more than 3% from the curve for three months in a row.', 'Sec. 2(f)(6)', 10, 'where the monthly Heat Rate differs from that given by the verified curves by more than three percent (3%) for three (3) consecutive months'),
      N('j', 'step', 2, 6, 'Test again', 'A Lot 1 plant that upgrades for its extension must also repeat both tests.', 'Sec. 2(f)(6)', 10, 'The test shall be repeated, witnessed by the Commission'),
      N('k', 'end', 1, 7, 'New curves apply from the month after the test', 'No back-dating. The next month uses the new curve.', 'Sec. 2(f)(7)', 10, 'The curves verified in a repeated test apply from the month after the test.'),
    ],
    [E('a', 'b'), E('b', 'c', 'No'), E('b', 'd', 'Yes'), E('d', 'e', 'New'), E('d', 'f', 'Existing'), E('e', 'g'), E('f', 'g'), E('g', 'h'), E('h', 'i'), E('i', 'j', 'Yes'), E('j', 'k'), E('i', 'k', 'No')]);

  /* ---------------------------------------------------------------- 7 */
  flow('b7304', 'Heat rate (Section 2)', 'Can an existing plant get more than 7,018?',
    'The route up to 7,304 Btu/kWh',
    'An older van may truly need a bit more fuel. It can ask for a higher limit, but only after a watched test and a year of honest logbooks, and there is still a hard ceiling.',
    [
      N('a', 'ask', 1, 0, 'Is it an Existing CCGT?', 'This route is only for existing combined-cycle plants under Lots 1 and 2.', 'Sec. 2(f)(8)', 10, 'For an Existing CCGT, the Reference Heat Rate Cap of 7,018 Btu/kWh applies unless the Commission re-establishes B for the facility.'),
      N('b', 'ask', 1, 1, 'Did a witnessed test show more than 7,018?', 'The test must be at 68% loading and at the standard weather: 28°C, 82% humidity, 1.010 bar.', 'Sec. 2(f)(8)', 10, 'shows a net plant heat rate higher than B at the reference loading and the reference ambient site conditions', { go: 'test' }),
      N('c', 'step', 1, 2, 'File a verified application', 'The ERC may grant it. It is not automatic.', 'Sec. 2(f)(8)', 10, 'The Commission may do so, upon verified application of the Winning Bidder'),
      N('d', 'ask', 1, 3, 'Do 12 months of meter data agree?', 'At least the last 12 months of gas and energy readings, without start-ups, must match the test.', 'Sec. 2(f)(8)(ii)', 10, 'from the metered gas and energy of the facility for at least the preceding twelve (12) months, excluding start-up and shut- down'),
      N('e', 'ask', 1, 4, 'Is it due to skipped maintenance or bad gas?', 'Customers should not pay more because the plant was neglected or used off-spec gas.', 'Sec. 2(f)(8)(ii)', 10, 'not caused by deferred maintenance or by gas outside the fuel specification'),
      N('f', 'no', 0, 5, 'Stay at 7,018', 'If any condition fails, the table value remains.', 'Sec. 2, table', 8, 'Existing CCGT (Lots 1 and 2) 7,018'),
      N('g', 'ok', 1, 5, 'New B = tested value, never above 7,304', 'If the test shows 7,200, B is 7,200. If it shows 7,400, B is 7,304.', 'Sec. 2(f)(8)(i)', 10, 'which shall not exceed 7,304 Btu/kWh'),
      N('h', 'step', 1, 6, 'Applies from the month after the test; age restarts', 'The limits from the maker\'s guarantee stop applying, and n is counted again from the test date.', 'Sec. 2(f)(8)(iii)', 10, 'The number of years, n, is counted anew from the date of the test.'),
      N('i', 'end', 1, 7, 'Monthly cap still uses the same formula', 'Customers still pay only the lower of the monthly cap and the actual heat rate.', 'Sec. 2(j)', 11, 'the applicable Heat Rate shall be the lower of the monthly Heat Rate Cap so determined and the verified actual monthly Heat Rate', { go: 'cap' }),
    ],
    [E('a', 'b', 'Yes'), E('a', 'f', 'No'), E('b', 'c', 'Yes'), E('b', 'f', 'No'), E('c', 'd'), E('d', 'e', 'Yes'), E('d', 'f', 'No'), E('e', 'g', 'No'), E('e', 'f', 'Yes'), E('g', 'h'), E('h', 'i')]);

  /* ---------------------------------------------------------------- 8 */
  flow('addon', 'Add-on costs (Sections 3 and 4)', 'Can this add-on cost be charged?',
    'The sorting chart for every delivery cost',
    'Ordering food online: the food has a price, then come delivery, packaging and service fees. This chart says which fees are allowed and how much.',
    [
      N('a', 'start', 1, 0, 'A cost of bringing gas to the plant', 'Together, these capped costs are called the Capped Landed Logistics Cost.', 'Sec. 3', 12, 'Together they make up the cap on the Capped Landed Logistics Cost.'),
      N('b', 'ask', 1, 1, 'Already in the Price Offer or paid elsewhere?', 'No double charging. If the bid price already covers it, it cannot come back as fuel cost.', 'Sec. 1', 7, 'No cost shall be recovered as Fuel Cost to the extent that it is recovered or recoverable through the GAP, the Price Offer, or Additional Compensation under the WESM Rules.'),
      N('c', 'ask', 1, 2, 'Is it a penalty or unused-capacity charge?', 'Examples: take-or-pay, ship-or-pay, demurrage, cancellation. These are costs of poor planning or of gas never used.', 'Sec. 3(c)(2)', 13, 'any charge for unused capacity or for gas not delivered or not lifted, are neither Allowable Add-On Costs nor Fuel Commodity Cost'),
      N('x', 'no', 2, 2, 'Company pays', 'It stays with the company. A narrow exception exists if a System Operator order alone caused it and the ERC approves.', 'Sec. 3(b)', 13, 'Costs above a cap, including any cost of a component whose cap is zero, shall be borne by the Winning Bidder unless approved under paragraph (g).', { go: 'above' }),
      N('d', 'ask', 1, 3, 'Which type of cost is it?', 'Each type has its own ceiling, in US dollars per MMBtu, a unit of heat in the gas.', 'Sec. 3(a)', 12, 'component by component, under Section 23 of the Rules'),
      N('e', 'calc', 0, 4, 'Terminal fee: as approved; US$1.00 for now', 'For imported LNG only. Until the ERC approves a final amount, the limit is the lower of the actual charge and US$1.00.', 'Sec. 3(h)(2)', 15, 'that component is certified at the lesser of the actual charge and US$1.00/MMBtu, subject to true-up, without interest, against the approved cap', { go: 'terminal' }),
      N('f', 'calc', 1, 4, 'Pipeline: up to US$0.25', 'Allowed only if three conditions are met.', 'Sec. 3(f)(1)', 14, 'A Pipeline Transportation charge is an Allowable Add-On Cost only where:', { go: 'pipe' }),
      N('g', 'calc', 2, 4, 'Separate LNG storage: up to US$0.30', 'Only for imported LNG, under a contract separate from the terminal service, and not with the terminal operator or its affiliate.', 'Sec. 3(l)(3)', 17, 'the storage is provided under an agreement separate from the operation and maintenance contract and is priced separately from it, and the contractor is not an affiliate', { go: 'owner' }),
      N('h', 'no', 0, 5, 'Trucking, processing, testing: US$0.00', 'Marine and trucking, gas processing, and separate metering charges are zero in the first Auction Round. Small-scale LNG users may apply for trucking or shipping.', 'Sec. 3(i)', 16, 'A Winning Bidder supplied by small-scale LNG may apply under paragraph (g) for the Marine / Trucking Transportation component.', { go: 'above' }),
      N('i', 'ask', 1, 5, 'Is the gas facility shared with others?', 'If others use the same terminal or pipe, only the plant\'s fair share counts.', 'Sec. 4', 18, 'only part of its service charges is recoverable as Allowable Add-On Costs', { go: 'share' }),
      N('j', 'step', 2, 6, 'Take only the plant\'s share', 'Like splitting a taxi fare by who actually rode in it.', 'Sec. 4', 18, 'That part is the lesser of:', { go: 'share' }),
      N('k', 'ok', 1, 7, 'Certify the lower of actual cost and cap', 'A lower cost disclosed in the bid documents also binds the company.', 'Sec. 3(a)(2)', 13, 'the cap is the lower of the cap in the table and the value so disclosed'),
      N('l', 'end', 1, 8, 'Subtract every rebate, discount or refund', 'Money the company or its affiliate gets back is credited to customers in full.', 'Sec. 3(k)', 16, 'shall be credited in full against the Fuel Cost of the billing month in which it is received or becomes receivable, whichever is earlier'),
    ],
    [E('a', 'b'), E('b', 'x', 'Yes'), E('b', 'c', 'No'), E('c', 'x', 'Yes'), E('c', 'd', 'No'), E('d', 'e'), E('d', 'f'), E('d', 'g'), E('d', 'h'), E('e', 'i'), E('f', 'i'), E('g', 'i'), E('i', 'j', 'Yes'), E('i', 'k', 'No'), E('j', 'k'), E('k', 'l')]);

  /* ---------------------------------------------------------------- 9 */
  flow('terminal', 'Add-on costs (Sections 3 and 4)', 'How the LNG terminal fee is recovered',
    'From a US$1.00 interim limit to an approved rate per kWh',
    'The terminal is like a gym membership: the monthly fee is the same whether you go once or ten times. The rules allow that fixed fee, but customers pay it only through power that is actually delivered.',
    [
      N('a', 'start', 1, 0, 'Plant uses imported LNG and pays a terminal', 'Ships bring gas as a very cold liquid. A terminal stores it and warms it back into gas.', 'Sec. 3', 12, 'include receiving, berthing and jetty, marine support (e.g., tug-boat hire), in-terminal storage, regasification, send-out, port, and custody-transfer services'),
      N('b', 'ask', 1, 1, 'Does the bidder own or operate the terminal itself?', 'If its cost is part of the plant project, it belongs in the Price Offer.', 'Sec. 3(e)', 13, 'shall be recovered within its Price Offer and is not an Allowable Add-On Cost', { go: 'owner' }),
      N('c', 'no', 2, 1, 'Not an add-on. See the ownership chart', 'There is a special rule for existing plants with terminals that were already running before the Auction.', 'Sec. 3(e)(4)', 13, 'where it is owned or operated by the Winning Bidder', { go: 'owner' }),
      N('d', 'step', 1, 2, 'Apply for approval of the terminal fee', 'Deadline: before deliveries start, or within 30 days from effectivity, whichever is later.', 'Sec. 3(h)(2)', 15, 'shall be filed before the Delivery Commencement Date, or within thirty (30) days from the effectivity of the Fuel Cost Caps Resolution, whichever is later'),
      N('e', 'calc', 1, 3, 'While waiting: lower of actual and US$1.00 per MMBtu', 'If no contract is signed yet, invoices with proof of payment are enough for now. It is trued up later with no interest.', 'Sec. 3(h)(2)', 15, 'are sufficient supporting documents for this interim recovery'),
      N('f', 'ok', 1, 4, 'ERC fixes the amount: actual fee, no mark-up', 'The company may pass on what the terminal charged. It may not add a profit of its own.', 'Sec. 3(h)(3)', 15, 'with no additional mark-up, margin, management fee, or other charge of the Winning Bidder'),
      N('g', 'calc', 1, 5, 'Turn it into a rate per kWh', 'Approved fixed cost divided by the reference energy, set in advance. No delivery, no payment.', 'Sec. 3(h)(5)', 16, 'The fixed cost so determined shall be recovered only through a rate per kilowatt- hour of Energy Delivered', { calc: 'terminal' }),
      N('h', 'step', 1, 6, 'True-up every Settlement Period, no interest', 'Compare what was collected with the approved cost really paid.', 'Sec. 3(h)(6)', 16, 'true up the amount recovered under subparagraph (5) against the approved fixed cost actually paid, without interest or carrying cost'),
      N('i', 'ask', 1, 7, 'Collected too much or too little?', 'Too much means more energy than expected. Too little means less.', 'Sec. 3(h)(6)', 16, 'For every Settlement Period, the Commission shall true up the amount recovered'),
      N('j', 'ok', 0, 8, 'Too much: next rate goes down', 'Whatever is left at the end of the contract is refunded.', 'Sec. 3(h)(6)(i)', 16, 'An over-recovery reduces the rate for the next period, and any over-recovery remaining at the end of the Supply Delivery Period is refunded'),
      N('k', 'ask', 2, 8, 'Too little: whose fault?', 'The reason decides who carries the shortfall.', 'Sec. 3(h)(6)(ii)', 16, 'An under-recovery is added to the rate for the next period, and is likewise recovered only per kilowatt-hour of Energy Delivered'),
      N('l', 'ok', 1, 9, 'Grid order, force majeure, or low dispatch despite compliance: add to next rate', 'If the plant did everything right but was not called, the shortfall carries over.', 'Sec. 3(h)(6)(ii)', 16, 'a dispatch below the reference energy despite the compliance of the Winning Bidder with its offer, availability, and delivery obligations'),
      N('m', 'no', 2, 9, 'Plant\'s own fault or other cause: company bears it', 'Breakdowns, deratings, no fuel, or any cause not listed stay with the company.', 'Sec. 3(h)(6)(iii)', 16, 'An under-recovery is borne by the Winning Bidder where it results from an outage, derating, equipment failure, fuel supply limitation'),
    ],
    [E('a', 'b'), E('b', 'c', 'Yes'), E('b', 'd', 'No'), E('d', 'e'), E('e', 'f'), E('f', 'g'), E('g', 'h'), E('h', 'i'), E('i', 'j', 'Too much'), E('i', 'k', 'Too little'), E('k', 'l', 'Listed'), E('k', 'm', 'Not listed')]);

  /* ---------------------------------------------------------------- 10 */
  flow('owner', 'Add-on costs (Sections 3 and 4)', 'Who owns the terminal, and does it matter?',
    'Own terminal, affiliate, or true third party',
    'If your cousin owns the parking lot, you can still get your parking paid. But it has to be what the lot really charges, once, with the contracts shown.',
    [
      N('a', 'start', 1, 0, 'Who provides the terminal?', 'The terminal operator is the one that owns, leases or charters the terminal and gives the service. A hired maintenance crew does not count.', 'Sec. 3(l)', 17, 'the terminal operator is the person that owns, or holds under lease or charter, the regasification terminal and provides the terminal service'),
      N('b', 'ask', 1, 1, 'Is it directly capitalized by the bidder?', 'Yes, if its cost is in the Price Offer, or the bidder owns or operates it, or leases it on terms where the bidder runs it, such as a bareboat charter.', 'Sec. 3(e)(4)', 13, 'including under a bareboat charter or a finance lease'),
      N('c', 'ask', 2, 2, 'Existing CCGT, and terminal running before the Auction?', 'This is the one exception to the Price Offer rule.', 'Sec. 3(e)(2)', 13, 'For an Existing CCGT served by such infrastructure in commercial operation before the Auction'),
      N('d', 'no', 2, 3, 'No: only through the Price Offer', 'The fee for running and maintaining your own terminal is not allowed either.', 'Sec. 3(l)(4)', 17, 'The fee for operating and maintaining a terminal owned or capitalized by the Winning Bidder is not an Allowable Add-On Cost.'),
      N('e', 'ok', 1, 3, 'Yes: lower of actual charge and cap', 'The company must certify that none of the terminal\'s cost is in its Price Offer. The shared-use split also applies.', 'Sec. 3(e)(2)', 13, 'upon certification by the Winning Bidder that no part of the cost of that infrastructure is included in its Price Offer'),
      N('f', 'ask', 0, 2, 'Is an affiliate in the chain?', 'An affiliate is a company under common control. If part of a payment ends up with an affiliate, that part is treated as paid to an affiliate.', 'Sec. 3(e)(3)', 13, 'A charge paid to any person is treated as paid to an affiliate to the extent that any part of it passes, directly or indirectly, to an affiliate.'),
      N('g', 'step', 0, 4, 'Yes: still allowed, within limits', 'Affiliation alone does not block recovery. The terminal fee cannot exceed what the real operator charges for the same capacity.', 'Sec. 3(m)(5)', 17, 'the terminal fee recoverable shall not exceed the amount that the terminal operator charges for the same capacity'),
      N('h', 'step', 0, 5, 'Only one administrative fee, shown separately', 'It is paid at the invoiced amount, inside the terminal cap, and cannot include the terminal\'s capital cost or profit on it.', 'Sec. 3(m)(5)', 17, 'Only one administrative fee is recoverable for the access, whatever the number of agreements'),
      N('i', 'ok', 1, 4, 'No: genuine service agreement, within the cap', 'Someone else owns or charters, runs and is responsible for the terminal, and charges a fee.', 'Sec. 3(e)(5)', 14, 'applies only to services procured under a genuine service agreement'),
      N('j', 'end', 1, 6, 'File every agreement with the ERC', 'File it with the first monthly report that claims the fee. During the interim period, file within 30 days from signing.', 'Sec. 3(e)(9)', 14, 'with its first Monthly Fuel Cost Report in which the fee is claimed', { go: 'terminal' }),
    ],
    [E('a', 'b'), E('b', 'c', 'Yes'), E('b', 'f', 'No'), E('c', 'd', 'No'), E('c', 'e', 'Yes'), E('f', 'g', 'Yes'), E('f', 'i', 'No'), E('g', 'h'), E('h', 'j'), E('i', 'j')]);

  /* ---------------------------------------------------------------- 11 */
  flow('pipe', 'Add-on costs (Sections 3 and 4)', 'Can a pipeline charge be recovered?',
    'Three conditions, all required',
    'If the shop says "price includes delivery", you do not pay for delivery again.',
    [
      N('a', 'start', 1, 0, 'A pipeline charge is claimed', 'The starting assumption is that the gas price already covers delivery to the plant gate.', 'Sec. 3(f)', 14, 'natural gas is taken as priced delivered at the inlet of the facility’s gas receiving facility'),
      N('b', 'ask', 1, 1, 'Does the plant own the gas before it reaches the inlet?', 'Title means legal ownership. If the seller owns the gas until the plant gate, the seller carries the pipeline cost.', 'Sec. 3(f)(1)(i)', 14, 'Title transfers before that inlet'),
      N('c', 'ask', 1, 2, 'Is the pipe open to third parties or a public utility?', 'The pipeline must be one others can also use under the natural gas law rules, or be run as a public utility.', 'Sec. 3(f)(1)(ii)', 14, 'by a pipeline offered for third- party access under Sections 42 to 46 of DOE Department Circular No. DC2025- 04-0005'),
      N('d', 'ask', 1, 3, 'Is it invoiced separately?', 'It must be its own line, not mixed with the gas price or terminal fee.', 'Sec. 3(f)(1)(iii)', 14, 'The charge is invoiced separately from the gas price and from any terminal or regasification fee.'),
      N('e', 'ask', 1, 4, 'Is the pipe owned by the bidder or its affiliate?', 'If so, the ownership rules decide.', 'Sec. 3(f)(3)', 14, 'A pipeline owned by the Winning Bidder or its affiliate is dealt with under paragraph (e).'),
      N('f', 'step', 2, 4, 'Use the ownership chart', 'The same tests that apply to terminals apply here.', 'Sec. 3(e)', 13, 'The cost of an LNG terminal, storage facility, pipeline, or other gas supply infrastructure directly capitalized by a Winning Bidder', { go: 'owner' }),
      N('g', 'no', 0, 5, 'Not recoverable', 'A pipeline cost already inside another price is not paid twice.', 'Sec. 3(f)(2)', 14, 'A pipeline cost included in the gas price or in a terminal or regasification fee is not recovered again under this component.'),
      N('h', 'ok', 1, 5, 'Recover the actual charge, up to US$0.25/MMBtu', 'This is also the whole add-on cap for local (indigenous) gas.', 'Sec. 3, table', 12, 'Pipeline Transportation 0.25'),
    ],
    [E('a', 'b'), E('b', 'c', 'Yes'), E('b', 'g', 'No'), E('c', 'd', 'Yes'), E('c', 'g', 'No'), E('d', 'e', 'Yes'), E('d', 'g', 'No'), E('e', 'f', 'Yes'), E('e', 'h', 'No')]);

  /* ---------------------------------------------------------------- 12 */
  flow('above', 'Add-on costs (Sections 3 and 4)', 'Asking for more than a cap',
    'The verified application under Section 3(g)',
    'You can ask your parents for more than your allowance, but bring price quotes, explain why, and expect the cheapest option.',
    [
      N('a', 'start', 1, 0, 'Cost is above a cap, or not in the table', 'This is one of the few doors for an add-on cost beyond the table.', 'Sec. 3(g)', 14, 'A request to recover an add-on cost above its cap, or a cost not listed in the table'),
      N('b', 'step', 1, 1, 'Make a complete pre-filing request', 'Approval reaches back only to the date of this request, so filing late costs money.', 'Sec. 3(h)', 15, 'covers costs incurred from the date of a pre-filing request'),
      N('c', 'ask', 1, 2, 'Submitted within 30 days from effectivity?', 'Early filers get full coverage.', 'Sec. 3(h)(1)', 15, 'For a pre-filing request submitted within thirty (30) days from the effectivity of the Fuel Cost Caps Resolution'),
      N('d', 'ok', 0, 3, 'Yes: covers from the first billing month', 'The approval applies from the very start of the supply period.', 'Sec. 3(h)(1)', 15, 'the approval applies from the first billing month of the Supply Delivery Period'),
      N('e', 'step', 2, 3, 'No: covers only from the request date', 'Earlier costs stay with the company.', 'Sec. 3(h)', 15, 'covers costs incurred from the date of a pre-filing request'),
      N('f', 'step', 1, 4, 'File the verified application', 'Attach third-party quotations, a technical reason, the contracts, and a comparison with the cap and with international tariffs.', 'Sec. 3(g)(2)', 15, 'Documented third-party quotations'),
      N('g', 'ask', 1, 5, 'Prudent, reasonable and unavoidable?', 'All three must be shown. The ERC also uses a least-cost test, while keeping the power supply reliable.', 'Sec. 3(g)(1)', 14, 'The Winning Bidder shall show that the cost is prudent, reasonable, and unavoidable.'),
      N('h', 'no', 0, 6, 'No: company bears the excess', 'The cap stays.', 'Sec. 3(b)', 13, 'shall be borne by the Winning Bidder unless approved under paragraph (g)'),
      N('i', 'ok', 1, 6, 'Yes: approved, up to the lowest qualified quote', 'No interest is paid for the waiting time.', 'Sec. 3(g)(3)', 15, 'The amount approved shall not exceed the lowest qualified quotation or comparable tariff.'),
      N('j', 'end', 1, 7, 'One application may cover the whole contract', 'The amount then applies every month, still subject to caps, audit and review.', 'Sec. 3(g)(5)', 15, 'One application may cover the whole Supply Delivery Period'),
      N('k', 'step', 2, 6, 'New-Build bidders may apply before the auction', 'They may use draft agreements. It takes effect only if they win and file the signed ones. It does not delay the auction.', 'Sec. 3(g)(6)', 15, 'A Qualified Bidder for a New-Build facility may file the application before the Auction Proper, on the basis of its draft agreements'),
    ],
    [E('a', 'b'), E('b', 'c'), E('c', 'd', 'Yes'), E('c', 'e', 'No'), E('d', 'f'), E('e', 'f'), E('f', 'g'), E('g', 'h', 'No'), E('g', 'i', 'Yes'), E('i', 'j')]);

  /* ---------------------------------------------------------------- 13 */
  flow('share', 'Add-on costs (Sections 3 and 4)', 'Splitting a shared terminal or pipeline',
    'The lower of two shares',
    'Two families rent one van. You pay by seats you booked or by trips you took, whichever is less.',
    [
      N('a', 'ask', 1, 0, 'Does anyone else use it?', 'Another plant, a factory, or any other buyer counts.', 'Sec. 4', 18, 'serves the Winning Bidder’s facility together with any other facility or off-taker'),
      N('b', 'ok', 2, 0, 'No: no split needed', 'The full charge goes to the usual cap test.', 'Sec. 3(a)', 12, 'Each component is certified at the lesser of its actual, reasonable, and prudent cost and its cap', { go: 'addon' }),
      N('c', 'calc', 0, 1, 'Share A: reserved capacity', 'The capacity booked for this plant, divided by everything booked.', 'Sec. 4(a)', 18, 'the share of the contracted send-out or throughput capacity reserved for the Awarded Gas Capacity'),
      N('d', 'calc', 2, 1, 'Share B: gas actually delivered', 'The gas this plant took, divided by the gas everyone took, read at the outlet meter.', 'Sec. 4(b)', 18, 'the share of the actual volumes delivered to the facility in the Settlement Period'),
      N('e', 'ok', 1, 2, 'Use the lower share', 'Once the terminal fee is a rate per kWh, both shares are computed over the whole period of that rate, not month by month.', 'Sec. 4', 18, 'That part is the lesser of:', { calc: 'share' }),
      N('f', 'step', 1, 3, 'Disclose all users and show the math', 'This goes in every Monthly Fuel Cost Report.', 'Sec. 4', 18, 'shall disclose all users of the infrastructure, the arrangement, and the computation in its Monthly Fuel Cost Report'),
      N('g', 'ask', 1, 4, 'Will a change raise the plant\'s share?', 'For example, another user leaves and the plant would carry more.', 'Sec. 4', 18, 'No change in the users, the arrangement, or the reserved capacity made by the Winning Bidder or its affiliate shall increase the share allocated to the facility'),
      N('h', 'no', 2, 4, 'Yes: needs prior ERC approval', 'The company or its affiliate cannot quietly shift costs to customers.', 'Sec. 4', 18, 'without the prior approval of the Commission'),
      N('i', 'end', 1, 5, 'Apply the share, then the cap', 'Capital and development costs are not recoverable on their own, only as part of an allowed service charge.', 'Sec. 4', 18, 'No capital or development cost of the infrastructure is recoverable as an Allowable Add- On Cost, except as embedded in a service charge'),
    ],
    [E('a', 'b', 'No'), E('a', 'c', 'Yes'), E('a', 'd', 'Yes'), E('c', 'e'), E('d', 'e'), E('e', 'f'), E('f', 'g'), E('g', 'h', 'Yes'), E('g', 'i', 'No')]);

  /* ---------------------------------------------------------------- 14 */
  flow('startup', 'Monthly adjustments (Sections 5 to 7)', 'Start-up and shut-down gas',
    'What a warm-up may cost customers',
    'A cold oven uses gas before it bakes anything. Customers pay for one normal preheat a day, not for turning it on and off by mistake.',
    [
      N('a', 'start', 1, 0, 'A unit starts up or shuts down', 'Start-up runs from ignition to the lowest stable output. Shut-down runs from below that level to flame-out.', 'Sec. 5(a)(1)', 18, 'A start-up runs from ignition to minimum stable load.'),
      N('b', 'ask', 1, 1, 'First cycle of the day for the mid-merit hours?', 'One cycle per unit per day is covered. The mid-merit hours are the 14 hours from 3 PM to 5 AM.', 'Sec. 5(c)', 19, 'The allowance covers not more than one (1) cycle per unit per day to synchronize for, or within, the Mid-Merit Operating Period.'),
      N('c', 'ask', 2, 2, 'Ordered by the System Operator?', 'An extra cycle is covered if the grid operator ordered it outside the market schedule and it was recorded, and the plant did not cause it.', 'Sec. 5(c)', 19, 'It also covers any further cycle required by an instruction of the System Operator outside the market dispatch schedule and recorded as such'),
      N('d', 'no', 2, 3, 'Company bears that gas', 'Extra cycles and gas above the allowance are not passed on.', 'Sec. 5(f)', 19, 'Gas consumed in any other cycle, or in excess of the allowance, shall be borne by the Winning Bidder.'),
      N('e', 'ask', 1, 3, 'Verified in a start-up test?', 'Amounts are set per type of start: hot, warm or cold. A cold engine needs more gas.', 'Sec. 5(b)', 18, 'The quantity, by type of start (hot, warm, or cold), is that stated in the original equipment manufacturer’s specifications for the unit and verified in its start-up test.', { go: 'test' }),
      N('f', 'calc', 0, 4, 'Not yet: lower of maker\'s figure and 12-month average', 'A temporary value, corrected later.', 'Sec. 5(b)(1)', 18, 'the quantity is the lower of the manufacturer’s figure and, where available, the average actual quantity for the same type of start in the preceding twelve (12) months'),
      N('g', 'calc', 1, 5, 'Allowance gas Q', 'It covers warm-up only. Gas burned at or above the lowest stable output is ordinary running.', 'Sec. 5(b)(2)', 18, 'The allowance shall not be used to recover gas consumed at or above minimum stable load.'),
      N('h', 'calc', 1, 6, 'Subtract gas for power already paid', 'If power sold during warm-up is already paid at the Fuel Cost, that gas is removed so it is not paid twice.', 'Sec. 5(d)', 19, 'The recoverable gas is the allowance gas (Q, in MMBtu) less the gas for the energy delivered during start-up and shut-down for which the Fuel Cost is paid.'),
      N('i', 'end', 1, 7, 'Spread the cost over the month\'s paid kWh', 'It is priced at the month\'s certified gas and delivery costs, plus VAT, then divided by the paid energy.', 'Sec. 5(e)', 19, 'It is included in the certified Fuel Cost per kilowatt-hour by dividing it by the energy for the month for which the Fuel Cost is paid.', { calc: 'startup' }),
    ],
    [E('a', 'b'), E('b', 'e', 'Yes'), E('b', 'c', 'No'), E('c', 'd', 'No'), E('c', 'e', 'Yes'), E('e', 'f', 'No'), E('e', 'g', 'Yes'), E('f', 'g'), E('g', 'h'), E('h', 'i')]);

  /* ---------------------------------------------------------------- 15 */
  flow('smooth', 'Monthly adjustments (Sections 5 to 7)', 'Rate-shock smoothing',
    'Spreading a price spike over 2, 3 or 4 months',
    'If your electric bill suddenly jumped, you would rather pay the extra bit by bit. The total stays the same and no interest is added.',
    [
      N('a', 'start', 1, 0, 'Take this month\'s Fuel Cost per kWh', 'Amounts deferred or collected from past deferrals are left out of the comparison.', 'Sec. 6', 19, 'Both are measured excluding amounts deferred or recovered under this Section.'),
      N('b', 'ask', 1, 1, 'Is this the first Settlement Period?', 'There is nothing to compare with yet.', 'Sec. 6', 19, 'No deferral applies in the first Settlement Period.'),
      N('c', 'calc', 1, 2, 'Average the last 3 months, weighted by energy', 'Months with more energy count more. If fewer than three have passed, use those.', 'Sec. 6', 19, 'weighted by energy, of the three (3) preceding Settlement Periods with certified Fuel Cost, or of fewer where fewer have passed'),
      N('d', 'ask', 1, 3, 'Is the increase more than 20%?', 'Exactly 20% is not more than 20%, so nothing is deferred.', 'Sec. 6', 19, 'Only the amount above one hundred twenty percent (120%) of that rolling average is deferred.'),
      N('e', 'ok', 2, 2, 'No deferral. Certify in full', 'The month is billed as it is.', 'Sec. 6', 19, 'No deferral applies in the first Settlement Period.'),
      N('f', 'step', 1, 4, 'Defer the part above 120%. How big was the jump?', 'The bigger the jump, the longer the spread.', 'Sec. 6', 19, 'according to the increase in the Settlement Period in which it arose'),
      N('g', 'calc', 0, 5, 'Over 20% to 30%: 2 months', 'Two equal parts.', 'Sec. 6(a)', 19, 'where the increase is more than twenty percent (20%) but not more than thirty percent (30%), over two (2) Settlement Periods'),
      N('h', 'calc', 1, 5, 'Over 30% to 40%: 3 months', 'Three equal parts.', 'Sec. 6(b)', 19, 'where it is more than thirty percent (30%) but not more than forty percent (40%), over three (3) Settlement Periods'),
      N('i', 'calc', 2, 5, 'Over 40%: 4 months', 'Four equal parts.', 'Sec. 6(c)', 19, 'where it is more than forty percent (40%), over four (4) Settlement Periods'),
      N('j', 'step', 1, 6, 'Collect each deferral on its own schedule', 'Oldest first. No interest is added.', 'Sec. 6', 19, 'Each deferral is recovered on its own schedule, first in, first out, regardless of the threshold'),
      N('k', 'ask', 1, 7, 'Did fuel cost fall in a later month?', 'A cheap month leaves room to finish the instalments sooner.', 'Sec. 6', 19, 'the deferred balance is certified in that period up to the threshold, so that it is recovered sooner'),
      N('l', 'ok', 2, 7, 'Yes: collect more of the balance early', 'But only up to the 20% line.', 'Sec. 6', 19, 'the deferred balance is certified in that period up to the threshold'),
      N('m', 'end', 1, 8, 'Try the smoothing calculator', 'Any balance left in the last month of the contract is certified then. Deferring is not approving: the amount can still be audited.', 'Sec. 6', 19, 'A deferral does not approve the amount deferred, which remains subject to audit and disallowance.', { calc: 'smooth' }),
    ],
    [E('a', 'b'), E('b', 'e', 'Yes'), E('b', 'c', 'No'), E('c', 'd'), E('d', 'e', 'No'), E('d', 'f', 'Yes'), E('f', 'g'), E('f', 'h'), E('f', 'i'), E('g', 'j'), E('h', 'j'), E('i', 'j'), E('j', 'k'), E('k', 'l', 'Yes'), E('k', 'm', 'No'), E('l', 'm')]);

  /* ---------------------------------------------------------------- 16 */
  flow('refund', 'Monthly adjustments (Sections 5 to 7)', 'Disallowed costs, refunds and interest',
    'When money goes back, and when interest is due',
    'If a shop overcharged you on purpose or by mistake, it returns the money plus a little extra. If it only gave an estimate and later fixed it, it just returns the difference.',
    [
      N('a', 'start', 1, 0, 'An amount already paid turns out to be too high', 'This can come from an audit or from replacing an estimate with a final number.', 'GAIR Sec. 26', 0, 'Issue a Notice of Disallowance specifying the disallowed amount and the basis therefor'),
      N('b', 'ask', 1, 1, 'Is it only a true-up or reconciliation?', 'Provisional curves, the interim terminal fee, unverified start-up amounts and pre-effectivity payments are expected to be corrected.', 'Sec. 7', 20, 'is not a disallowance and bears no interest, except as provided in Section 9(a)(2)'),
      N('c', 'ok', 2, 1, 'Adjust it, no interest', 'One exception: a pre-effectivity overpayment not returned within 60 days starts to earn interest.', 'Sec. 9(a)(2)', 21, 'Any over-recovery not offset within sixty (60) days from that effectivity bears interest under Section 7 from the end of that period.', { go: 'when' }),
      N('d', 'ask', 1, 2, 'Is the disallowance final?', 'If the company contests on time, collection waits until the challenge is resolved.', 'Sec. 7', 20, 'any amount disallowed, with finality, and recovered from a Winning Bidder'),
      N('e', 'step', 2, 2, 'Not yet: offset is suspended', 'The undisputed part of the payment continues as usual.', 'GAIR Sec. 26(b)', 0, 'such offset or recovery shall be suspended upon the Winning Bidder’s timely filing of a challenge to the Notice of Disallowance'),
      N('f', 'calc', 1, 3, 'Return it with 6% simple interest a year', 'Interest runs from the day the company was paid until the day it is returned.', 'Sec. 7', 20, 'Interest runs from the date the amount was paid or credited to the Winning Bidder', { calc: 'interest' }),
      N('g', 'ask', 1, 4, 'Over 5% in 12 months, or 3 or more months hit?', 'The 5% test compares all disallowances with the Fuel Cost certified in any rolling 12 months. The other test counts Settlement Periods with a disallowance.', 'Sec. 7', 20, 'they exceed five percent (5%) of the Fuel Cost certified for the Winning Bidder in that period'),
      N('h', 'no', 2, 5, 'Yes: show-cause order', 'The company must explain why the ERC should not ask the DOE to cancel or change its award.', 'GAIR Sec. 26', 0, 'requiring the Winning Bidder to explain why its Certificate of Award should not be recommended to the DOE for revocation or modification'),
      N('i', 'end', 1, 5, 'No: case closed, and reported to the DOE', 'Smaller or one-time disallowances can still count against the company.', 'GAIR Sec. 26(c)', 0, 'Report the disallowance to the DOE for appropriate action under the terms of the Certificate of Award'),
    ],
    [E('a', 'b'), E('b', 'c', 'Yes'), E('b', 'd', 'No'), E('d', 'e', 'No'), E('d', 'f', 'Yes'), E('f', 'g'), E('g', 'h', 'Yes'), E('g', 'i', 'No')]);

  /* ---------------------------------------------------------------- 17 */
  flow('review', 'Reviews, timing and audit (Sections 8 to 16)', 'When the caps themselves are reviewed',
    'Yearly, or sooner if the market moves',
    'A rent limit set years ago stops making sense if prices move a lot. The ERC rechecks every year, and faster when one of these alarms rings.',
    [
      N('a', 'start', 1, 0, 'Is it time to review the caps?', 'The first yearly review is counted from the effectivity of the Resolution.', 'Sec. 10', 21, 'The first annual review under Section 20 of the Rules is counted from the effectivity of the Fuel Cost Caps Resolution.'),
      N('b', 'ask', 1, 1, 'LNG price or freight moved over 20%, for 30 straight days?', 'JKM is the main Asian price for shipped gas. The test uses its 30-day average, up or down.', 'Sec. 8(a)', 20, 'is more than twenty percent (20%) above or below its value at the last review on each day of a period of thirty (30) consecutive days'),
      N('c', 'ask', 1, 2, 'An add-on charge moved over 20%, for 30 straight days?', 'This looks at the invoiced charge for a component with a cap above zero, up or down.', 'Sec. 8(b)', 20, 'moves more than twenty percent (20%) above or below its level at the last review'),
      N('d', 'ask', 1, 3, 'Costs far below the cap for 6 straight months?', 'If all plants of one type stay more than 20% under an add-on cap, or more than 5% under the heat rate cap, the cap may be too loose.', 'Sec. 8(c)', 20, 'for six (6) consecutive billing months'),
      N('e', 'ask', 1, 4, 'Mid-merit hours changed, or first OCGT or engine tests done?', 'These two events also call for a review.', 'Sec. 10', 21, 'when the DOE adjusts the Mid-Merit Operating Period under Section 1.f of the TOR'),
      N('f', 'step', 2, 4, 'Review the caps, with public comments', 'For the Section 8 triggers, the ERC must finish within 60 days of the alarm.', 'Sec. 8', 20, 'complete its review of the affected part of the Gas Price Benchmark within sixty (60) days'),
      N('g', 'ok', 2, 5, 'New value applies from the next billing month', 'It does not reach back to past months.', 'Sec. 10', 21, 'A value revised after a review under this Section or Section 8 applies from the billing month after the decision.'),
      N('h', 'end', 1, 5, 'Caps stay until the yearly review', 'These values are for the first Auction Round. Later rounds may have different ones.', 'Sec. 10', 21, 'The values in these Rules apply to the first Auction Round and may be revised for succeeding Auction Rounds.'),
    ],
    [E('a', 'b'), E('b', 'c', 'No'), E('b', 'f', 'Yes'), E('c', 'd', 'No'), E('c', 'f', 'Yes'), E('d', 'e', 'No'), E('d', 'f', 'Yes'), E('e', 'f', 'Yes'), E('e', 'h', 'No'), E('f', 'g')]);

  /* ---------------------------------------------------------------- 18 */
  flow('when', 'Reviews, timing and audit (Sections 8 to 16)', 'From when do the rules apply?',
    'Effectivity, old payments and the switch-over',
    'New house rules start when they are posted on the fridge. Allowance already settled is not reopened, but advances given while waiting are squared up.',
    [
      N('a', 'start', 1, 0, 'Resolution is completely published', 'It must appear in full in the Official Gazette or a newspaper of general circulation. It takes effect immediately after that.', 'Sec. 19', 24, 'These Rules shall take effect immediately following their complete publication in the Official Gazette or in a newspaper of general circulation in the Philippines.'),
      N('b', 'ask', 1, 1, 'Which sections are we asking about?', 'Two groups of sections start at different points.', 'Sec. 9', 20, 'Sections 1 to 5 and 7 apply to the Fuel Cost not yet certified by the Commission'),
      N('c', 'step', 0, 2, 'Sections 1 to 5 and 7: from the first billing month', 'Heat rate caps, add-on caps, sharing, start-up gas and interest cover every month not yet certified, back to the plant\'s first one.', 'Sec. 9(a)', 20, 'from the first billing month of each Winning Bidder’s Supply Delivery Period'),
      N('d', 'step', 2, 2, 'Sections 6, 8 and 10 to 19: from effectivity', 'Smoothing, reviews, records and the final provisions look forward only.', 'Sec. 9(b)', 21, 'Sections 6, 8, and 10 to 19 apply from the effectivity of the Fuel Cost Caps Resolution.'),
      N('e', 'ask', 0, 3, 'Was that month already certified?', 'A certified month is settled.', 'Sec. 9(a)(3)', 21, 'A Fuel Cost certified by the Commission before that effectivity is not reopened under this paragraph'),
      N('f', 'ok', 1, 4, 'Yes: not reopened, but can be audited', 'The normal audit power remains.', 'Sec. 9(a)(3)', 21, 'without prejudice to an audit under Section 25 of the Rules'),
      N('g', 'step', 0, 4, 'No: reconcile interim payments', 'Payments made on estimates are compared with the certified cost. The difference is returned or added.', 'Sec. 9(a)(1)', 20, 'shall be reconciled against the Fuel Cost certified under Rule 4 of the Rules'),
      N('h', 'ask', 0, 5, 'Overpayment returned within 60 days?', 'There is a 60-day grace period from effectivity.', 'Sec. 9(a)(2)', 21, 'Any over-recovery not offset within sixty (60) days from that effectivity'),
      N('i', 'ok', 0, 6, 'Yes: no interest', 'No interest for the time before effectivity.', 'Sec. 9(a)(1)', 21, 'without interest for the period before that effectivity'),
      N('j', 'no', 1, 6, 'No: 6% interest from day 61', 'Interest starts at the end of the 60 days.', 'Sec. 9(a)(2)', 21, 'bears interest under Section 7 from the end of that period', { calc: 'interest' }),
    ],
    [E('a', 'b'), E('b', 'c', '1-5, 7'), E('b', 'd', '6, 8, 10-19'), E('c', 'e'), E('e', 'f', 'Yes'), E('e', 'g', 'No'), E('g', 'h'), E('h', 'i', 'Yes'), E('h', 'j', 'No')]);

  /* ---------------------------------------------------------------- 19 */
  flow('records', 'Reviews, timing and audit (Sections 8 to 16)', 'Buying gas, keeping records, being audited',
    'Forecasts, three suppliers, and the 10% question',
    'Before a big purchase, get three quotes, write down your budget, and keep the receipts. If you overspend by more than 10%, explain it.',
    [
      N('a', 'start', 1, 0, 'File a gas price forecast and gas contracts', 'First filing: within 30 days from the later of the award and effectivity. Then at least 30 days before each contract year.', 'Sec. 11(c), second', 22, 'its forecast of its delivered gas price, in US$/MMBtu, for each month of the coming contract year, with its basis'),
      N('b', 'step', 1, 1, 'Buying a spot cargo? Invite at least 3 suppliers', 'Every spot or short-term LNG cargo needs a competitive process, written down.', 'Sec. 11(c), second', 22, 'not fewer than three (3) suppliers are invited to offer'),
      N('c', 'step', 1, 2, 'Measure the gas with a calibrated meter', 'An independent surveyor watches each calibration, and an independent party certifies the heating value of each cargo.', 'Sec. 11(b)', 21, 'shall be measured by the revenue-grade custody- transfer meter at the inlet of its gas receiving facility'),
      N('d', 'ask', 1, 3, 'Is the meter outside its tolerance?', 'If a meter was wrong, the quantities are corrected back to the last good calibration, or half that period if the time of the error is unknown.', 'Sec. 11(b)(2)', 21, 'Where a meter is found inaccurate beyond its tolerance'),
      N('e', 'no', 2, 3, 'Correct it and offset with interest', 'Any excess paid goes back with 6% interest.', 'Sec. 11(b)(2)', 21, 'any excess paid shall be offset with interest under Section 7', { go: 'refund' }),
      N('f', 'ask', 1, 4, 'Is the gas price over 10% above the benchmark?', 'The benchmark is the lower of the company\'s own forecast and its forward or term contract price.', 'Sec. 11(d)', 22, 'exceeds by more than ten percent (10%) the lower of the forecast'),
      N('g', 'step', 2, 4, 'Explain it. ERC reviews the purchase', 'The ERC may disallow what was not reasonable and prudent.', 'Sec. 11(d)', 22, 'the Winning Bidder shall explain the difference in its Monthly Fuel Cost Report'),
      N('h', 'ask', 1, 5, 'Does the ERC ask for an audit or a record?', 'On-site inspections come with at least 5 business days of notice, except for suspected fraud or serious non-compliance.', 'Sec. 11(c)', 21, 'shall not be less than five (5) business days except in cases of suspected fraud or material non-compliance'),
      N('i', 'ask', 2, 6, 'Did the company allow it?', 'Refusing has an immediate price.', 'Sec. 11(c)', 22, 'Refusal or failure to allow an audit or to produce a record'),
      N('j', 'no', 2, 7, 'No: certification may be withheld', 'No certification means the claim waits until the audit is done. Late or false filings can also be fined.', 'Sec. 11(c)', 22, 'shall be a ground to withhold certification of the Fuel Cost concerned until the audit is completed', { go: 'final' }),
      N('k', 'end', 1, 7, 'Keep all records at least 7 years', 'Longer if an audit, review or case is still open.', 'Sec. 11(a)', 21, 'or until any audit, review, or case concerning it is finally resolved, whichever is later'),
    ],
    [E('a', 'b'), E('b', 'c'), E('c', 'd'), E('d', 'e', 'Yes'), E('d', 'f', 'No'), E('f', 'g', 'Yes'), E('f', 'h', 'No'), E('h', 'i', 'Yes'), E('h', 'k', 'No'), E('i', 'j', 'No'), E('i', 'k', 'Yes')]);

  /* ---------------------------------------------------------------- 20 */
  flow('final', 'Reviews, timing and audit (Sections 8 to 16)', 'Exceptions, secrecy and penalties',
    'What can be waived, hidden, or fined',
    'You can ask for a special exception, or ask to keep trade secrets private. But the numbers people pay for stay public, and not filing has a cost.',
    [
      N('a', 'ask', 1, 0, 'What does the company want?', 'When a rule is unclear, it is read in favour of protecting end-users.', 'Sec. 12(b)', 22, 'In case of doubt, these Rules shall be construed in favor of the protection of end-users'),
      N('b', 'ask', 0, 1, 'An exception. From Section 2 or 3?', 'Section 2 is heat rate. Section 3 is add-on costs.', 'Sec. 13', 23, 'No exception from Sections 2 and 3 shall be granted, except through'),
      N('c', 'step', 0, 2, 'Yes: only the built-in doors', 'Those are the grid-order exclusion, the 7,304 route, an application under 3(g) or 3(h), or a cap review.', 'Sec. 13', 23, 'the exclusion under Section 2(e)(3), an application under Section 2(f)(8), 3(g), or 3(h), or a review under Section 8 or 10', { go: 'above' }),
      N('d', 'step', 0, 3, 'No: show good cause', 'It must be in the public interest and must not raise the Fuel Cost customers pay.', 'Sec. 13', 23, 'grant an exception that is in the public interest and does not increase the Fuel Cost passed through to end-users'),
      N('e', 'ask', 2, 1, 'Secrecy. Is it a number customers pay for?', 'Gas quantity and price, each add-on cost, the Heat Rate, the monthly cap and the Fuel Cost stay public.', 'Sec. 15', 23, 'Confidential treatment shall not extend to the quantities and the price per MMBtu of the gas, the amount of each add-on cost, the Heat Rate'),
      N('f', 'no', 1, 2, 'Yes: it stays public', 'Consumers pay these costs in full, so they get to see them.', 'Sec. 15', 23, 'which consumers pay in full'),
      N('g', 'step', 2, 2, 'No: file a motion with a public copy', 'Mark only the secret parts and explain the harm. Filing the motion does not stop any deadline.', 'Sec. 15', 23, 'A motion does not suspend any period for filing under these Rules.'),
      N('h', 'ask', 1, 4, 'Was any report late, missing or false?', 'This applies to every filing under these rules.', 'Sec. 14', 23, 'The failure to file a report, record, or submission required under these Rules within the time prescribed, or the filing of one that is false or misleading'),
      N('i', 'no', 2, 5, 'Yes: fines, disallowance, and no certification', 'Fines come from Section 46 of the EPIRA. The related Fuel Cost can also be disallowed or held.', 'Sec. 14', 23, 'shall be subject to the fines and penalties under Section 46 of Republic Act No. 9136'),
      N('j', 'end', 1, 5, 'No: continue as usual', 'Force majeure, a new law or a gas supply problem does not by itself lift a cap. The terminal fee true-up is the exception.', 'Sec. 13', 23, 'force majeure, a change in law, or a disruption of gas supply does not by itself lift a cap'),
    ],
    [E('a', 'b', 'Exception'), E('a', 'e', 'Secrecy'), E('b', 'c', 'Yes'), E('b', 'd', 'No'), E('e', 'f', 'Yes'), E('e', 'g', 'No'), E('c', 'h'), E('d', 'h'), E('f', 'h'), E('g', 'h'), E('h', 'i', 'Yes'), E('h', 'j', 'No')]);

  root.FLOWS = flows;
})(typeof window !== 'undefined' ? window : globalThis);
