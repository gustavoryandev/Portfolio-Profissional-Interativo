import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { themes } from '../../src/data/themes.js';
import { demoPresentation } from '../../src/data/demoPresentation.js';
import es from '../../src/i18n/es.json' with { type: 'json' };

const base = process.argv[2] ?? 'http://127.0.0.1:5173';
const screenshots = process.env.I18N_SCREENSHOTS;
if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });
const variants = [...themes.map(({ id }) => [id, 'lab']), ['rick-morty', 'corrupted'], ['rick-morty', 'beyond-curve']];
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const mobile = viewport.width < 768;
    const page = await browser.newPage({ viewport, locale: 'es-MX', reducedMotion: 'reduce', isMobile: mobile, hasTouch: mobile });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/api/chat', route => {
      const body = route.request().postDataJSON();
      return route.fulfill({ json: body.action ? { liveContext: {} } : { response: body.lang === 'es' ? 'Respuesta local de prueba.' : 'Test response.' } });
    });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.locator('#hero-title').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'es-419');
    assert.equal(await page.title(), es.metadata.title);
    for (const [theme, dimension] of variants) {
      await page.evaluate(([theme, dimension]) => {
        localStorage.setItem('theme', theme);
        localStorage.setItem('rick-morty-dimension', dimension);
        localStorage.setItem('rick-morty-beyond-unlocked', '1');
      }, [theme, dimension]);
      await page.reload({ waitUntil: 'domcontentloaded' });
      const header = page.locator('.portfolio-app .site-header');
      await header.waitFor();
      assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
      assert.equal(await page.locator('html').getAttribute('lang'), 'es-419');
      assert.ok(await header.evaluate(el => el.scrollWidth <= el.clientWidth + 1), theme);
      assert.ok(await page.locator('html').evaluate(el => el.scrollWidth <= el.clientWidth + 1), theme);
      if (!mobile && ['galo', 'la-casa-de-papel-dark'].includes(theme)) {
        for (const width of [1280, 1366]) {
          await page.setViewportSize({ ...viewport, width });
          assert.ok(await header.evaluate(el => {
            const navigation = el.querySelector('.scroll-nav').getBoundingClientRect();
            const actions = el.querySelector('.header-actions').getBoundingClientRect();
            const brand = el.querySelector('.header-brand').getBoundingClientRect();
            return brand.right <= navigation.left + 1 && navigation.right <= actions.left + 1;
          }), `${theme}: overlapping header controls at ${width}px`);
        }
        await page.setViewportSize(viewport);
      }
      if (screenshots) {
        await page.evaluate(async () => { window.scrollTo(0, 0); await document.fonts.ready; });
        await page.screenshot({ path: screenshots + '/' + viewport.width + '-' + theme + '-' + dimension + '.png', animations: 'disabled' });
      }
      const demo = page.locator('#demos');
      const summary = demo.locator('summary');
      assert.equal(await summary.innerText(), es.demos.titles[demoPresentation(theme, dimension)]);
      await summary.press('Enter');
      await demo.getByRole('button', { name: es.demos.next }).press('Enter');
      await demo.getByRole('button', { name: /02.*GEOSOLAR/ }).waitFor();
      await demo.getByRole('button', { name: es.demos.close, exact: true }).press('Escape');
      assert.ok(await summary.evaluate(el => el === document.activeElement));
    }
    await page.goto(base + '/?project=geosolar-platform#projetos');
    const project = page.locator('[data-project-id="geosolar-platform"]');
    await page.waitForFunction(() => document.activeElement?.closest('[data-project-id]')?.dataset.projectId === 'geosolar-platform');
    await project.locator('details summary').press('Enter');
    await project.locator('.dossier-sheet').getByText(/Implementé el controlador REST/).waitFor();
    const filter = page.getByRole('group', { name: es.projetos.filterLabel });
    await filter.getByRole('button', { name: es.projetos.category.games, exact: true }).press('Enter');
    assert.equal(await filter.getByRole('button', { name: es.projetos.category.games, exact: true }).getAttribute('aria-pressed'), 'true');
    await page.getByRole('searchbox', { name: es.projetos.searchLabel }).fill('zzzxqq');
    await page.getByText(es.projetos.noResults).waitFor();
    await page.goto(base + '/#laboratorio');
    await page.getByRole('button', { name: 'Código libre' }).waitFor();
    if (mobile) {
      await page.goto(base + '/?project=geosolar-platform#projetos');
      await project.locator('.project-ask-astra').click();
    } else await page.locator('.astra-fab').click();
    const compact = page.locator('.astra-shell-modal');
    await compact.getByRole('textbox').fill('Cuéntame algo.');
    await compact.getByRole('button', { name: es.chat.enviar }).click();
    await compact.getByText('Respuesta local de prueba.').waitFor();
    await compact.locator('.astra-toolbar a').click();
    await page.waitForURL('**/chat');
    await page.getByText('Respuesta local de prueba.').waitFor();
    await page.locator('.astra-arcade-trigger').click();
    await page.getByRole('heading', { name: 'Elige tu próxima partida' }).waitFor();
    await page.getByRole('button', { name: 'Cerrar arcade', exact: true }).click();
    await page.locator('.astra-full .brand-lockup').click();
    await page.goto(base + '/#contato');
    const contact = page.locator('#contato form');
    await contact.getByRole('button', { name: 'Enviar mensaje', exact: true }).click();
    await contact.getByRole('alert').getByText(/Revisa el nombre/).waitFor();
    if (mobile) await page.getByRole('button', { name: es.navbar.menu, exact: true }).click();
    const localPicker = page.locator('.language-switch:visible');
    await localPicker.getByRole('button', { name: 'Português', exact: true }).press('Enter');
    assert.equal(await page.locator('html').getAttribute('lang'), 'pt-BR');
    await localPicker.getByRole('button', { name: 'English', exact: true }).press('Enter');
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.equal(await page.evaluate(() => localStorage.getItem('i18nextLng')), 'en');
    if (mobile) await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await localPicker.getByRole('button', { name: 'Español', exact: true }).press('Enter');
    assert.equal(await page.locator('html').getAttribute('lang'), 'es-419');
    await page.goto(base + '/portal.html');
    await page.getByRole('heading', { name: es.portal.title }).waitFor();
    assert.equal(await page.title(), es.portal.metadata.title);
    assert.equal(await page.evaluate(() => localStorage.getItem('i18nextLng')), 'es');
    assert.deepEqual(errors, []);
    console.log(viewport.width + 'px: ' + variants.length + ' theme/dimension configurations, gallery, demo focus, Lab, both Astra surfaces, Arcade, contact validation, portal and locale persistence.');
    await page.close();
  }
} finally {
  await browser.close();
}
