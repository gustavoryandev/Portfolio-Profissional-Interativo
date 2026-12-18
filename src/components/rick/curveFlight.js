import { BEYOND_CURVE } from '../../data/rickDimensions.js';
import { score } from './flightTimeline.js';
import { atmosphere, between } from './finiteCurve.js';
import { amber, green, mix, ease, contour, bloom, membrane, discharge, drop, line } from './flightArt.js';

// Distances along the optical axis. Gates grow by projection as the eye
// approaches their plane. The scenery behind each plane moves more slowly.
export function crossingAt(time, duration, extended) {
  const p = time / duration;
  const open = extended ? ease(120, 940, time) : ease(.012, .19, p);
  const forward = extended ? ease(score.thrust, 2390, time) : ease(.164, .469, p);
  const contact = extended ? ease(1680, 2480, time) : ease(.328, .48, p);
  const exit = extended ? ease(score.portal, score.stable, time) : ease(.586, .724, p);
  const aperture = extended ? ease(score.step - 150, score.threshold, time) : ease(.624, .756, p);
  const through = extended ? ease(score.step, score.reveal, time) : ease(.69, .974, p);
  const steady = extended ? ease(score.threshold, score.clear, time) : ease(.80, 1, p);
  // Approach the barrier, hold through the quiet bar, then break through
  // on the downbeat. Position depends on elapsed time, never frame count.
  const travel = extended
    ? 6.5 * ease(1430, score.hold, time) + .32 * ease(score.hold, score.breach, time)
      + 6.8 * ease(score.breach, score.portal + 450, time) + 1.7 * ease(score.portal, score.reveal, time)
    : 6.4 * ease(.27, .938, p);
  // Ease the apparent size logarithmically. Constant steps in Z used to
  // send the last few visible centimetres of both rims hurtling past.
  return {
    open, contact, exit, aperture, steady, travel,
    entryZ: 6 ** -forward,
    exitZ: 6 ** -through,
  };
}

function plane(width, height, x, y, radius, ratio) {
  const rx = radius * ratio;
  // Only discard the rim once even its deepest trough is outside the frame.
  const farX = Math.max(x, width - x), farY = Math.max(y, height - y);
  return { x, y, rx, ry: radius, covers: Math.hypot(farX, farY * ratio) < rx * .75 };
}

// Arrivals face the Citadel itself. Departures start at the plaza fountain.
// Keep the crowd and peripheral traffic outside the crop, even in reflections.
function landscape(image, dimension, dock = false) {
  if (!image?.naturalWidth || image.hidden) return;
  const [x, y, w, h] = dock ? [.115, .055, .78, .945]
    : dimension === 'corrupted' ? [.676, .245, .324, .69]
    : dimension === BEYOND_CURVE ? [.01, .1, .72, .8] : [0, 0, 1, 1];
  return { image, x: x * image.naturalWidth, y: y * image.naturalHeight,
    w: w * image.naturalWidth, h: h * image.naturalHeight };
}

// Refract a narrow band around the moving edge. Each strip interpolates
// between two displacements, keeping straight lines intact in the centre.
function scenery(ctx, photo, view, gate, zoom, distortion, exiting = false) {
  if (!photo) return;
  const { width, height, clock, low } = view;
  const scale = Math.max(width / photo.w, height / photo.h) * zoom;
  const w = photo.w * scale, h = photo.h * scale;
  const left = (width - w) / 2, top = (height - h) / 2;
  ctx.drawImage(photo.image, photo.x, photo.y, photo.w, photo.h, left, top, w, h);
  if (distortion < .05 || gate.covers || gate.rx < 18) return;

  ctx.save();
  if (!exiting) {
    contour(ctx, { ...gate, rx: gate.rx * 1.24, ry: gate.ry * 1.24 }, clock, .5);
    ctx.clip();
  }
  ctx.globalAlpha *= .58;
  const rows = low ? 12 : 24;
  const margin = gate.rx * (exiting ? 1.1 : 1.32);
  const x0 = Math.max(0, gate.x - margin, left);
  const span = Math.min(width, gate.x + margin, left + w) - x0;
  const y0 = Math.max(0, gate.y - gate.ry * 1.4);
  const dy = (Math.min(height, gate.y + gate.ry * 1.4) - y0) / rows;
  const wave = y => y + Math.min(gate.ry * .04, 5) * distortion *
    Math.cos((y - gate.y) / gate.ry * 7 - clock * 5);
  for (let i = 0; i < rows; i++) {
    const y = y0 + dy * i;
    const v = (y - gate.y) / gate.ry;
    const dx = Math.sin(v * 8 + clock * 6) * distortion * Math.min(7, gate.rx * .044);
    const sy = wave(y), end = wave(y + dy + 1);
    if (sy < top || end > top + h) continue;
    ctx.drawImage(photo.image, photo.x + (x0 - left) / scale, photo.y + (sy - top) / scale,
      span / scale, (end - sy) / scale, x0 + dx, y, span, dy + 1);
  }
  ctx.restore();
}

