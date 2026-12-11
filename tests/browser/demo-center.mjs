// Run against a local Vite server. The two iframe interactions reach the published sites.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { themes } from '../../src/data/themes.js';
import { demoPresentation } from '../../src/data/demoPresentation.js';
import pt from '../../src/i18n/pt.json' with { type: 'json' };
import en from '../../src/i18n/en.json' with { type: 'json' };

const base = process.argv[2] ?? 'http://127.0.0.1:5173';
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', locale: 'pt-BR' });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const center = page.locator('#demos');
  const summary = center.locator('summary');
  await page.goto(base);
  const variants = [...themes.map(({ id }) => [id, 'lab']), ['rick-morty', 'corrupted'], ['rick-morty', 'beyond-curve']];
  for (const [theme, dimension] of variants) {
    await page.evaluate(([theme, dimension]) => {
      localStorage.setItem('theme', theme);
      localStorage.setItem('rick-morty-beyond-unlocked', '1');
      localStorage.setItem('rick-morty-dimension', dimension);
    }, [theme, dimension]);
    await page.goto(base + '/#demos');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await summary.waitFor();
    assert.equal(await summary.innerText(), pt.demos.titles[demoPresentation(theme, dimension)]);
    await summary.press('Enter');
    await center.getByRole('button', { name: pt.demos.live, exact: true }).waitFor();
    assert.equal(await center.locator('iframe').count(), 0);
    await center.getByRole('button', { name: pt.demos.next, exact: true }).click();
    await center.getByRole('button', { name: /02.*GEOSOLAR/ }).waitFor();
    await center.getByRole('button', { name: pt.demos.close, exact: true }).press('Escape');
    assert.ok(await summary.evaluate(el => el === document.activeElement && !el.parentElement.open));
  }
  console.log('15 palettes and 3 Rick destinations: titles, channels, screenshots and focus.');

  await page.locator('.language-switch').getByRole('button', { name: 'English' }).first().click();
  await summary.getByText(en.demos.titles.beyond).waitFor();
  await summary.press('Enter');
  await center.getByRole('button', { name: /02.*GEOSOLAR/ }).press('ArrowDown');
  await center.locator('[role="menuitemradio"]:focus').waitFor();
  assert.equal(await center.getByRole('menuitemradio').count(), 2);
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await center.getByRole('button', { name: /01.*Portfolio/ }).waitFor();
  await center.getByRole('button', { name: en.demos.live, exact: true }).click();
  let frame = center.frameLocator('iframe');
  await frame.getByRole('heading', { level: 1, name: /Gustavo/i }).waitFor();
  await center.getByRole('button', { name: en.demos.skipFrame }).press('Enter');
  assert.ok(await center.getByRole('link', { name: en.demos.external }).evaluate(el => el === document.activeElement));
  const about = frame.locator('a[href="#sobre"]:visible').first();
  await about.click();
  await frame.locator('#sobre').waitFor();
  assert.equal(await frame.locator(':root').evaluate(el => el.ownerDocument.location.hash), '#sobre');
  await center.getByRole('button', { name: en.demos.next }).click();
  frame = center.frameLocator('iframe');
  const simulate = frame.getByRole('link', { name: /simular/i }).first();
  await simulate.click();
  await page.setViewportSize({ width: 390, height: 844 });
  await frame.locator('input:visible').first().focus();
  assert.ok(await frame.locator('input:visible').first().evaluate(el => el.ownerDocument.activeElement === el));
  const screen = await center.locator('iframe').boundingBox();
  assert.ok(screen.width >= 280 && screen.x + screen.width <= 390);
  assert.equal(await center.locator('iframe').count(), 1);
  const external = center.getByRole('link', { name: en.demos.external });
  assert.equal(await external.getAttribute('target'), '_blank');
  const popupPromise = page.waitForEvent('popup');
  await external.click();
  const popup = await popupPromise;
  await popup.waitForURL('https://geo-solar.vercel.app/**');
  await popup.close();
  await center.getByRole('button', { name: en.demos.capture, exact: true }).click();
  assert.equal(await center.locator('iframe').count(), 0);
  console.log('Live portfolio navigation, GEOSOLAR simulator input, new tab and screenshot switch.');

  // A confirmed upstream denial should immediately leave the real screenshot and links available.
  await page.route('**/api/demo-availability?*', route => route.fulfill({ json: { status: 'blocked' } }));
  await center.getByRole('button', { name: en.demos.live, exact: true }).click();
  await center.getByText(en.demos.blocked).waitFor();
  assert.equal(await center.locator('iframe').count(), 0);
  for (const width of [1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    assert.ok(await center.evaluate(el => el.scrollWidth <= el.clientWidth + 1), `overflow at ${width}`);
    await center.getByRole('button', { name: en.demos.previous }).click();
  }
  await page.goto(base + '/?embed=1');
  await page.locator('#hero-title').waitFor();
  assert.equal(await center.count(), 0);
  assert.deepEqual(errors, []);
  console.log('Blocked embed fallback (mock), 4 responsive widths, embedded mode, no page errors.');
} finally {
  await browser.close();
}
