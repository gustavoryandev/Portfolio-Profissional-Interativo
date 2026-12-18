import { BEYOND_CURVE } from '../../data/rickDimensions.js';

// PCM of the supplied 30 s excerpt, 44.1 kHz. Left channel RMS in 10 ms
// windows. Leave the low-energy interval before the downbeat free of SFX.
export const score = {
  ignition: 200, thrust: 1010, align: 2620, fracture: 3400, hold: 5500,
  breach: 7430, beyond: 8220, portal: 9820, stable: 10600,
  step: 11410, threshold: 12190, reveal: 13010, clear: 13800,
};
const discovery = {
  duration: score.clear,
  cues: [
    { at: 0, shot: 'detected' },
    { at: score.thrust, shot: 'curve', sound: 'thrust' },
    { at: score.fracture, shot: 'instability' },
    { at: score.breach, shot: 'rupture', sound: 'rupture', gain: .83 },
    { at: score.beyond, shot: 'beyond', gain: 1 },
    { at: score.portal, shot: 'portal', sound: 'portal' },
    { at: score.step, shot: 'transit', sound: 'cross' },
    { at: score.reveal, arrival: true, sound: 'arrival' },
  ],
};

export function flightRoute({ destination, extended, quick }) {
  if (extended && destination === BEYOND_CURVE) return discovery;
  const duration = destination === BEYOND_CURVE ? 2500
    : destination === 'corrupted' ? (quick ? 2700 : 4050)
    : (quick ? 2500 : 3600);
  return {
    duration,
    // The Citadel's welcome starts inside the portal and continues across
    // the landing. Give returning visitors a shorter presentation.
    ...(destination === 'corrupted' && { presentationMs: quick ? 1750 : 2400 }),
    cues: [
      { at: 0, shot: 'transit' },
      { at: duration * .21, shot: 'transit', sound: 'portal' },
      { at: duration * .43, shot: 'transit', sound: 'cross' },
      ...(destination === BEYOND_CURVE ? [{ at: duration * .62, shot: 'portal' }] : []),
      { at: duration * .77, arrival: true, sound: 'arrival',
        shot: destination === 'corrupted' ? 'citadel' : destination === BEYOND_CURVE ? 'mansion' : 'garage' },
    ],
  };
}

// Short trips have no backing track. Keep their sound and camera together
// when a cold image upload or a long frame would skip a whole portal.
export function portalClock(start) {
  let previous = start;
  let elapsed = 0;
  return now => {
    // Bound the extension on persistently overloaded devices. Once the
    // two-second allowance is exhausted, keep pace with wall time.
    const step = Math.min(50, Math.max(0, now - previous));
    elapsed = Math.max(elapsed + step, now - start - 2000);
    previous = Math.max(previous, now);
    return elapsed;
  };
}

export function flightQuality(width, height, device, level = 0) {
  const compact = width < 768 || device.connection?.saveData || device.hardwareConcurrency <= 4;
  const pixels = compact ? [490000, 310000, 208000] : [1080000, 650000, 398000];
  return {
    detail: compact || level > 0 ? 'low' : 'high',
    density: Math.min(compact ? 1.25 : 1.5, device.devicePixelRatio || 1,
      Math.sqrt(pixels[level] / (width * height))),
  };
}

// Use a rolling window to avoid downgrading for a single missed frame on mount.
export function monitorFlightFrames() {
  let level = 0;
  let sample = 0;
  let late = 0;
  let stalled = 0;
  return delta => {
    if (level >= 2) return;
    if (delta > 23) late++;
    if (delta > 75) stalled++;
    if (++sample < 16 && stalled < 3) return;
    const reduce = late >= 6 || stalled >= 3;
    stalled = late = sample = 0;
    if (reduce) return ++level;
  };
}
