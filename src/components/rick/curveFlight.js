import { BEYOND_CURVE } from '../../data/rickDimensions.js';
import { score } from './flightTimeline.js';
import { barrier, shockwave, worlds } from './finiteCurve.js';
import { TAU, mix, clamp, ease, noise, oval, line, disc, bloom, streaks, skiff, deepSky, texture } from './flightArt.js';

const tint = (color, alpha) => `rgba(${color.join(',')},${alpha})`;

function ringPoints(samples, at, depth, focal, x, y, clock, strength) {
  const radius = focal / (1 + depth * .72);
  const offset = radius * .18;
  const bendX = x + Math.sin(at * .47 + clock * .62) * offset;
  const bendY = y + Math.cos(at * .39 - clock * .75) * offset;
  const rotation = at * .51 - clock * 1.85;
  return Array.from({ length: samples }, (_, i) => {
    const angle = i * TAU / samples + rotation;
    const swell = 1 + strength * (Math.sin(i * TAU * 3 / samples + at * .7 + clock * 5) * .085
      + Math.cos(i * TAU * 5 / samples - at * 1.04 - clock * 7) * .045);
    return [bendX + Math.cos(angle) * radius * swell * 1.19, bendY + Math.sin(angle) * radius * swell * .85];
  });
}

function trace(ctx, points) {
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
}

function traceRidge(ctx, points) {
  const last = points.at(-1);
  ctx.moveTo((last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2);
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i];
    const [nextX, nextY] = points[(i + 1) % points.length];
    ctx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
  }
  ctx.closePath();
}

function labTunnel(ctx, camera, lowQuality) {
  const { x, y, focal, clock, distance, visible } = camera;
  const hue = [100, 237, 48], highlight = [227, 255, 156];
  const samples = lowQuality ? 24 : 36;
  const depthCount = lowQuality ? 10 : 16;
  const step = lowQuality ? .76 : .61;
  const baseIndex = Math.floor(distance / step);
  const rings = [];
  for (let i = depthCount; i >= 0; i--) {
    const at = (baseIndex + i) * step;
    const depth = at - distance + .025;
    if (depth < 0) continue;
    rings.push({ points: ringPoints(samples, at, depth, focal, x, y, clock, 1.38), depth });
  }
  if (!rings.length) return;
  // Broad, softly lit ribbons spiral between the fine ridges.
  if (rings.length > 2) {
    const veil = ctx.createRadialGradient(x, y, 0, x, y, focal * 1.1);
    veil.addColorStop(0, tint(highlight, .03 * visible));
    veil.addColorStop(.33, tint(highlight, .19 * visible));
    veil.addColorStop(.69, tint(hue, .16 * visible));
    veil.addColorStop(1, tint(hue, 0));
    ctx.fillStyle = veil;
    for (let band = 0; band < samples; band += lowQuality ? 7 : 8) {
      const edge = rings.map((ring, i) => ring.points[(band + i * 2) % samples]);
      const returnEdge = rings.map((ring, i) => ring.points[(band + i * 2 + 2 + Math.floor(i / 5)) % samples]).reverse();
      ctx.beginPath();
      traceRidge(ctx, [...edge, ...returnEdge]);
      ctx.fill();
    }
  }
  // Longitudinal lines share the same projected rings and turn with the tunnel.
  // Connecting alternating bands leaves open space for the vanishing point.
  for (let band = 0; band < samples; band += 4) {
    ctx.beginPath();
    trace(ctx, rings.map(ring => ring.points[band]));
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = tint(hue, .16 * visible);
    ctx.stroke();
    ctx.lineWidth = .7;
    ctx.strokeStyle = tint(highlight, .28 * visible);
    ctx.stroke();
  }
  for (const { points, depth } of rings) {
    const near = 1 / (1 + depth * .28);
    const opacity = near * visible;
    ctx.beginPath();
    traceRidge(ctx, points);
    ctx.lineWidth = 7 + near * 12;
    ctx.strokeStyle = tint(hue, opacity * .075);
    ctx.stroke();
    ctx.lineWidth = 3 + near * 4;
    ctx.strokeStyle = tint(hue, opacity * .18);
    ctx.stroke();
    ctx.lineWidth = .7 + near * 1.45;
    ctx.strokeStyle = tint(hue, opacity * .51);
    ctx.stroke();
    // Short currents move along each ridge independently of the shell.
    const run = Math.floor((clock * -24 + depth * 2 + samples * 10) % samples + samples) % samples;
    ctx.beginPath();
    for (let index = run; index < run + Math.round(samples * .27); index++) {
      const point = points[index % samples];
      if (index === run) ctx.moveTo(...point);
      else ctx.lineTo(...point);
    }
    ctx.lineWidth = .7 + near * 1.7;
    ctx.strokeStyle = tint(highlight, opacity * .82);
    ctx.stroke();
  }
}

