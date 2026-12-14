// Run with a local Vite server. External iframes, availability and NDJSON
// streams are controlled fixtures, including the interval before a first byte.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { assistantPersonaId } from '../../src/data/assistantPersonas.js';
import { demoPresentation } from '../../src/data/demoPresentation.js';
import pt from '../../src/i18n/pt.json' with { type: 'json' };
import en from '../../src/i18n/en.json' with { type: 'json' };
import es from '../../src/i18n/es.json' with { type: 'json' };

const base = process.argv[2] ?? 'http://127.0.0.1:5173';
const shots = process.env.RICK_SIGNAL_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });
const variants = [['lab', 'pt', pt], ['corrupted', 'en', en], ['beyond-curve', 'es', es]];

async function exercise(viewport, dimension, language, strings) {
  const mobile = viewport.width < 768;
  const page = await browser.newPage({ viewport, locale: language, isMobile: mobile, hasTouch: mobile });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const shot = async name => {
    if (shots) await page.screenshot({ path: `${shots}/${dimension}-${viewport.width}-${name}.png` });
  };
  let available = true;
  let frames = 0;
  const releaseFrame = Promise.withResolvers();
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/chat') return route.fulfill({ json: { liveContext: {}, models: [] } });
    if (url.pathname === '/api/demo-availability') {
      return route.fulfill({ json: { status: available ? 'ok' : 'blocked' } });
    }
    if (url.origin === base) return route.continue();
    if (route.request().resourceType() !== 'document') return route.fulfill({ status: 204 });
    frames++;
    if (frames === 1) await releaseFrame.promise;
    return route.fulfill({ contentType: 'text/html', body: '<button onclick="this.textContent=42">Run</button>' });
  });
  await page.addInitScript(({ dimension, language }) => {
    localStorage.setItem('theme', 'rick-morty');
    localStorage.setItem('rick-morty-dimension', dimension);
    localStorage.setItem('rick-morty-beyond-unlocked', '1');
    localStorage.setItem('i18nextLng', language);
    sessionStorage.setItem('rick-garage-intro-seen', '1');
    const fetch = window.fetch;
    window.fetch = (url, options) => {
      if (url !== '/api/chat' || !JSON.parse(options.body).stream) return fetch(url, options);
      return Promise.resolve(new Response(new ReadableStream({
        start(controller) {
          window.deliver = event => controller.enqueue(new TextEncoder().encode(JSON.stringify(event) + '\n'));
        },
      }), { headers: { 'Content-Type': 'application/x-ndjson' } }));
    };
  }, { dimension, language });

  await page.goto(base + '/#demos');
  const center = page.locator('#demos');
  const summary = center.locator('summary');
  const receiver = center.locator('.tv-receiver');
  const control = name => center.getByRole('button', { name, exact: true });
  await summary.press('Enter');
  await center.locator('.tv-receiver[data-active="true"]').waitFor();
  assert.equal(await center.getAttribute('data-presentation'), demoPresentation('rick-morty', dimension));
  assert.equal(await receiver.evaluate(el => getComputedStyle(el).pointerEvents), 'none');
  assert.equal(await receiver.locator('.tv-shutter').evaluate(el => getComputedStyle(el).animationName),
    { lab: 'tv-electron-gun', corrupted: 'tv-split', 'beyond-curve': 'tv-iris' }[dimension]);
  await center.locator('img').evaluate(el => el.decode());
  if (shots) {
    await receiver.evaluate(el => {
      for (const animation of el.getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime = 180;
      }
    });
    await shot('capture');
  }
  await control(strings.demos.next).click();
  await center.getByRole('button', { name: /02.*GEOSOLAR/ }).waitFor();
  await control(strings.demos.live).click();
  await center.locator('[data-signal="tuning"]').waitFor();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await center.locator('[data-active="false"]').waitFor({ state: 'attached' });
  assert.equal(await receiver.evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
  await center.evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await center.locator('.tv-receiver[data-active="true"]').waitFor();
  await shot('loading');
  releaseFrame.resolve();
  await center.locator('[data-signal="live"]').waitFor();
  const button = center.frameLocator('iframe').getByRole('button');
  await button.click();
  assert.equal(await button.textContent(), '42');
  assert.equal(frames, 1);
  await control(strings.demos.skipFrame).press('Enter');
  assert.ok(await center.getByRole('link', { name: strings.demos.external }).evaluate(el => el === document.activeElement));
  available = false;
  await control(strings.demos.previous).click();
  await center.getByText(strings.demos.blocked).waitFor();
  await center.locator('[data-signal="lost"]').waitFor();
  assert.equal(await center.locator('iframe').count(), 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await control(strings.demos.next).click();
  assert.equal(await receiver.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  assert.ok(await center.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  await control(strings.demos.close).press('Escape');
  assert.ok(await summary.evaluate(el => el === document.activeElement && !el.parentElement.open));
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  await page.goto(base + '/?project=geosolar-platform#projetos');
  const project = page.locator('[data-project-id="geosolar-platform"]');
  await page.waitForFunction(() => document.activeElement?.closest('[data-project-id]')?.dataset.projectId === 'geosolar-platform');
  await project.locator('details summary').press('Enter');
  await project.locator('.dossier-sheet').waitFor();
  await project.locator('details summary').press('Enter');
  const search = page.getByRole('searchbox', { name: strings.projetos.searchLabel });
  await search.fill('GEOSOLAR');
  await page.locator('[data-projects-track]').press('ArrowRight');
  const preview = project.locator('.project-preview-trigger');
  await preview.press('Enter');
  await page.locator('.project-image-modal[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.project-image-modal').waitFor({ state: 'detached' });
  assert.ok(await preview.evaluate(el => el === document.activeElement));
  if (mobile) await project.locator('.project-ask-astra').tap();
  else await page.locator('.astra-fab').click();

  const author = surface => assistantPersonaId({ theme: 'rick-morty', dimension, surface });
  for (const surface of ['compact', 'full']) {
    if (surface === 'full') {
      await page.locator('.astra-toolbar a').click();
      if (!mobile) {
        await page.locator('.astra-entrance .rick-relay').waitFor();
        if (shots) await page.waitForTimeout(1050);
        await shot('entrance');
        await page.keyboard.press('Escape');
      }
      await page.locator('.astra-full .chat-msg-in .avatar-astra [data-astra-character="' + author('compact') + '"]').waitFor();
    }
    const chat = page.locator('.astra-' + surface);
    const signal = chat.locator('.dimension-astra-signal');
    const portrait = signal.locator('.assistant-portrait');
    await signal.locator('.assistant-portrait[data-active="true"]').waitFor();
    assert.equal(await portrait.getAttribute('data-persona'), author(surface));
    assert.equal(await portrait.locator('image').getAttribute('href'), '/rick-assets/avatar-' + author(surface) + '.webp');
    assert.equal(await portrait.locator('.portrait-initial').count(), 0);
    assert.equal(await portrait.locator('.portrait-lids').evaluate(el => getComputedStyle(el).animationName), 'relay-blink');
    const input = chat.locator('#chat-input');
    await input.fill('Gustavo?');
    assert.equal(await signal.getAttribute('data-relay'), 'listening');
    await input.press('Enter');
    await chat.locator('[data-relay="processing"]').waitFor();
    await page.waitForFunction(() => Boolean(window.deliver));
    await page.evaluate(() => window.deliver({ type: 'delta', text: 'Local ' }));
    await chat.locator('[data-relay="speaking"]').waitFor();
    assert.equal(await signal.locator('.relay-scope').evaluate(el => getComputedStyle(el).animationName), 'relay-voice');
    if (shots) await page.waitForTimeout(450);
    await shot(surface);
    if (surface === 'full' && !mobile) {
      await chat.locator('.language-switch button[aria-pressed="false"]').first().click();
      assert.equal(await chat.locator('[data-streaming-reply] .avatar-astra img').getAttribute('data-astra-character'), author(surface));
      await chat.locator('.chat-form button[type="button"]').click();
    } else {
      await page.evaluate(() => { window.deliver({ type: 'delta', text: '42' }); window.deliver({ type: 'done' }); });
      await chat.locator('.chat-msg-in').getByText('Local 42', { exact: true }).first().waitFor();
    }
    await page.evaluate(() => { delete window.deliver; });
    await chat.locator('[data-streaming-reply]').waitFor({ state: 'detached' });
    assert.equal(await chat.locator('.chat-msg-in .avatar-astra img').last().getAttribute('data-astra-character'), author(surface));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await chat.locator('.dimension-astra-signal[data-active="false"]').waitFor();
    assert.equal(await signal.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
  assert.deepEqual(errors, []);
  console.log(viewport.width, dimension, language, 'TV, iframe, fallback, dossier, both Astra surfaces, NDJSON, reduced motion');
  await page.close();
}

async function verifyScope(theme) {
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, reducedMotion: 'reduce' });
  await page.addInitScript(theme => {
    localStorage.setItem('theme', theme);
    localStorage.setItem('rick-morty-effects-paused', '1');
  }, theme);
  await page.route('**/api/chat', route => route.fulfill({ json: { liveContext: {} } }));
  await page.goto(base + '/#demos');
  await page.locator('#demos summary').press('Enter');
  const screen = page.locator('#demos .rick-tv-screen');
  await screen.waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
  assert.ok(await screen.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  if (theme === 'rick-morty') {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await screen.locator('.tv-receiver').evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    assert.equal(await page.locator('.dimension-astra-signal').getAttribute('data-active'), 'false');
  } else {
    assert.equal(await page.locator('.tv-receiver, .rick-relay, .tv-dial').count(), 0);
  }
  await page.close();
}

try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    for (const variant of variants) await exercise(viewport, ...variant);
  }
  for (const theme of ['dark', 'galo', 'la-casa-de-papel-dark', 'rick-morty']) await verifyScope(theme);
  console.log('320px: isolation across themes and manual pause');
} finally { await browser.close(); }
