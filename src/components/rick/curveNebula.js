import { TAU, bloom, drop, ease, fill, line, mix, noise, shape } from './flightArt.js';

// Paint the fine cloud edges once per journey, independently of the viewport.
function layer(low, width, height, paint) {
  const surface = document.createElement('canvas');
  const density = low ? .625 : 1;
  surface.width = width * density;
  surface.height = height * density;
  const ctx = surface.getContext('2d');
  if (!ctx) return null;
  ctx.scale(density, density);
  ctx.save();
  paint(ctx);
  ctx.restore();
  // Portrait and ultrawide crops may see beyond the painted clouds.
  ctx.globalCompositeOperation = 'destination-in';
  for (const [x, y] of [[width, 0], [0, height]]) {
    const edge = ctx.createLinearGradient(0, 0, x, y);
    edge.addColorStop(0, '#0000');
    edge.addColorStop(.09, '#000');
    edge.addColorStop(.91, '#000');
    edge.addColorStop(1, '#0000');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, width, height);
  }
  return surface;
}

// Uneven, tapered banks of gas. Keep the larger lobes when painting the
// thinner illuminated boundary, so the two sides read as one cloud.
function plume(ctx, curve, seed, width, colour, light) {
  const points = [];
  for (let i = 0; i <= 96; i++) {
    const u = i / 96;
    const [x, y] = curve(u);
    const lobes = 1 + .24 * Math.sin(19 * u + seed) + .17 * Math.cos(47 * u + seed);
    const w = width * Math.sin(Math.PI * u) ** .65 * lobes;
    const ripple = width * (.22 * Math.sin(31 * u + seed) + .19 * Math.cos(15 * u - seed));
    points[i] = [x, y + ripple - w * (.67 + .52 * noise(i + seed))];
    points[193 - i] = [x, y + ripple + w * (.72 + .46 * noise(i - seed))];
  }
  shape(ctx, points);
  fill(ctx, colour);
  if (light) line(ctx, light, 1.4);
}

function lights(ctx, count, width, height) {
  for (let i = 1; i <= count; i++) {
    const x = (noise(i) - .5) * width, y = (noise(i + count) - .5) * height;
    const r = .38 + 1.55 * noise(i + 28) ** 8;
    if (r > 1.6) bloom(ctx, x, y, 11 * r, i % 2 ? '#468affc7' : '#fa38facc');
    drop(ctx, x, y, r, i % 3 ? '#eff5ffbb' : '#ffada0');
  }
}

function sphere(ctx, x, y, r, warm) {
  const paint = ctx.createRadialGradient(x - .48 * r, y + .36 * r, .02 * r, x, y, r);
  paint.addColorStop(0, warm ? '#b86748' : '#802959');
  paint.addColorStop(.68, warm ? '#593045' : '#341848');
  paint.addColorStop(.91, '#381941');
  paint.addColorStop(1, warm ? '#e69e53' : '#ffa9da');
  drop(ctx, x, y, r, paint);
  for (let i = 0; i < 18; i++) {
    const a = TAU * noise(i + 9), d = r * .81 * Math.sqrt(noise(i + 13));
    drop(ctx, x + d * Math.cos(a), y + d * Math.sin(a), r * (.012 + .046 * noise(i + 3)),
      warm ? '#ffc58b5e' : '#ffb687', 1.65, -.41);
  }
  drop(ctx, x + r * .47, y - r * .57, r * .07, '#fff2c8c0', 2, .62);
}

