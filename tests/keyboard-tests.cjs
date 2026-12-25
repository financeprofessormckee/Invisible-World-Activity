/* Keyboard-only playthrough of the expandable development workspace. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const IW = require('../js/model.js');
let checks = 0;
function ok(value, message) { assert.ok(value, message); checks++; }
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const url = process.env.ACTIVITY_URL || pathToFileURL(path.join(__dirname, '../index.html')).href;
    await page.goto(url + '?good=wool&seed=CLASS1');
    async function tabTo(id) {
      for (let n = 0; n < 100; n++) {
        if (await page.evaluate(() => document.activeElement.id) === id) return;
        await page.keyboard.press('Tab');
      }
      throw Error('Cannot reach ' + id + ' by keyboard');
    }
    await page.keyboard.press('Tab');
    ok(await page.locator('.skip-link').evaluate(el => el === document.activeElement), 'skip link is first');
    await page.keyboard.press('Enter');
    await tabTo('var-0');
    ok(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none'), 'visible slider focus');
    const world = IW.createWorld('wool', 'CLASS1');
    await page.keyboard.press(world.initial[0] === 4 ? 'Home' : 'End');
    await tabTo('observe'); await page.keyboard.press('Enter');
    ok(await page.locator('#log tbody tr').count() === 2, 'keyboard experiment recorded');
    await tabTo('log-action-0'); await page.keyboard.press('Enter');
    ok(await page.locator('#var-0').inputValue() === String(world.initial[0]), 'keyboard baseline restoration');
    ok(await page.locator('#log-action-0').evaluate(el => el === document.activeElement), 'restore retains focus');
    await tabTo('var-1'); await page.keyboard.press(world.initial[1] === 4 ? 'Home' : 'End');
    await tabTo('observe'); await page.keyboard.press('Enter');
    await tabTo('curve-summary'); await page.keyboard.press('Enter');
    ok(await page.locator('#curve-panel').evaluate(el => el.open), 'keyboard expands identification');
    // Supply through A and C. The default attachment is A and the default kind is supply.
    await tabTo('thru-1'); await page.keyboard.press('Home'); await page.keyboard.press('ArrowDown');
    await tabTo('thru-2'); await page.keyboard.press('End');
    await tabTo('thru-apply'); await page.keyboard.press('Enter');
    await tabTo('check'); await page.keyboard.press('Enter');
    ok((await page.locator('#found').innerText()).includes('Supply found'), 'supply identified by keyboard');
    // The remaining demand kind is selected automatically. Draw A–B.
    await tabTo('thru-2'); await page.keyboard.press('Home');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    await tabTo('thru-apply'); await page.keyboard.press('Enter');
    await tabTo('check'); await page.keyboard.press('Enter');
    ok(await page.locator('#check').evaluate(el => el === document.activeElement), 'second curve leaves focus in place while the third condition is open');
    await tabTo('finish'); await page.keyboard.press('Enter');
    ok(await page.locator('#results').isVisible(), 'keyboard-only game completes');
    ok(await page.locator('#score').innerText() === '90', 'keyboard score remains 90');
    ok(await page.locator('#results-heading').evaluate(el => el === document.activeElement), 'completion focuses results');
    // Replay A → B → C with Next, then back with Previous; each button disables itself at its end.
    await tabTo('next'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
    ok(await page.locator('#prev').evaluate(el => el === document.activeElement), 'last replay step moves focus to Previous');
    await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
    ok(await page.locator('#next').evaluate(el => el === document.activeElement), 'first replay step moves focus to Next');
    await tabTo('play-again'); await page.keyboard.press('Enter');
    ok(await page.locator('#var-0').evaluate(el => el === document.activeElement), 'restart focuses visible controls');
    ok(await page.locator('details[open]').count() === 0, 'restart closes optional tools');
    // The Market menu can be browsed with arrow keys; only the button starts a world (WCAG 3.2.2).
    const code = await page.locator('#scenario-code').textContent();
    await page.locator('.world-settings > summary').focus(); await page.keyboard.press('Enter');
    await tabTo('commodity'); await page.keyboard.press('ArrowDown');
    ok(await page.locator('#commodity').inputValue() !== 'wool', 'arrow key moves through the Market menu');
    ok(await page.locator('#commodity').evaluate(el => el === document.activeElement), 'arrow key leaves focus on the Market menu');
    ok(await page.locator('#scenario-code').textContent() === code, 'arrow key does not start a world');
    await tabTo('start-market'); await page.keyboard.press('Enter');
    ok(await page.locator('#scenario-code').textContent() !== code, 'Start this market starts a world from the keyboard');
    ok(await page.locator('#var-0').evaluate(el => el === document.activeElement), 'starting a market focuses visible controls');
    await tabTo('observe');
    for (let n = 1; n < IW.CONFIG.maxObservations; n++) await page.keyboard.press('Enter');
    ok(await page.locator('#log tbody tr').count() === IW.CONFIG.maxObservations, 'keyboard reaches the observation cap');
    ok(await page.locator('#curve-summary').evaluate(el => el === document.activeElement), 'last observation moves focus to Identify a curve');
    // Show what the third condition shifts, by keyboard only: B, C and D each change one condition from A.
    await page.goto(url + '?good=wool&seed=CLASS1');
    for (const i of [2, 0, 1]) {
      await tabTo('log-action-0'); await page.keyboard.press('Enter');
      await tabTo('var-' + i); await page.keyboard.press(world.initial[i] === 4 ? 'Home' : 'End');
      await tabTo('observe'); await page.keyboard.press('Enter');
    }
    const choose = async (id, downs) => {
      await tabTo(id); await page.keyboard.press('Home');
      for (let n = 0; n < downs; n++) await page.keyboard.press('ArrowDown');
    };
    await tabTo('curve-summary'); await page.keyboard.press('Enter');
    for (const second of [4, 3]) {   // supply through A and D, then demand through A and C
      await choose('thru-1', 1); await choose('thru-2', second);
      await tabTo('thru-apply'); await page.keyboard.press('Enter');
      await tabTo('check'); await page.keyboard.press('Enter');
    }
    await tabTo('role-summary'); await page.keyboard.press('Enter');
    await tabTo('role-check'); await page.keyboard.press('Enter');
    ok((await page.locator('#role-feedback').innerText()).includes('Choose an answer'), 'an empty answer is explained');
    ok(await page.locator('#role-check').evaluate(el => el === document.activeElement), 'a refused answer keeps focus on Check answer');
    await page.waitForFunction(() => document.getElementById('status').textContent.startsWith('Choose an answer'));
    await choose('role-claim', 1); await choose('role-first', 1); await choose('role-second', 2);
    ok(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none'), 'visible focus on the evidence menus');
    await tabTo('role-check'); await page.keyboard.press('Enter');
    ok(world.ambiguousRole === 'supply' && await page.locator('#score').innerText() === '95', 'third condition shown by keyboard for 95 points');
    ok(await page.locator('#results-heading').evaluate(el => el === document.activeElement), 'settling everything focuses results');
    console.log(checks + ' keyboard checks passed');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
