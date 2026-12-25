'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
let checks = 0;
function ok(condition, text) { assert.ok(condition, text); checks++; }
(async()=>{
 const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_EXECUTABLE_PATH || undefined,args:['--no-sandbox','--disable-dev-shm-usage'] });
 try {
  const page=await browser.newPage({viewport:{width:1440,height:1000}}), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let declineDialogs=false;
  page.on('dialog',d=>declineDialogs?d.dismiss():d.accept());
  const url=process.env.ACTIVITY_URL || pathToFileURL(path.join(__dirname,'../index.html')).href;
  await page.goto(url+'?good=wool&seed=AUDIT235');
  ok(await page.locator('details[open]').count()===0, 'all secondary disclosures start closed');
  ok(await page.locator('select:visible').count()===0 && await page.locator('input[type="number"]:visible').count()===0 && await page.locator('input[type="radio"]:visible').count()===0, 'default workspace hides secondary input choices');
  ok(await page.locator('input[type="range"]:visible').count()===3, 'three experiment sliders are immediately available');
  if(process.env.QA_DIR) {
   await page.screenshot({path:path.join(process.env.QA_DIR,'invisible-revised-desktop.png'),fullPage:true});
   await page.setViewportSize({width:320,height:900});
   ok(await page.locator('#observe').evaluate(el=>el.getBoundingClientRect().bottom<innerHeight), 'Observe is reachable in the initial phone viewport');
   await page.screenshot({path:path.join(process.env.QA_DIR,'invisible-revised-mobile.png'),fullPage:true});
   await page.setViewportSize({width:1440,height:1000});
  }
  const initial=await page.locator('input[type="range"]').evaluateAll(nodes=>nodes.map(n=>n.value));
  const step=async id=>{await page.locator(id).focus();await page.keyboard.press('End');};
  // Optional predictions and baseline are bound to the observation, not the mutable controls.
  await page.locator('.prediction summary').click();
  await page.locator('#predict-price').selectOption('down');
  await page.locator('#predict-quantity').selectOption('up');
  await page.locator('#experiment-reason').fill('=2+3');
  await step('#var-0');
  ok((await page.locator('#baseline-diff').innerText()).includes('1 condition changed'), 'single-change feedback');
  await page.locator('#observe').click();
  ok((await page.locator('#comparison-summary').textContent()).includes('A → B: 1 condition changed'), 'automatic evidence comparison');
  ok(!await page.locator('#comparison-explanation').isVisible(), 'no hidden curve explanation during play');
  ok(await page.locator('#graph .curve--supply').count()===0 && await page.locator('#graph .curve--demand').count()===0, 'true curves remain hidden');
  await page.locator('#log-notes-1').click();
  ok((await page.locator('#log tbody').innerText()).includes('=2+3'), 'reason recorded as text in expandable observation notes');
  ok(await page.locator('#curve-panel').evaluate(el=>!el.open) && await page.locator('#comparison-tool').evaluate(el=>!el.open), 'observing never expands identification or comparison');
  ok(await page.locator('#predict-price').inputValue()==='', 'prediction resets for next experiment');
  await page.locator('#log-action-0').click();
  ok(JSON.stringify(await page.locator('input[type="range"]').evaluateAll(nodes=>nodes.map(n=>n.value)))===JSON.stringify(initial), 'restore reproduces A conditions');
  ok(await page.locator('#score').innerText()==='95' && await page.locator('#log tbody tr').count()===2, 'restoring spends no points or observations');
  await step('#var-1'); await page.locator('#observe').click();
  await page.locator('#comparison-tool > summary').click();
  await page.locator('#compare-first').selectOption('0');
  await page.locator('#compare-second').selectOption('2');
  await page.locator('#compare-draw').click();
  ok(await page.locator('#curve-panel > summary').evaluate(el=>el===document.activeElement), 'comparison draw focuses identification summary');
  ok(await page.locator('#curve-panel').evaluate(el=>!el.open), 'drawing a comparison never automatically expands identification');
  await page.locator('#curve-panel > summary').click();
  ok(await page.locator('#thru-1').inputValue()==='0' && await page.locator('#thru-2').inputValue()==='2', 'draw uses selected pair');
  await page.locator('#check').click();
  ok((await page.locator('#found').innerText()).includes('Supply found'), 'A-C identifies supply');
  await page.locator('#compare-second').selectOption('1');
  await page.locator('#compare-draw').click();
  await page.locator('#check').click();
  await page.locator('#finish').click();
  ok(await page.locator('#score').innerText()==='90', 'workbench retains original score');
  ok((await page.locator('#prediction-review').innerText()).includes('2 of 2'), 'correct directional predictions reviewed without score changes');
  await page.locator('#compare-first').selectOption('0');
  await page.locator('#compare-second').selectOption('2');
  ok((await page.locator('#comparison-explanation').innerText()).includes('same supply curve'), 'nonconsecutive replay explains A-C');
  ok((await page.locator('#replay-heading').innerText()).includes('observation C'), 'pair comparison reveals the second observation');
  await page.locator('#reflection').fill('My evidence is A and C.');
  ok(!await page.locator('#observe-panel').isVisible() && !await page.locator('#curve-panel').isVisible(), 'results replace experiment and identification controls');
  await page.locator('#export-tool > summary').click();
  const downloading=page.waitForEvent('download');await page.locator('#export-csv').click();const download=await downloading;
  ok(download.suggestedFilename()==='invisible-world-wool-AUDIT235.csv', 'download names the reproducible world');
  const csv=fs.readFileSync(await download.path(),'utf8');
  ok(csv.includes("\"'=2+3\"") && csv.includes('My evidence is A and C.'), 'download preserves reflection and neutralizes formula');
  ok(csv.includes('"done","supply; demand",90,'), 'download includes completed score');
  ok(csv.includes('"Third condition shifts","Third condition evidence"') && csv.trimEnd().endsWith('"My evidence is A and C.","",""'), 'download does not reveal an untested third condition');
  for(const width of [320,390,768,1440]) {
   await page.setViewportSize({width,height:1000});
   ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no overflow after finish at '+width);
  }
  await page.locator('#play-again').click();
  ok(await page.locator('#reflection').inputValue()==='' && await page.locator('#baseline').inputValue()==='0','notebook resets in new world');
  ok(!await page.locator('#comparison-explanation').isVisible(), 'new world does not retain revealed explanations');
  ok(await page.locator('details[open]').count()===0, 'new world restores quiet disclosure defaults');
  await page.locator('.world-settings > summary').click();
  const codeBefore=await page.locator('#scenario-code').textContent();
  await page.locator('#commodity').selectOption('homes');
  ok(await page.locator('#scenario-code').textContent()===codeBefore, 'choosing a market does not start a world');
  ok(await page.locator('.world-settings').evaluate(el=>el.open), 'choosing a market leaves World settings open');
  await page.locator('#start-market').click();
  ok(await page.locator('#scenario-code').textContent()!==codeBefore, 'Start this market starts a new world');
  ok(await page.locator('#var-0').evaluate(el=>el===document.activeElement), 'market change focuses visible controls after settings collapse');
  ok(await page.locator('details[open]').count()===0, 'market change restores quiet defaults');
  await page.locator('#observe').click();
  ok(await page.locator('#log tbody tr').count()===2, 'second observation recorded before switching');
  await page.locator('.world-settings > summary').click();
  await page.locator('#commodity').selectOption('wool');
  declineDialogs=true;
  await page.locator('#start-market').click();
  ok(await page.locator('#log tbody tr').count()===2, 'cancelling a market switch keeps the world');
  ok(await page.locator('#start-market').evaluate(el=>el===document.activeElement), 'cancelling a market switch keeps focus on the button');
  declineDialogs=false;
  await page.locator('#start-market').click();
  ok(await page.locator('#log tbody tr').count()===1, 'confirming a market switch starts a new world');
  await page.locator('.world-settings > summary').click();
  await page.locator('#new-world').click();
  ok(await page.locator('#var-0').evaluate(el=>el===document.activeElement), 'new-world action focuses visible controls');
  ok(await page.locator('#log tbody tr').count()===1, 'world settings reset observations');
  // Optional pointer entry works without opening a tool panel.
  const plot=await page.locator('#graph .plot-bg').boundingBox();
  await page.mouse.click(plot.x+plot.width*0.25,plot.y+plot.height*0.75);
  await page.mouse.click(plot.x+plot.width*0.75,plot.y+plot.height*0.25);
  ok(await page.locator('#graph .draft').count()===1, 'pointer entry still draws a draft line');
  ok(await page.locator('details[open]').count()===0, 'pointer entry never opens secondary tools');
  const handle=await page.locator('[data-end="1"]').first().boundingBox();
  await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);
  await page.mouse.down(); await page.mouse.move(plot.x+plot.width*0.35,plot.y+plot.height*0.65,{steps:5}); await page.mouse.up();
  ok(await page.locator('#graph .draft').count()===1, 'endpoint dragging retains the draft');
  ok(await page.locator('details[open]').count()===0, 'dragging never opens secondary tools');
  for(const width of [320,390,768,1440]) {
   await page.setViewportSize({width,height:1000});
   ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), 'initial workspace reflows at '+width);
  }
  ok(errors.length===0,'no uncaught errors: '+errors.join('; '));
  console.log(checks+' workbench browser checks passed');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