// Close view. The sun is below the left shoulder of a stack of scalloped
// fronts. Their inner edges catch warm light, their backs face the blue sky.
function shells(ctx) {
  ctx.translate(184, 650);
  bloom(ctx, 210, -165, 825, '#471251ff');
  bloom(ctx, 465, -18, 420, '#ff794dea');
  bloom(ctx, 0, 0, 537, '#ff6817ff');
  bloom(ctx, 0, 0, 312, '#ffea00ff');
  const colours = ['#3f154d', '#79367f', '#4a2795', '#35329d', '#5c55c1', '#976dc8', '#df8daf', '#ffa664'];
  for (let j = 0; j < colours.length; j++) {
    const r = [847, 647, 503, 414, 361, 312, 256, 206][j];
    const arc = u => {
      const a = -2.45 + 3.57 * u;
      const scallop = Math.abs(Math.sin(18 * a + j * 2)) ** .55;
      const d = r * (1 + .057 * Math.sin(5 * a + j) + .046 * Math.sin(3 * a) + .052 * scallop);
      return [Math.cos(a) * d, Math.sin(a) * d, a];
    };
    const points = [];
    for (let i = 0; i <= 176; i++) {
      const [x, y, a] = arc(i / 176);
      const w = (j < 3 ? 105 : 60) * (.67 + .22 * Math.cos(a * 13) + .21 * noise(i));
      points[i] = [x, y];
      points[353 - i] = [x - w * Math.cos(a), y - w * Math.sin(a)];
    }
    shape(ctx, points);
    fill(ctx, colours[j]);
    line(ctx, j < 5 ? '#92a9ffb0' : '#ffcf9a', 2.5);
    for (let k = 0; k < 4; k++) {
      const torn = [];
      for (let i = 0; i <= 38; i++) {
        const [x, y, a] = arc((k + .1 + .78 * i / 38) / 4);
        const w = Math.sin(Math.PI * i / 38) * (7 + noise(i + k) * 13);
        torn[i] = [x - 19 * Math.cos(a), y - 19 * Math.sin(a)];
        torn[77 - i] = [x - (19 + w) * Math.cos(a), y - (19 + w) * Math.sin(a)];
      }
      shape(ctx, torn);
      fill(ctx, j < 4 ? '#bd83f756' : '#ffe4a6ba');
    }
  }
  bloom(ctx, 175, -270, 236, '#bda1ffe0');
  bloom(ctx, 275, 4, 192, '#f694ffe8');
  bloom(ctx, 392, -398, 159, '#4858ffe8');
  bloom(ctx, 386, -390, 52, '#aa97ffec');
  drop(ctx, 386, -390, 4, '#ffffffd9', 5, .91);
  drop(ctx, 386, -390, 4, '#ffffffd9', 4, -.71);
  bloom(ctx, 0, 0, 208, '#fff631ff');
  bloom(ctx, 0, 0, 124, '#fffff2ff');
  bloom(ctx, 0, 0, 72, '#ffffffff');
  ctx.translate(315, -252);
  lights(ctx, 192, 816, 592);
}

function galaxy(ctx) {
  ctx.translate(800, 560);
  bloom(ctx, 0, -35, 536, '#443a90ef');
  lights(ctx, 1040, 1510, 1030);
  ctx.save();
  ctx.rotate(-.29);
  ctx.scale(1, .32);
  bloom(ctx, 0, 0, 752, '#3188faff');
  bloom(ctx, -95, 0, 595, '#ea67ffff');
  for (let i = 0; i < 16; i++) {
    const offset = (i % 2 ? 1 : -1) * (40 + 23 * i);
    plume(ctx, u => [(u - .5) * 1270, offset * (1 - 1.4 * (u - .5) ** 2) + 53 * Math.cos(7 * u + i)],
      i, 15 + 22 * noise(i), ['#321058a2', '#ff82f966', '#3231ad99', '#ff926573'][i % 4]);
  }
  lights(ctx, 1172, 1160, 620);
  for (let i = 0; i < 4; i++) {
    const radius = 486 + i * 38;
    plume(ctx, u => {
      const a = (u - .5) * 3.85;
      return [-radius * Math.cos(a), (radius - 170) * Math.sin(a)];
    }, 43 + i, 23, i % 2 ? '#4269ff65' : '#271357ab', '#96dbff8f');
  }
  ctx.restore();
  // Glowing fissures split into softer branches away from the core.
  bloom(ctx, -45, -36, 273, '#ff7497f0');
  bloom(ctx, 0, -93, 238, '#fa159eee');
  for (let i = 0; i < 17; i++) {
    ctx.save();
    ctx.rotate(-2.9 + i * .161 + .06 * Math.sin(i));
    const distance = 172 + 289 * noise(i + 4);
    const bend = 90 * (noise(i + 91) - .5);
    const trail = u => [u * distance, bend * u + 12 * Math.sin(9 * u + i) * u + 4 * Math.sin(27 * u)];
    const tint = ctx.createLinearGradient(0, 0, distance, 0);
    tint.addColorStop(0, '#c241ca');
    tint.addColorStop(.33, '#ff1889');
    tint.addColorStop(.83, '#972aa5');
    tint.addColorStop(1, '#55108b12');
    plume(ctx, trail, i, 33, '#ee66fd24');
    plume(ctx, trail, i, 7 + 11 * noise(i + 51), tint, '#ffb0f858');
    plume(ctx, u => {
      const [x, y] = trail(.48 + .43 * u);
      return [x, y + u * (i % 2 ? -31 : 38)];
    }, i + 43, 4, '#fa42d496');
    ctx.restore();
  }
  for (let i = 0; i < 5; i++) {
    plume(ctx, u => [i * 58 - 105 + 35 * Math.sin(5 * u + i) - 63 * u, u * (220 + i * 31)],
      i, 14, '#a934ceb4', '#dd6deeb2');
  }
  bloom(ctx, 0, 0, 181, '#afb2fffb');
  bloom(ctx, 0, 0, 88, '#5bf7ffff');
  bloom(ctx, 0, 0, 64, '#fffaffff');
  sphere(ctx, 0, 0, 39, false);
  for (let i = 0; i < 14; i++) {
    const x = (noise(i + 32) - .5) * 812, y = -x * .28 - 105 + noise(i + 74) * 174;
    if (Math.hypot(x, y) < 72) continue;
    bloom(ctx, x, y, 25, i % 3 ? '#ceabffef' : '#ff9c24ff');
    drop(ctx, x, y, 2.5 + noise(i) * 4.1, '#fff6f2');
  }
}