// A rigid traffic lane made of independent docking gantries. Staggering
// their markers makes the two directions of approach readable.
function approachDock(ctx, { x, y, f, travel, low }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(.23 * Math.sin(travel * .45));
  for (let i = low ? 8 : 13; i >= 0; i--) {
    const depth = i - travel % 1;
    const r = f / (1.25 + depth * .69);
    const dx = .13 * f * Math.sin(depth * .28);
    ctx.save();
    ctx.translate(dx, 0);
    ctx.globalAlpha *= clamp(1 - depth * .076);
    for (let j = 0; j < 6; j++) {
      ctx.rotate(TAU / 6);
      ctx.beginPath();
      ctx.moveTo(-.51 * r, .82 * r);
      ctx.lineTo(-.36 * r, .72 * r);
      ctx.lineTo(.36 * r, .72 * r);
      ctx.lineTo(.51 * r, .82 * r);
      line(ctx, '#0c2c42', .093 * r);
      line(ctx, '#3d9fba', .024 * r);
      line(ctx, '#a8ffff', .006 * r);
      ctx.fillStyle = j % 3 === 1 ? '#ffb548' : '#63ece5';
      ctx.fillRect(-.26 * r, .79 * r, .52 * r, .013 * r);
      ctx.fillRect(.28 * r, .779 * r, .035 * r, .034 * r);
    }
    ctx.restore();
  }
  ctx.restore();
}

