import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = process.argv[2] ?? 'http://127.0.0.1:5173';
const screenshots = process.env.RICK_HEADER_SCREENSHOTS;
if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });

try {
  const page = await browser.newPage({ viewport: { width: 1917, height: 900 }, reducedMotion: 'reduce' });
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const header = page.locator('.scroll-portfolio .site-header');
  const dimensions = ['beyond-curve', 'corrupted', 'lab'];
  const languages = { es: 'es-419', pt: 'pt-BR', en: 'en' };
  const widths = [1917, 1520, 1519, 1440, 1366, 1280, 1024, 768, 390, 320];

  for (const dimension of dimensions) {
    for (const [language, documentLanguage] of Object.entries(languages)) {
      await page.evaluate(({ dimension, language }) => {
        localStorage.setItem('theme', 'rick-morty');
        localStorage.setItem('rick-morty-dimension', dimension);
        localStorage.setItem('rick-morty-beyond-unlocked', '1');
        localStorage.setItem('i18nextLng', language);
      }, { dimension, language });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await header.waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'), documentLanguage);
      assert.equal(await page.locator('html').getAttribute('data-dimension'), dimension);
      await page.evaluate(() => document.fonts.ready);

      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const scenario = `${dimension} / ${language} / ${width}px`;
        assert.ok(await header.evaluate(el => el.scrollWidth <= el.clientWidth + 1), `${scenario}: header overflows`);
        if (width >= 768) {
          const navigation = header.locator('.scroll-nav');
          assert.ok(await navigation.evaluate(el => el.scrollWidth <= el.clientWidth + 1), `${scenario}: links extend past navigation`);
          const astra = navigation.locator('.nav-astra');
          await navigation.locator('a').nth(-2).focus();
          await page.keyboard.press('Tab');
          assert.ok(await astra.evaluate(el => el === document.activeElement), `${scenario}: Astra link must be keyboard reachable`);
          assert.ok(await astra.evaluate(el => {
            const link = el.getBoundingClientRect();
            const navigation = el.closest('.scroll-nav').getBoundingClientRect();
            const actions = el.closest('.site-header').querySelector('.header-actions').getBoundingClientRect();
            const fullyVisible = link.left >= navigation.left - 1 && link.right <= navigation.right + 1;
            const separate = link.right <= actions.left || link.left >= actions.right ||
              link.bottom <= actions.top || link.top >= actions.bottom;
            return fullyVisible && separate;
          }), `${scenario}: Astra link must be fully visible and clear of the language controls`);
          await astra.click({ trial: true });
          await header.locator('.language-switch button[aria-pressed="true"]').click({ trial: true });
          await astra.evaluate(el => el.blur());
        } else {
          await header.locator('.dimension-portal-gold').click({ trial: true });
          await header.locator('.rick-mobile-media .rick-media-settings').click({ trial: true });
        }
        if (screenshots && dimension === 'beyond-curve' && language === 'es' && [1917, 1366, 390].includes(width)) {
          await header.screenshot({ path: screenshots + '/' + width + '.png', animations: 'disabled' });
        }
      }
    }
  }

  console.log(`Rick and Morty header passed in ${dimensions.length * Object.keys(languages).length * widths.length} configurations.`);
} finally {
  await browser.close();
}
