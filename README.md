# Fuel Cost Caps, step by step

An interactive guide to the **Fuel Cost Caps Rules**, Annex "A" of ERC Resolution No. 42, Series of 2026 (23 December 2026), for the first Auction Round of the Philippine Mid-Merit Natural Gas Capacity Auction Program.

- **20 flowcharts.** Tap a box for a plain-language ("explain it like I'm 15") note, the exact words of the rule, its section and its PDF page. Follow Yes and No to trace a case.
- **7 calculators.** Monthly heat rate cap, Fuel Cost per kWh, terminal fee true-up, shared terminal split, start-up gas, rate-shock smoothing, refund interest. Starting numbers are samples.
- **Deadlines.** Enter the effectivity, award and delivery dates to get the due dates.
- **The rules.** All 19 sections word for word, searchable, each with a short note.
- **Words.** The technical terms in plain language.

Unofficial study guide. The signed resolution prevails. Not legal advice.

## Open it

Open `index.html` in a browser. There is nothing to install or build. To host it, turn on GitHub Pages for the `main` branch, root folder.

## Where things are

| File | What it holds |
| --- | --- |
| `js/flows.js` | The flowcharts: boxes, arrows, notes, quotes, citations |
| `js/text.js` | Annex "A" text, made by `tools/extract_text.py` |
| `js/content.js` | Section notes and the word list |
| `js/calc.js` | The arithmetic |
| `js/chart.js` | Draws the charts and routes the arrows |
| `js/tools.js`, `js/app.js` | Calculators, dates, screens |

## Check it

`node tests/check.js` compares the Resolution No. 42 quotes with the Annex text, checks that every chart is connected, and tests the arithmetic. Quotes marked GAIR come from ERC Resolution No. 38, Series of 2026, and are not covered by that test.