// Green fluid folds back on itself. The gold aperture assembles in opposing
// concentric sectors and stays perfectly true even during the final dive.
function aperture(ctx, x, y, radius, t, gold, low) {
  if (radius < 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  if (gold) {
    for (let j = 0; j < 5; j++) {
      const r = .83 + j * .066;
      oval(ctx, 0, 0, r);
      line(ctx, j === 2 ? '#ffc53991' : '#e882113c', .115);
      line(ctx, j === 2 ? '#fffdd3' : '#ffda6d', j === 2 ? .03 : .007);
      ctx.beginPath();
      const sectors = j === 4 ? 36 : 9;
      for (let i = 0; i < sectors; i++) {
        const a = (i + .06) * TAU / sectors + t * (j % 2 ? .00072 : -.00048);
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.arc(0, 0, r, a, a + (i % 3 === 0 ? .57 : .23) * TAU / sectors);
      }
      line(ctx, j === 4 ? '#fffcca' : '#fff6ae', .023);
    }
    for (let j = 0; j < 4; j++) {
      ctx.rotate(Math.PI / 2);
      bloom(ctx, 1, 0, .29, '#ffe579da');
      disc(ctx, 1, 0, .027, '#fffde4');
    }
  } else {
    for (let j = 0; j < (low ? 4 : 7); j++) {
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const a = TAU * i / 96;
        const r = .86 + j * .045 + .065 * Math.sin(5 * a + t * .007) +
          .048 * Math.cos(a * 9 - t * .012 + j) + .027 * Math.sin(21 * a + t * .005 + j * .49);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      line(ctx, '#88f70e4e', .14);
      line(ctx, j % 2 ? '#b8fa3b' : '#f3ffd8', j % 3 ? .017 : .036);
    }
    for (let i = 0; i < 35; i++) {
      const a = i * 2.4 - t * .003, z = (noise(i) + t * .0013) % 1;
      const r = 1.44 - z * .68;
      disc(ctx, Math.cos(a) * r, Math.sin(a) * r, .026 * Math.sin(z * Math.PI), '#dafe66');
    }
  }
  ctx.restore();
}

function launchGate(ctx, trip, view, p) {
  if (p > .55) return;
  const { x, y, f, t, width, height, low } = view;
  const pull = ease(0, .21, p);
  const open = ease(.14, .5, p);
  const px = mix(width * (trip.launch?.x ?? .5), x, pull);
  const py = mix(height * (trip.launch?.y ?? .42), y, pull);
  const gold = trip.destination === BEYOND_CURVE || (trip.origin === BEYOND_CURVE && trip.destination === 'corrupted');
  const r = (.029 + .19 * pull + open ** 2) * f;
  ctx.save();
  ctx.globalAlpha = 1 - ease(.42, .55, p);
  ctx.translate(px, py);
  ctx.scale(.095 + .9 * ease(.09, .32, p), 1);
  bloom(ctx, 0, 0, r * 1.5, gold ? '#ffb826ae' : '#93ff3abf');
  aperture(ctx, 0, 0, r, t, gold, low);
  ctx.restore();
}

// The ship belongs only to the space sequence. It breaks the wall at the
// downbeat and disappears into the breach before the change of viewpoint.
function spaceFlight(ctx, view, sprites) {
  const { x, y, width, height, f, t, low } = view;
  const thrust = ease(score.ignition, score.thrust, t);
  const hold = ease(score.hold - 580, score.hold + 430, t);
  const burst = ease(score.breach, score.beyond, t);
  const velocity = thrust * (1 - hold) + Math.sin(burst * Math.PI);
  const travel = 18 * ease(0, score.hold + 250, t) + 8 * burst;
  if (hold && burst < 1) {
    ctx.fillStyle = `rgba(3,3,12,${hold * (1 - burst) * .81})`;
    ctx.fillRect(0, 0, width, height);
  }
  streaks(ctx, x, y, f, travel, velocity, low, '#fff2b0');
  barrier(ctx, view, sprites);
  const curve = ease(score.thrust, score.hold, t);
  const bank = Math.sin(t * .00191) * (1 - hold);
  const span = Math.min(width * .32, f * .25) * (1 - .48 * curve + .3 * hold) * (1 - burst);
  const sweep = Math.min(width * .19, f * .24);
  const altitude = height * (.7 - .073 * curve + .05 * hold);
  skiff(ctx, x - bank * sweep, mix(altitude, y, burst), span, bank * .32, velocity, t, '#ffc34d');
  shockwave(ctx, x, y, f, t);
}

// The far side has a horizon again. A crescent rises over several layers
// of rock, giving the viewer a fixed place from which to take the next step.
function farSide(ctx, view) {
  const { width, height, f, t } = view;
  const settle = ease(score.beyond - 280, score.portal, t);
  const walk = ease(score.step, score.reveal, t);
  ctx.save();
  ctx.globalAlpha = ease(score.beyond - 280, score.beyond + 240, t);
  const px = width * (.19 - .08 * walk);
  const py = height * (.22 + .08 * (1 - settle));
  const r = f * .18;
  bloom(ctx, px, py, r * 1.95, '#92ffc394');
  disc(ctx, px, py, r, '#91edd8');
  disc(ctx, px - .079 * r, py + .08 * r, r * .99, '#10132e');
  const horizon = height * .63;
  const haze = ctx.createLinearGradient(0, horizon - height * .52, 0, height);
  haze.addColorStop(0, '#a752ff00');
  haze.addColorStop(.44, '#9350bc5d');
  haze.addColorStop(.57, '#ffb57cbb');
  haze.addColorStop(.66, '#201948');
  haze.addColorStop(1, '#040313');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 3; i++) {
    const d = (1 - settle) * (i + 1) * .041;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let k = -2; k <= 72; k++) {
      const u = k / 70;
      const v = .63 + .066 * i + d - Math.abs(u - .5) * (.13 + .09 * i);
      const high = Math.abs(Math.sin(12 * u + i * 3.2)) ** 4 * .097;
      ctx.lineTo(width * (u + (u - .5) * walk * .62),
        height * (v - high * noise(k + i * 79) + walk * .13 * i));
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = ['#5438699c', '#302052dc', '#0b0b22'][i];
    ctx.fill();
  }
  ctx.restore();
}

