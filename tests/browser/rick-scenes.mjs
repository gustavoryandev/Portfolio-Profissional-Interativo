import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = process.argv[2] ?? 'http://127.0.0.1:5173';
const folder = process.env.RICK_SCENE_SCREENSHOTS;
if (folder) await mkdir(folder, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });

try {
  for (const width of [1440, 390]) {
    const mobile = width < 768;
    const page = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 900 },
      hasTouch: mobile, isMobile: mobile, reducedMotion: 'no-preference',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const shoot = async name => { if (folder) await page.screenshot({ path: folder + '/' + width + '-' + name + '.png' }); };
    const press = async selector => {
      const control = page.locator(selector).first();
      await control.scrollIntoViewIfNeeded();
      if (mobile) await control.tap();
      else await control.press('Enter');
    };
    const moving = async (selector, name) => {
      await page.waitForFunction(([selector, name]) => document.querySelector(selector)
        ?.getAnimations({ subtree: true }).some(a => a.animationName === name && a.playState === 'running'), [selector, name]);
    };
    await page.route('**/api/**', route => route.fulfill({ json: {} }));
    await page.addInitScript(() => {
      localStorage.theme = 'rick-morty';
      localStorage['rick-morty-beyond-unlocked'] = '1';
      localStorage['rick-morty-exploration'] ??= JSON.stringify({ enabled: true, found: [] });
    });
    await page.goto(base);
    await moving('.intro-garage', 'garage-flyby');
    await page.keyboard.press('Escape');
    await moving('.scene-atmosphere', 'lab-cell');
    await press('.workbench-clue summary');
    await moving('.workbench-clue', 'clue-lock');
    await press('.meeseeks-box');
    await page.locator('.meeseeks-presentation[data-presented="true"]').waitFor();
    await page.locator('.meeseeks-visitor').scrollIntoViewIfNeeded();
    await shoot('visitor');
    await page.locator('.meeseeks-visitor[data-pose="idle"]').waitFor();
    await press('.meeseeks-box');
    await page.locator('.meeseeks-visitor').waitFor({ state: 'detached' });
    const tile = page.locator('[data-project-slide] .project-tile').first();
    await tile.scrollIntoViewIfNeeded();
    await tile.locator('.morty-gaze').waitFor({ state: 'attached' });
    await tile.locator('details > summary').first().press('Enter');
    await tile.locator('.project-morty[data-expanded="true"]').waitFor();
    await shoot('project');
    const pickle = page.locator('.pickle-button');
    await pickle.scrollIntoViewIfNeeded();
    await page.locator('.lab-pickle-stage[data-spotted="true"]').waitFor();
    await press('.pickle-button');
    await page.locator('.pickle-button [data-action="run"]').waitFor();
    await shoot('pickle');
    await page.locator('.lab-pickle-stage[data-found="true"]').waitFor();
    const left = await pickle.boundingBox();
    await press('.pickle-button');
    await page.locator('.pickle-button[aria-disabled="false"]').waitFor();
    assert.ok((await pickle.boundingBox()).x > left.x + 60, 'runner made a second crossing');

    const switchTo = async scene => {
      await page.evaluate(scene => { localStorage['rick-morty-dimension'] = scene; }, scene);
      await page.reload();
      await page.locator('.workbench-monitor').waitFor();
    };
    await switchTo('corrupted');
    await moving('.scene-atmosphere', 'citadel-express');
    await press('.workbench-clue summary');
    await moving('.workbench-clue', 'clue-scan');
    await press('.reception-morty');
    await moving('.lane-escort', 'citadel-express');
    await shoot('reception');
    await press('.reception-contact');
    assert.equal(await page.evaluate(() => document.activeElement.matches('input[name="name"], a[href^="mailto:"]')), true);
    await page.locator('.rick-extra-archive').scrollIntoViewIfNeeded();
    await press('.rick-extra-archive > summary');
    await press('.rick-extra-archive .rick-fold:nth-child(2) > summary');
    await press('.rick-extra-archive .rick-fold:nth-child(2) button:nth-child(2)');
    await moving('.intro-dock', 'citadel-land');
    await page.keyboard.press('Escape');
    await page.locator('.dimension-intro').waitFor({ state: 'detached' });
    const found = await page.evaluate(() => JSON.parse(localStorage['rick-morty-exploration']).found);
    for (const id of ['meeseeks', 'pickle', 'reception']) assert.ok(found.includes(id), id);

    await switchTo('beyond-curve');
    await moving('.scene-atmosphere', 'orrery-orbit');
    await press('.rick-objects > summary');
    await moving('.scene-atmosphere', 'mansion-comet');
    await shoot('comet');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('.scene-atmosphere').waitFor({ state: 'detached' });
    await switchTo('lab');
    await press('.meeseeks-box');
    await page.locator('.meeseeks-visitor[data-pose="idle"]').waitFor();
    assert.equal(await page.locator('.dimensional-scene').evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    assert.deepEqual(errors, []);
    console.log('Rick scenes passed at', width, 'px');
    await page.close();
  }
} finally {
  await browser.close();
}