// A short pulse from the pressed button seeds the tear. It dissipates
// before the approach so no projectile leads the viewer through the gate.
function spark(ctx, launch, view, gate) {
  const { width, height, open } = view;
  if (!launch || open >= .58) return;
  const x = launch.x * width, y = launch.y * height;
  const u = ease(0, .58, open);
  ctx.save();
  ctx.globalAlpha = 1 - u;
  ctx.beginPath();
  ctx.moveTo(mix(x, gate.x, u), mix(y, gate.y, u));
  ctx.quadraticCurveTo(mix(x, gate.x, .6 + .4 * u), gate.y - 38 * (1 - u), gate.x, gate.y);
  line(ctx, '#9eff446b', 10);
  line(ctx, '#e6ff8b', 2);
  bloom(ctx, gate.x, gate.y, 80, '#c2ff63c4');
  ctx.restore();
}

function entrance(ctx, view, images, launch, clouds) {
  const { width, height, f, entryZ, clock, open, contact, low, x, y } = view;
  const distance = 1 - entryZ;
  const swell = 1 + .022 * Math.sin(clock * 7) + .08 * Math.sin(Math.PI * open);
  const radius = f * .38 * open * swell / entryZ;
  const gate = plane(width, height, x, y, radius, .52 + .15 * open + .17 * distance);
  const impact = Math.sin(Math.PI * contact);
  if (!gate.covers) {
    ctx.save();
    // Light the actual portfolio first, then bring the surroundings into
    // focus as the camera starts to leave the page.
    ctx.globalAlpha = ease(.15, 1.28, open + distance);
    if (images.origin) scenery(ctx, images.origin, view, gate, 1 / (1 - .18 * distance), open * (.35 + distance));
    else if (clouds) ctx.drawImage(clouds, 0, 0, width, height);
    ctx.fillStyle = 'rgba(3, 17, 23, ' + (.18 + .32 * open) + ')';
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    spark(ctx, launch, view, gate);
    if (radius < 2) return;
    ctx.save();
    bloom(ctx, x, y, Math.min(f * 1.58, radius * 1.98), '#68ff4369');
    drop(ctx, x, y + radius, .09 * radius, '#86ff4738', 6);
    ctx.restore();
  }
  membrane(ctx, gate, green, clock, low, true, impact);
  if (!gate.covers) discharge(ctx, gate, clock, green, Math.sin(Math.PI * open) + impact);
}

// The film gives way at the eye first. Its moving lip and the interior
// share a clipping contour, so a colour wash never has to conceal a cut.
function crossFilm(ctx, view, images, clouds, lenses, hole) {
  const { clock, low } = view;
  if (hole.ry < 1) return;
  ctx.save();
  if (!hole.covers) {
    contour(ctx, hole, clock);
    ctx.clip();
  }
  between(ctx, view, images, clouds, lenses);
  ctx.restore();
  if (!hole.covers) membrane(ctx, hole, green, clock, low, false, 1);
}

