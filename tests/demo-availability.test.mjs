import test from 'node:test';
import assert from 'node:assert/strict';
import handler, { framingBlocked } from '../api/demo-availability.js';
import { demoChannels } from '../src/data/demoChannels.js';

test('the two numbered channels use the published apps and keep authentication outside the TV', () => {
  assert.deepEqual(demoChannels.map(p => [p.demoChannel.number, p.demoUrl]), [
    [1, 'https://gustavoryan.vercel.app'], [2, 'https://geo-solar.vercel.app'],
  ]);
});

test('framing checks use enforced policies, the final origin and CSP precedence', () => {
  const child = 'https://geo-solar.vercel.app';
  const parent = 'https://www.gustavoryan.me';
  const blocked = headers => framingBlocked(new Headers(headers), child, parent);
  assert.equal(blocked({}), false);
  assert.equal(blocked({ 'X-Frame-Options': 'SAMEORIGIN' }), true);
  assert.equal(blocked({ 'Content-Security-Policy-Report-Only': "frame-ancestors 'none'" }), false);
  assert.equal(blocked({ 'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'" }), true);
  assert.equal(blocked({ 'X-Frame-Options': 'DENY', 'Content-Security-Policy': `frame-ancestors ${parent}` }), false);
  assert.equal(blocked({ 'Content-Security-Policy': `frame-ancestors ${parent}, frame-ancestors 'self'` }), true);
});

test('the health check follows the portfolio redirect and reports HTTP and policy failures separately', async t => {
  const queue = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const [expected, response] = queue.shift();
    assert.equal(String(url), expected);
    assert.equal(options.method, 'HEAD');
    return response;
  });
  async function check(id) {
    const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(body) { return [this.code, body.status]; } };
    return handler({ method: 'GET', url: `/api/demo-availability?id=${id}`, headers: { host: 'test.example' } }, res);
  }
  assert.deepEqual(await check('unlisted'), [404, 'unknown']);
  queue.push(['https://gustavoryan.vercel.app/?embed=1', Response.redirect('https://www.gustavoryan.me/?embed=1', 308)],
    ['https://www.gustavoryan.me/?embed=1', new Response(null, { headers: { 'X-Frame-Options': 'DENY' } })]);
  assert.deepEqual(await check('portfolio'), [200, 'blocked']);
  queue.push(['https://geo-solar.vercel.app/', new Response(null, { status: 503 })]);
  assert.deepEqual(await check('geosolar-platform'), [200, 'offline']);
  assert.equal(queue.length, 0);
});
