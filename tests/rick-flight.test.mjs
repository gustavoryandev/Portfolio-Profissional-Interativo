import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flightQuality, flightRoute, monitorFlightFrames, score } from '../src/components/rick/flightTimeline.js';

test('spaceflight, the breach and the first-person crossing have separate musical cues', () => {
  const { cues, duration } = flightRoute({ destination: 'beyond-curve', extended: true });
  assert.deepEqual(cues.map(({ at, shot }) => [at, shot ?? 'arrival']), [
    [0, 'detected'], [1010, 'curve'], [3400, 'instability'], [7430, 'rupture'],
    [8220, 'beyond'], [9820, 'portal'], [11410, 'transit'], [13010, 'arrival'],
  ]);
  assert.equal(duration, 13800);
  assert.ok(duration > score.reveal && duration < 30000);
  assert.ok(score.beyond < score.portal && score.stable < score.step);
  assert.deepEqual(cues.filter(c => c.sound === 'thrust').map(c => c.at), [score.thrust]);
});

test('repeat trips cross on foot, reach one destination and never start an engine', () => {
  for (const destination of ['lab', 'corrupted', 'beyond-curve']) {
    const { cues, duration } = flightRoute({ destination, quick: true });
    if (destination === 'beyond-curve') assert.equal(duration, 1280);
    else {
      const first = flightRoute({ destination, quick: false });
      assert.ok(duration >= 2500 && duration < first.duration);
      assert.ok(first.duration >= 3600);
    }
    assert.deepEqual(cues.map(c => c.sound).filter(Boolean), ['portal', 'cross', 'arrival']);
    assert.equal(cues.filter(c => c.arrival).length, 1);
  }
});

test('only sustained slow frames lower resolution, with bounded backing stores for mobile', () => {
  const monitor = monitorFlightFrames();
  const sample = slow => Array.from({length: 16}, (_, i) => monitor(i < slow ? 36 : 16)).at(-1);
  assert.equal(sample(1), undefined);
  assert.equal(sample(8), 1);
  assert.equal(sample(12), 2);
  assert.equal(sample(16), undefined);
  const cold = monitorFlightFrames();
  assert.deepEqual([120, 17, 100, 93].map(cold), [undefined, undefined, undefined, 1]);
  const mobile = flightQuality(390, 844, { devicePixelRatio: 3 }, 2);
  assert.equal(mobile.detail, 'low');
  assert.ok(390 * 844 * mobile.density ** 2 <= 252001);
});