function emergence(ctx, view, images, surface, ink) {
  const { width, height, f, clock, low, steady, exit, exitZ, aperture } = view;
  if (!surface.covers && surface.rx > 1) {
    bloom(ctx, surface.x, surface.y, surface.ry * 1.56, ink.body + '85');
    if (aperture < 1) membrane(ctx, surface, ink, clock, low, true, 0);
    discharge(ctx, surface, clock, ink, Math.sin(Math.PI * exit));
  }
  const gate = aperture === 1 ? surface
    : plane(width, height, surface.x, surface.y, surface.ry * aperture, surface.rx / surface.ry);
  if (gate.rx < 1) return;
  const impact = Math.sin(Math.PI * (1 - exitZ)) * .85;
  ctx.save();
  if (!gate.covers) {
    contour(ctx, gate, clock);
    ctx.clip();
  }
  // If the scene failed to load, keep the destination covered until
  // the real page is ready, so the old dimension cannot flash through.
  if (!images.destination) {
    ctx.fillStyle = ink.deep;
    ctx.fillRect(0, 0, width, height);
    bloom(ctx, gate.x, gate.y, f * (1 + steady), ink.body);
  }
  const zoom = 1 + .067 * ease(1, .52, exitZ) + .043 * steady;
  scenery(ctx, images.destination, view, gate, zoom, (1 - steady) * (.24 + .6 * impact), true);
  ctx.restore();
  if (!gate.covers) {
    membrane(ctx, gate, ink, clock, low, false, impact);
  }
  if (steady > 0 && steady < 1) {
    ctx.save();
    ctx.globalAlpha = Math.sin(steady * Math.PI) * (1 - steady);
    bloom(ctx, width * .5, height * .48, f, ink.body + '60');
    for (let i = 0; i < (low ? 22 : 41); i++) {
      const a = 2.4 * i + steady * .35;
      const r = (.14 + .06 * (i % 7) + steady * .51) * f;
      drop(ctx, gate.x + r * Math.cos(a), gate.y + r * Math.sin(a), 1 + i % 4, ink.spark, 1.7, a);
    }
    ctx.restore();
  }
}

export function createFlightRenderer(trip, pictures = {}) {
  const { destination, origin, launch } = trip;
  const extended = trip.extended && destination === BEYOND_CURVE;
  const dock = destination === 'corrupted';
  const exitInk = destination === BEYOND_CURVE || (origin === BEYOND_CURVE && dock) ? amber : green;
  const clouds = atmosphere();
  const cache = {};
  return (ctx, width, height, time, duration, low) => {
    const images = {
      origin: landscape(pictures.origin, origin),
      destination: landscape(pictures.destination, destination, dock),
    };
    const pose = crossingAt(time, duration, extended);
    const { contact, travel, exit, exitZ, steady } = pose;
    const clock = time * .001;
    const f = Math.min(height * .9, width * 1.16);
    const bend = contact * (1 - steady);
    const x = width * .5 + f * (.07 * Math.sin(travel * .84) * bend + .05 * pose.entryZ * (1 - contact));
    const y = height * (.46 + .04 * steady) + f * .04 * Math.cos(travel * 1.19) * bend;
    const view = { ...pose, width, height, x, y, f, time, clock, low, extended };
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Clear to the live portfolio, including on the first frame of a replay.
    if (pose.open + 1 - pose.entryZ < 1.28) {
      ctx.globalCompositeOperation = 'copy';
      ctx.fillStyle = 'transparent';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
    }
    const diagonal = Math.hypot(width, height);
    const hole = plane(width, height, x, y, diagonal * contact ** 1.45 * .92, .89);
    if (!hole.covers) entrance(ctx, view, images, launch, clouds);
    const radius = f * .36 * exit / exitZ + Math.max(0, diagonal - f * 2.2) * steady;
    const gate = plane(width, height, x, y, radius, .69 + .28 * (1 - exitZ));
    if (!gate.covers) crossFilm(ctx, view, images, clouds, cache, hole);
    if (exit > 0) emergence(ctx, view, images, gate, exitInk);
    ctx.restore();
  };
}
