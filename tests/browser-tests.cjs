/* Optional integration suite: npm install --no-save playwright@1.62.1
   npx playwright install chromium && node tests/browser-tests.cjs */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const IW = require('../js/model.js');
const url = pathToFileURL(path.join(__dirname, '../index.html')).href;
let checks = 0;
function ok(value, message) { assert.ok(value, message); checks++; }
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    const open = async (good = 'wool', seed = 'AUDIT235') => {
      await page.goto(url + '?good=' + good + '&seed=' + seed);
      await page.locator('#scenario-code').waitFor({ state: 'attached' });
      await page.locator('.world-settings > summary').click();
      await page.locator('#curve-panel > summary').click();
      await page.locator('#numeric-entry > summary').click();
    };
    const settings = async values => {
      for (let i = 0; i < values.length; i++) {
        await page.locator('#var-' + i).focus();
        await page.keyboard.press('Home');
        for (let n = 0; n < values[i]; n++) await page.keyboard.press('ArrowRight');
      }
    };
    const through = async (a, b, kind) => {
      await page.locator('#thru-1').selectOption(String(a));
      await page.locator('#thru-2').selectOption(String(b));
      await page.locator('#thru-apply').click();
      await page.locator('input[value="' + kind + '"]').check();
      await page.locator('#attach').selectOption('0');
      await page.locator('#check').click();
    };
    // Reproduce the formerly scoreable duplicate-point/horizontal-line exploit through the UI.
    await open();
    await page.locator('#observe').click();
    const w = IW.createWorld('wool', 'AUDIT235');
    const p = IW.toDisplay(w.commodity.price, IW.equilibrium(w, w.initial).P);
    for (const [id, value] of Object.entries({ q1: 0, q2: 200, p1: p, p2: p }))
      await page.locator('#' + id).fill(String(value));
    await page.locator('#check').click();
    ok((await page.locator('#curve-feedback').innerText()).includes('two different quantities'), 'duplicate evidence refused');
    ok(await page.locator('#score').innerText() === '95', 'invalid evidence incurs no check penalty');
    await page.locator('#q1').fill('999');
    await page.locator('#check').click();
    ok(await page.locator('#q1').inputValue() === '999', 'out-of-range value is not silently clamped');
    ok(await page.locator('#q1').getAttribute('aria-invalid') === 'true', 'invalid endpoint marked');
    ok((await page.locator('#curve-feedback').innerText()).includes('ranges'), 'range error explained');
    // All three classroom markets, exact point selection, then rounded typed endpoints.
    for (const good of ['wool', 'icecream', 'homes']) {
      await open(good, 'CLASS1');
      const world = IW.createWorld(good, 'CLASS1'), initial = world.initial;
      const supply = initial.slice(); supply[0] = initial[0] === 4 ? 0 : 4;
      const demand = initial.slice(); demand[1] = initial[1] === 4 ? 0 : 4;
      await settings(supply); await page.locator('#observe').click();
      await settings(demand); await page.locator('#observe').click();
      await through(0, 1, 'demand');
      ok((await page.locator('#found').innerText()).includes('Demand found'), good + ' demand accepted');
      const a = IW.equilibrium(world, initial), c = IW.equilibrium(world, demand);
      for (const [id, value] of Object.entries({q1:a.Q,p1:a.P,q2:c.Q,p2:c.P})) {
        const axis = id[0] === 'q' ? world.commodity.quantity : world.commodity.price;
        await page.locator('#' + id).fill(String(IW.toDisplay(axis, value)));
      }
      await page.locator('#check').click();
      ok(!await page.locator('#results').isVisible() && await page.locator('#observe').isEnabled(), good + ' stays open for the third condition');
      ok((await page.locator('#curve-feedback').innerText()).includes('One question is left'), good + ' says what is left');
      await page.locator('#finish').click();
      ok(await page.locator('#results').isVisible(), good + ' completes');
      ok(await page.locator('#score').innerText() === '90', good + ' score 90');
      ok(await page.locator('#results-heading').evaluate(el => el === document.activeElement), 'finish focuses heading');
      ok((await page.locator('#role-reveal').innerText()).includes('no two of them differ only in'), good + ' says the third condition was never tested');
      await page.locator('#log-action-1').focus();
      await page.keyboard.press('Enter');
      ok(await page.locator('#log-action-1').evaluate(el => el === document.activeElement), 'replay preserves focus');
      ok((await page.locator('#replay-text').innerText()).includes('same demand curve'), 'replay explains identification');
      await page.locator('#play-again').click();
      ok(await page.locator('#thru-1').inputValue() === '', 'new world resets old point selection');
      ok(await page.locator('#var-0').evaluate(el => el === document.activeElement), 'new world focuses conditions');
    }
    // The third condition, in a world of each kind. B isolates it before either curve is known; C and D then trace the curves.
    const claim = async (role, a, b) => {
      await page.locator('#role-claim').selectOption(role);
      await page.locator('#role-first').selectOption(String(a));
      await page.locator('#role-second').selectOption(String(b));
      await page.locator('#role-check').click();
      return page.locator('#role-feedback').innerText();
    };
    const score = () => page.locator('#score').innerText();
    for (const role of IW.AMBIGUOUS_ROLES) {
      let n = 0;
      while (IW.createWorld('wool', 'ROLE' + n).ambiguousRole !== role) n++;
      const start = IW.createWorld('wool', 'ROLE' + n).initial;
      const vary = i => start.map((level, v) => v !== i ? level : level === 4 ? 0 : 4);
      await open('wool', 'ROLE' + n);
      await page.locator('#role-panel > summary').click();
      ok((await page.locator('#role-summary').innerText()).includes('winter weather'), 'the panel names the condition');
      await settings(vary(2)); await page.locator('#observe').click();
      const early = await claim(role, 1, 0);   // the order in which the pair is named does not matter
      if (role === 'neither') {
        ok(early.includes('neither curve') && await score() === '100', 'an unmoved point settles it at once, and only spent points come back');
      } else {
        ok(/Find the (supply|demand) curve first/.test(early) && await score() === '95', role + ' is not settled by one pair alone; no penalty');
      }
      await settings(vary(0)); await page.locator('#observe').click();
      await settings(vary(1)); await page.locator('#observe').click();
      if (role === 'both') {
        ok((await claim(role, 0, 2)).includes('the same winter weather'), 'a pair that never changed the condition is refused');
        ok((await claim(role, 1, 2)).includes('also differ in price of lamb'), 'a confounded pair names the other condition');
        ok(await score() === '85', 'refused evidence costs nothing');
        ok((await page.locator('#graph .obs-label:not(.obs--dim)').allTextContents()).join() === 'B,C', 'naming evidence highlights that pair on the graph');
      }
      await through(0, 2, 'demand');
      await through(0, 3, 'supply');
      if (role === 'neither') {
        ok(await page.locator('#results').isVisible() && await score() === '95', 'with the third condition settled, the second curve ends the game');
      } else {
        // The graph's text equivalent says which curve B stayed on, as the picture does.
        const text = await page.locator('#graph-desc').textContent();
        ok(/passes through A, B, C\./.test(text) === (role === 'supply') && /passes through A, B, D\./.test(text) === (role === 'demand'), role + ' graph text shows where B lies');
        const wrong = role === 'supply' ? 'demand' : 'supply';
        ok((await claim(wrong, 0, 1)).includes('is not what winter weather shifts') && await score() === '75', role + ' wrong answer costs 10');
        ok(await page.locator('#role-claim option[value="' + wrong + '"]').isDisabled() && await page.locator('#role-claim').inputValue() === '', 'a tried answer cannot be charged twice');
        await claim(role, 0, 1);
        ok(await page.locator('#results').isVisible() && await score() === '85', role + ' shown: 10 points back and the game ends');
        ok(await page.locator('#results-heading').evaluate(el => el === document.activeElement), 'the last answer focuses results');
        ok((await page.locator('#breakdown').innerText()).includes('+10 for showing what winter weather shifts'), 'breakdown shows the points won back');
      }
      const reveal = await page.locator('#role-reveal').innerText();
      ok(reveal.includes('Compare A and B') && reveal.includes({ supply: 'same demand curve', demand: 'same supply curve', both: 'neither curve', neither: 'landed on A' }[role]), role + ' reveal explains the evidence');
      await page.locator('#play-again').click();
      ok(await page.locator('#role-claim').isEnabled() && await page.locator('#role-claim').inputValue() === '' && await page.locator('#role-claim option:disabled').count() === 0 &&
        await page.locator('#role-feedback').textContent() === '', 'new world resets the third condition');
    }
    // Observation cap leaves checking available; no runtime error during replay or market changes.
    await open();
    for (let n = 1; n < 12; n++) await page.locator('#observe').click();
    ok(await page.locator('#observe').isDisabled(), 'observation cap enforced');
    ok(await page.locator('#check').isEnabled(), 'checking remains available at cap');
    await page.locator('#role-panel > summary').click();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no page overflow at ' + width);
    }
    // With both curves found, the twelfth observation ends the game only if nothing isolates the third condition.
    const first = IW.createWorld('wool', 'CLASS1').initial, other = first.map(level => level === 4 ? 0 : 4);
    for (const last of [other, [first[0], first[1], other[2]]]) {
      await open('wool', 'CLASS1');
      await settings([other[0], first[1], first[2]]); await page.locator('#observe').click();
      await settings([first[0], other[1], first[2]]); await page.locator('#observe').click();
      await through(0, 1, 'demand'); await through(0, 2, 'supply');
      await settings(last);
      for (let n = 3; n < IW.CONFIG.maxObservations; n++) await page.locator('#observe').click();
      if (last === other) {
        ok(await page.locator('#results').isVisible() && await score() === '45', 'the game ends when the third condition can no longer be tested');
      } else {
        ok((await page.locator('#observe-note').innerText()).includes('to show what winter weather shifts'), 'at the cap, the note names what is left');
        ok(await page.locator('#role-summary').evaluate(el => el === document.activeElement), 'at the cap, focus moves to what is left');
      }
    }
    ok(await page.locator('#graph').evaluate(el => getComputedStyle(el).touchAction === 'pan-y'), 'plot allows vertical touch scrolling');
    ok(await page.locator('#share-link').getAttribute('target') === '_blank', 'share link preserves current game');
    ok(errors.length === 0, 'no uncaught errors: ' + errors.join('; '));
    if (process.env.SCREENSHOT_PATH) await page.screenshot({ path: process.env.SCREENSHOT_PATH, fullPage: true });
    console.log(checks + ' browser checks passed');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
