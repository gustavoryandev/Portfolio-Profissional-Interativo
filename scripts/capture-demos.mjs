// Run with Node and an installed Chrome, or set CHROMIUM_PATH to a Chromium binary.
import { createServer } from 'node:http';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { captureFor, demoChannels, demoSandbox, frameUrl } from '../src/data/demoChannels.js';

const server = createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><title>Demo compatibility check</title>');
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });
  for (const project of demoChannels) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1,
      reducedMotion: 'reduce', locale: 'pt-BR',
    });
    try {
      const response = await page.goto(project.demoUrl, { waitUntil: 'domcontentloaded' });
      if (!response?.ok()) throw new Error(`${project.id}: HTTP ${response?.status()}`);
      const heading = page.getByRole('heading', { level: 1 }).first();
      await heading.waitFor();
      const headingText = await heading.innerText();
      await page.evaluate(async () => {
        await document.fonts.ready;
        const visible = [...document.images].filter(img => img.getBoundingClientRect().top < innerHeight && img.offsetWidth);
        await Promise.allSettled(visible.map(img => img.decode()));
      });
      const target = new URL(`../public${captureFor(project)}`, import.meta.url);
      const bytes = await page.screenshot({ animations: 'disabled', type: 'jpeg', quality: 86 });
      await mkdir(new URL('.', target), { recursive: true });
      await writeFile(target, bytes);
      console.log(`${project.id} · HTTP ${response.status()} · ${response.url()} · ${headingText.replace(/\s+/g, ' ')} · ${fileURLToPath(target)}`);
      if (project.demoChannel.embeddable) {
        await page.goto(`http://127.0.0.1:${server.address().port}/`);
        await page.evaluate(({ src, sandbox }) => {
          const frame = document.createElement('iframe');
          frame.setAttribute('sandbox', sandbox);
          frame.setAttribute('allow', "autoplay 'none'");
          frame.width = '1100';
          frame.height = '720';
          frame.src = src;
          document.body.append(frame);
        }, { src: frameUrl(project), sandbox: demoSandbox });
        const frame = page.frameLocator('iframe');
        await frame.getByRole('heading', { level: 1 }).first().waitFor();
        await frame.locator('a[href]:visible, button:visible').first().focus();
        console.log(`${project.id} · embedded heading and keyboard focus verified`);
      }
    } catch (error) {
      console.error(`${project.id} · ${error.message}`);
      process.exitCode = 1;
    } finally {
      await page.close();
    }
  }
} finally {
  await browser?.close();
  server.close();
}
