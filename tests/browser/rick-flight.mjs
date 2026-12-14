import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { score } from '../../src/components/rick/flightTimeline.js';

const base = process.argv[2] ?? 'http://127.0.0.1:5173';
const shots = process.env.RICK_FLIGHT_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });

try {
  for (const mobile of [false, true]) {
    const viewport = mobile ? { width: 390, height: 844 } : { width: 1280, height: 820 };
    const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile, reducedMotion: 'no-preference' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/api/**', route => route.fulfill({ json: {} }));
    await page.addInitScript(() => {
      localStorage.theme = 'rick-morty';
      localStorage['rick-morty-dimension'] = 'beyond-curve';
      localStorage['rick-morty-beyond-unlocked'] = '1';
      window.tracks = [];
      window.cues = {};
      // Observe the native player without replacing decoding, play or the clock.
      window.Audio = new Proxy(window.Audio, {
        construct(Audio, args) {
          const audio = new Audio(...args);
          window.tracks.push(audio);
          return audio;
        },
      });
      new MutationObserver(entries => {
        for (const { target } of entries) {
          if (target.matches('.beyond-transit')) window.cues[target.dataset.shot] = window.tracks[0].currentTime * 1000;
        }
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-shot'] });
    });
    await page.goto(base);
    const media = page.waitForResponse(r => r.url().endsWith('/rick-assets/audio/evil-morty-30s.mp3'));
    const replay = page.locator('.beyond-replay:visible').first();
    if (mobile) await replay.tap();
    else await replay.click();
    assert.equal((await media).headers()['content-type'], 'audio/mpeg');
    const transit = page.locator('.beyond-transit');
    await transit.waitFor();
    assert.equal(await transit.getAttribute('data-renderer'), 'canvas');
    if (shots) {
      for (const ms of [2800, 7570, 8930, 10810, 12090, 13660]) {
        await page.waitForFunction(ms => window.tracks[0].currentTime * 1000 >= ms, ms, { timeout: 12000 });
        await page.screenshot({ path: shots + '/' + viewport.width + '-' + ms + '.jpg', quality: 88 });
      }
    }
    await transit.waitFor({ state: 'detached', timeout: 23000 });
    const result = await page.evaluate(() => ({
      cues: window.cues, count: window.tracks.length, duration: window.tracks[0].duration,
      playing: !window.tracks[0].paused && window.tracks[0].currentTime > 13,
    }));
    assert.equal(result.count, 1);
    assert.ok(result.playing && Math.abs(result.duration - 30) < .1);
    for (const [shot, target] of Object.entries({ rupture: score.breach, beyond: score.beyond,
      portal: score.portal, transit: score.step, mansion: score.reveal })) {
      assert.ok(Math.abs(result.cues[shot] - target) < 250, JSON.stringify(result));
    }
    await replay.click();
    await transit.waitFor();
    await page.keyboard.press('Escape');
    await transit.waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => window.tracks.length), 1);
    assert.equal(await page.locator('html').getAttribute('data-crossing'), null);
    assert.deepEqual(errors, []);
    console.log(viewport.width, result);
    await page.close();
  }
} finally {
  await browser.close();
}
