import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flightQuality, flightRoute, monitorFlightFrames, score } from '../src/components/rick/flightTimeline.js';
import { crossingAt } from '../src/components/rick/curveFlight.js';

test('the Curve, the breach and the final threshold keep their musical cues', () => {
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
    if (destination === 'beyond-curve') assert.equal(duration, 2500);
    else {
      const first = flightRoute({ destination, quick: false });
      assert.ok(duration >= 2500 && duration < first.duration);
      assert.ok(first.duration >= 3600);
    }
    assert.deepEqual(cues.map(c => c.sound).filter(Boolean), ['portal', 'cross', 'arrival']);
    assert.equal(cues.filter(c => c.arrival).length, 1);
  }
});

test('the golden membrane closes the view until the musical step into Beyond', () => {
  const pose = time => crossingAt(time, score.clear, true);
  assert.equal(pose(score.portal).exit, 0);
  assert.equal(pose(score.stable).exit, 1);
  assert.equal(pose(score.stable).aperture, 0);
  assert.ok(pose(score.step).aperture > 0);
  assert.equal(pose(score.threshold).aperture, 1);
  assert.ok(pose(score.threshold).exitZ > pose(score.reveal).exitZ);
});

test('the eye crosses two planes in order and sees the destination before arrival', () => {
  for (const destination of ['lab', 'corrupted', 'beyond-curve']) {
    for (const quick of [true, false]) {
      const extended = destination === 'beyond-curve' && !quick;
      const { cues, duration } = flightRoute({ destination, quick, extended });
      const pose = time => crossingAt(time, duration, extended);
      let previous = pose(0);
      assert.equal(previous.open, 0);
      let inside = 0;
      for (let i = 1; i <= 200; i++) {
        const next = pose(duration * i / 200);
        assert.ok(next.entryZ > 0 && next.entryZ <= previous.entryZ);
        assert.ok(next.exitZ > 0 && next.exitZ <= previous.exitZ);
        assert.ok(next.travel >= previous.travel);
        assert.ok(next.aperture >= previous.aperture && next.aperture <= next.exit);
        if (next.contact === 1 && next.exit === 0) inside++;
        if (next.exit > 0) assert.equal(next.contact, 1);
        previous = next;
      }
      assert.ok(inside >= 20);
      assert.equal(previous.steady, 1);
      const arrival = cues.find(cue => cue.arrival).at;
      assert.equal(pose(arrival - 50).exit, 1);
      assert.ok(pose(arrival - 50).aperture > .98);
      if (destination === 'beyond-curve') {
        const portal = cues.find(cue => cue.shot === 'portal');
        assert.equal(pose(portal.at).contact, 1);
      }
    }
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