// A vertical cut in the landscape opens onto the real destination below the
// canvas. Two small shifts in eye height precede the step across the rim.
function walkThrough(ctx, view) {
  const { x, width, height, t, low } = view;
  const first = ease(score.portal, score.stable, t);
  const stride = ease(score.step, score.reveal, t);
  const through = ease(score.threshold, score.clear, t);
  const lift = Math.sin(stride * Math.PI * 2);
  const px = x + width * (.074 * (1 - stride) - .018 * lift);
  const py = height * (.42 + .022 * Math.abs(lift) + .042 * stride);
  const base = Math.min(width * .34, height * .255);
  const radius = base * first / (1 - .87 * stride);
  if (radius < 1) return;
  const ratio = .026 + .71 * ease(score.portal + 130, score.stable + 120, t);
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(ratio, 1);
  ctx.rotate(.03 * lift);
  ctx.globalCompositeOperation = 'destination-out';
  disc(ctx, 0, 0, radius * .96, '#000');
  ctx.globalCompositeOperation = 'source-over';
  const film = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  film.addColorStop(0, '#ffdc5744');
  film.addColorStop(.68, '#f4a213a3');
  film.addColorStop(.94, '#fff6a3fe');
  film.addColorStop(1, '#f7b418c7');
  ctx.globalAlpha = 1 - through;
  disc(ctx, 0, 0, radius, film);
  aperture(ctx, 0, 0, radius, t, true, low);
  ctx.restore();
  if (through > 0) {
    ctx.save();
    ctx.globalAlpha = Math.sin(through * Math.PI) * .72;
    streaks(ctx, px, py, Math.hypot(width, height), through * 4, .53, low, '#ffe781');
    ctx.restore();
  }
}

function shortFlight(ctx, trip, view, p) {
  const { f, x, y, t, low } = view;
  const gold = trip.destination === BEYOND_CURVE;
  const dock = trip.destination === 'corrupted';
  const hue = gold ? '#ffd253' : dock ? '#6df7fc' : '#beff59';
  const speed = ease(.18, .6, p) * (1 - ease(.63, .93, p));
  const travel = 13 * ease(.25, .97, p);
  // Keep the fluid edge from cycling faster than the camera approaches.
  launchGate(ctx, trip, gold ? view : { ...view, t: p * 1720 }, p);
  if (p < .19) return;
  ctx.save();
  ctx.globalAlpha = ease(.19, .47, p) * (1 - ease(.77, 1, p));
  if (dock) approachDock(ctx, { ...view, travel });
  else if (!gold) labTunnel(ctx, { x, y, focal: f, clock: p, distance: travel, visible: 1 }, low);
  else aperture(ctx, x, y, f * (.12 + .22 * p + .6 * ease(.74, 1, p)), t, true, low);
  streaks(ctx, x, y, f, travel, speed, low, hue);
  ctx.restore();
}

// Erase the foreground outward, exposing the actual responsive picture below.
function reveal(ctx, { x, y, width, height }, amount) {
  if (amount <= 0) return;
  const r = Math.hypot(width, height) * (.02 + amount ** 1.27 * .89);
  const iris = ctx.createRadialGradient(x, y, r * .67, x, y, r);
  iris.addColorStop(0, '#000');
  iris.addColorStop(.88, '#000b');
  iris.addColorStop(1, '#0000');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = iris;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
}

export function createFlightRenderer(trip) {
  const sky = texture(512, deepSky);
  const sprites = trip.extended ? worlds() : null;
  return (ctx, width, height, t, duration, low) => {
    const p = clamp(t / duration);
    const landing = trip.extended ? ease(score.reveal, score.clear, t) : ease(.77, 1, p);
    const f = Math.min(Math.hypot(width, height) * .61, Math.min(width, height) * 1.33);
    const bank = trip.extended ? Math.sin(7 * p) * (1 - ease(.28, .51, p)) : Math.sin(8 * p) * (1 - landing);
    const x = width * (.5 + bank * .1);
    const y = height * (.43 + .048 * Math.sin(6 * p));
    const view = { x, y, f, t, width, height, low };
    const size = Math.max(width, height) * (1.17 + .13 * p);
    ctx.drawImage(sky, (width - size) / 2 - bank * 28, (height - size) / 2, size, size);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (trip.extended) {
      if (t < score.beyond) spaceFlight(ctx, view, sprites);
      if (t >= score.beyond - 280) farSide(ctx, view);
      if (t >= score.portal) walkThrough(ctx, view);
    } else shortFlight(ctx, trip, view, p);
    reveal(ctx, view, landing);
  };
}