function shadows(ctx) {
  ctx.translate(800, 440);
  ctx.rotate(-.27);
  for (let i = 0; i < 6; i++) {
    const trail = u => [(u - .5) * 1420, 25 + i * 39 - (276 + 52 * i) * (u - .5) ** 2
      + 17 * Math.sin(12 * u + i) + i * 3.3 * Math.sin(31 * u + 2 * i) + 2 * Math.cos(111 * u)];
    plume(ctx, trail, i, i ? 20 : 4, i ? '#314bb638' : '#4e53aaad');
    if (i) plume(ctx, trail, i, 7 + noise(i + 6) * 13, '#170e43bd', '#3c6eb6b8');
  }
}

// Build one depth layer at a time during the approach. A skipped cue is
// harmless: the first visible frame can still request any missing layer.
export function prepareNebula({ time, low }, cache) {
  if (time >= 2660 && cache.shells === undefined) cache.shells = layer(low, 1248, 928, shells);
  if (time >= 3110 && cache.shadows === undefined) cache.shadows = layer(low, 1600, 880, shadows);
  if (time >= 3560 && cache.galaxy === undefined) cache.galaxy = layer(low, 1600, 1120, galaxy);
}

export function drawNebula(ctx, view, cache) {
  const { width, height, f, clock, time } = view;
  const pull = ease(4970, 7120, time);
  const drift = ease(6840, 12500, time);
  const unit = f / 500;
  const x = width * (.52 + .73 * (1 - pull)) + f * (.05 * drift + .009 * Math.sin(1.5 * clock));
  const y = height * (.52 - .3 * (1 - pull)) - f * .071 * drift;
  const size = unit * (1 + .59 * (1 - pull) - .085 * drift);
  ctx.save();
  ctx.fillStyle = '#0a1035';
  ctx.fillRect(0, 0, width, height);
  const { galaxy: sky, shadows: shade, shells: clouds } = cache;
  if (sky) ctx.drawImage(sky, x - size * 800, y - size * 560, size * 1600, size * 1120);
  if (shade) {
    const z = size * (1 + .34 * (1 - pull) - .072 * drift);
    ctx.drawImage(shade, x - z * (800 - 64 * drift), y - z * (440 + 28 * drift), 1600 * z, 880 * z);
  }
  if (pull < 1) {
    const pan = ease(3950, 5650, time);
    const z = unit * mix(1.03 + .24 * pan, .69, pull);
    ctx.translate(width * (.064 + .091 * pan - .82 * pull), height * (.812 - .15 * pull));
    ctx.scale(z, z);
    ctx.globalAlpha *= 1 - ease(.34, .94, pull);
    if (clouds) ctx.drawImage(clouds, -184, -650, 1248, 928);
    sphere(ctx, 81 + pan * 33, -143 - 21 * pan, 32, true);
    sphere(ctx, 5 + pan * 8, 2, 21, true);
    sphere(ctx, 80 + pan * 14, 18, 10, true);
    sphere(ctx, -50 - pan * 24, -61, 9, true);
  }
  ctx.restore();
}
