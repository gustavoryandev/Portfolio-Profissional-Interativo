import { drawNebula, prepareNebula } from './curveNebula.js';
import { score } from './flightTimeline.js';
import { TAU, mix, ease, noise, shape, fill, line, drop, bloom, contour } from './flightArt.js';

// Bake distant clouds once. All nearer features are projected from world
// coordinates, with a shared, gently curving path for the viewer's eyes.
export function atmosphere() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 512;
  const ctx = tile.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#071426';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 84; i++) {
    const a = i * 2.4;
    const r = 28 + 240 * noise(i);
    bloom(ctx, 256 + r * Math.cos(a), 256 + r * Math.sin(a),
      40 + noise(i + 36) * 108, ['#004b6246', '#19ca7935', '#0b092bbd', '#6621ca51'][i % 4]);
  }
  bloom(ctx, 250, 256, 94, '#04f3a9a3');
  return tile;
}

const bendX = z => .36 * Math.sin(z * .86) + .13 * Math.sin(z * 1.27);
const bendY = z => .24 * Math.cos(z * .89);

function project(view, depth, a, r) {
  const z = view.travel + depth;
  const scale = view.f / depth;
  return [
    view.x + scale * ((bendX(z) - view.eyeX) * view.curvature + r * Math.cos(a)),
    view.y + scale * ((bendY(z) - view.eyeY) * view.curvature + r * Math.sin(a)),
  ];
}

// Build a surface along a twisting stream. Its two banks have different
// depths and the moving, thinner crest shares the same projected vertices.
function current(ctx, view, index, far) {
  const { low, clock, f, x, y } = view;
  const count = low ? 32 : 52;
  const seed = index * 2.4;
  const radius = .84 + noise(index + 5) * .73;
  const pace = .39 + noise(index + 43) * .31;
  const width = index % 3 ? .055 + .27 * noise(index) : .42;
  const crest = [];
  const body = [];
  const light = [];
  const streak = [];
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    // Sample more densely near the eye, where a small bend subtends a
    // larger angle. Let the surrounding fluid part around the exit.
    const d = mix(far, .49, u * (1.56 - .56 * u));
    const z = view.travel + d;
    const wave = Math.sin(1.33 * z - 1.2 * clock + seed);
    const a = seed + .56 * z + .4 * wave - pace * clock + .16 * Math.cos(1.9 * z + seed);
    const r = radius + .22 * wave + .13 * Math.sin(2.7 * z + seed + clock) + view.exit * .33;
    const fringe = .047 * Math.sin(7 * z + seed - 2 * clock);
    const w = width * (.73 + .28 * Math.cos(z * 2 + seed) + fringe) * ease(0, .25, u);
    const j = 2 * count + 1 - i;
    const inside = project(view, d, a, r - w);
    body[i] = inside;
    body[j] = project(view, d + w, a + w * .78, r + w);
    crest[i] = inside;
    crest[j] = project(view, d, a + .17 * w, r - w * (.57 + 4 * fringe));
    light.push(inside);
    if (u > .48) streak.push(project(view, d, a + .3 * w, r + w * (.15 + 6 * fringe)));
  }
  const violet = index % 5 === 1;
  const kind = violet ? 2 : index % 2;
  let shade = view.shades[kind];
  if (!shade) {
    shade = ctx.createRadialGradient(x, y, .06 * f, x, y, f * .86);
    shade.addColorStop(0, '#00153442');
    shade.addColorStop(.42, violet ? '#7736bfc7' : index % 2 ? '#1dbd4bbe' : '#007a73da');
    shade.addColorStop(.85, violet ? '#380e5ce9' : '#022e34de');
    shade.addColorStop(1, '#080e28ed');
    view.shades[kind] = shade;
  }
  shape(ctx, body);
  fill(ctx, shade);
  shape(ctx, crest);
  fill(ctx, violet ? '#ac73ff96' : index % 2 ? '#94ff26bf' : '#07ff9296');
  const shine = violet ? '#eeafff' : '#d4ff78';
  for (const path of low ? [light] : [light, streak]) {
    ctx.beginPath();
    ctx.moveTo(...path[0]);
    for (let i = 1; i < path.length; i++) ctx.lineTo(...path[i]);
    if (!low && path === light) line(ctx, shine + '20', 9);
    line(ctx, shine + (path === light ? 'd9' : '77'), index % 3 === 0 ? 2.2 : .94);
  }
  if (index % 3 === 0) {
    for (let i = 0; i < streak.length; i += 2) {
      const [px, py] = streak[i];
      const r = .5 + noise(i + index) * 4 * i / streak.length;
      drop(ctx, px + r * Math.sin(i + clock) * 6, py + r * Math.cos(seed + i) * 4, r, shine + 'cd');
    }
  }
}

// The curved boundary is made out of windows into the two environments.
// Unlike a sky of stars, a window changes its view as the eye passes it.
function windowInto(ctx, photo, x, y, size, angle, offset, gold) {
  if (!photo || size < .8) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(-1, -.12);
  ctx.quadraticCurveTo(-.66, -.95, .34, -.7);
  ctx.quadraticCurveTo(1.5, -.48, .71, .41);
  ctx.quadraticCurveTo(.22, .94, -.51, .63);
  ctx.quadraticCurveTo(-1.14, .38, -1, -.12);
  ctx.closePath();
  const color = gold ? '#ffce42' : '#75ffb7';
  line(ctx, color + '38', .23);
  line(ctx, color, .075);
  ctx.clip();
  ctx.rotate(-angle * .66);
  const side = Math.min(photo.h, photo.w) * (.61 + .39 * offset);
  ctx.drawImage(photo.image, photo.x + (photo.w - side) * offset, photo.y + (photo.h - side) * (1 - offset),
    side, side, -1.12, -1.12, 2.24, 2.24);
  const glass = ctx.createRadialGradient(0, 0, .03, 0, 0, 1);
  glass.addColorStop(0, gold ? '#fff377a0' : '#15254321');
  glass.addColorStop(.68, gold ? '#af600830' : '#005b4a66');
  glass.addColorStop(1, color + 'dd');
  ctx.fillStyle = glass;
  ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
  drop(ctx, -.38, -.46, .042, '#fbffffdc', 3.3, -.37);
  drop(ctx, -.6, -.32, .037, '#ffffffea');
  ctx.restore();
}

// On a replay, the origin and the destination are the same garden.
// Interleave glimpses of other worlds along the Curve, even in that case.
function otherWorld(index) {
  const image = document.createElement('canvas');
  image.width = image.height = 128;
  const ctx = image.getContext('2d');
  if (!ctx) return null;
  const [sky, sun, ridge] = [
    ['#6c168b', '#ffb05c', '#35105f'], ['#0b4481', '#83ffd1', '#063858'],
    ['#941756', '#ffe577', '#521255'], ['#3849ad', '#ffadb7', '#1d185a'],
  ][index];
  const air = ctx.createLinearGradient(0, 10, 0, 100);
  air.addColorStop(0, sky);
  air.addColorStop(.7, sun);
  air.addColorStop(1, sky);
  ctx.fillStyle = air;
  ctx.fillRect(0, 0, 128, 128);
  drop(ctx, 45 + 9 * index, 52, 25, '#ffffb4');
  drop(ctx, 92, 29, 7, sun);
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    ctx.moveTo(0, 128);
    for (let i = 0; i <= 32; i++) {
      const peak = noise(i + 71 * layer + index * 33);
      const y = 79 + 15 * layer + 9 * Math.sin(i * .3 + layer) - 43 * peak ** 4;
      ctx.lineTo(4 * i, y);
    }
    ctx.lineTo(128, 128);
    fill(ctx, layer === 2 ? ridge : ridge + '99');
  }
  return { image, x: 0, y: 0, w: 128, h: 128 };
}

// Reuse the small, distant lenses. The larger, free-floating lenses
// refract in real time as the viewer passes them.
function lensStrip(photo, firstWorld) {
  const strip = document.createElement('canvas');
  strip.width = 512;
  strip.height = 128;
  const ctx = strip.getContext('2d');
  if (!ctx) return null;
  for (let i = 0; i < 4; i++) {
    const landscape = i % 2 ? photo : otherWorld(firstWorld + i / 2);
    windowInto(ctx, landscape, 64 + i * 128, 64, 50, 0, (i + .5) / 4, true);
  }
  return strip;
}

function drift(ctx, view, images) {
  const { travel, low, width, height, clock, f } = view;
  // A fixed depth lattice keeps every droplet on its own continuous path.
  // Wrap only beyond the near plane, where its projection is offscreen.
  for (let i = 0; i < (low ? 85 : 155); i++) {
    const window = i < 5;
    const speed = window ? 1 : .64 + noise(i + 51) * .64;
    const d = 7 - ((travel * speed + 7 * noise(i + 33)) % 7);
    if (d < .25) continue;
    const a = i * 2.4 + .46 * (travel + d) - clock * .73;
    const [x, y] = project(view, d, a, .84 + .63 * noise(i + 111));
    const r = f * (window ? .23 : .002 + .017 * noise(i) ** 4) / d;
    if (x < -r || x > width + r || y < -r || y > height + r) continue;
    ctx.globalAlpha = ease(7, 5.2, d) * ease(.25, .64, d);
    if (window) {
      windowInto(ctx, i % 2 ? images.origin : images.destination, x, y, r, .48 * Math.sin(a),
        .5 + .35 * Math.cos(d + i), false);
    } else {
      const tangent = Math.atan2(y - view.y, x - view.x) + .49;
      drop(ctx, x, y, r, i % 3 ? '#caff81' : '#70ffd7', 1 + 1.4 / d, tangent);
      if (r > 3) drop(ctx, x, y, r * .64, '#078761');
    }
  }
  ctx.globalAlpha = 1;
}

// Light curves towards the eye. Two successive wavefronts overtake it
// at different depths before the amber film gives way.
function acceleration(ctx, view) {
  const { width, height, time, f, clock, low } = view;
  const boost = ease(2360, 3060, time);
  if (!boost) return;
  const front = ease(3090, 3790, time);
  const x = width * .5 + f * (.12 - .095 * front), y = height * .45;
  const length = Math.hypot(width, height);
  ctx.save();
  ctx.globalAlpha = boost;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, length * .64);
  glow.addColorStop(0, '#fff9c5');
  glow.addColorStop(.07, '#ff9a45');
  glow.addColorStop(.25, '#be214c');
  glow.addColorStop(.52, '#382076');
  glow.addColorStop(1, '#061839');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < (low ? 60 : 100); i++) {
    const a = i * 2.4;
    const z = (noise(i + 79) + clock * (.49 + .45 * noise(i))) % 1;
    const r = length * (.022 + z * z * .99);
    const w = .003 + noise(i + 38) ** 3 * .054;
    const point = (d, angle) => [x + d * Math.cos(angle), y + d * Math.sin(angle)];
    ctx.globalAlpha = boost * (1 - ease(.79, 1, z));
    ctx.beginPath();
    ctx.moveTo(...point(r * .09, a));
    const bend = .38 * Math.sin(clock * 2 + 2 * a);
    ctx.quadraticCurveTo(...point(r * .38, a + bend), ...point(r, a - w));
    ctx.lineTo(...point(r * 1.18, a + w));
    ctx.quadraticCurveTo(...point(r * .38, a + bend + .05), ...point(r * .09, a));
    fill(ctx, ['#ff644077', '#fff3a592', '#ee4a4955', '#4e8befad'][i % 4]);
  }
  for (let i = 0; i < 3; i++) {
    const sweep = ease(2420 + 345 * i, 3370 + 345 * i, time);
    if (sweep === 1 || !sweep) continue;
    const amber = i === 2;
    const base = length * (.018 + .78 * sweep ** 3);
    ctx.globalAlpha = boost * ease(0, .25, sweep);
    const crest = [];
    for (let j = 0; j < 112; j++) {
      const a = j * TAU / 112;
      const r = base * (1 + .09 * Math.sin(3 * a + clock * 3)
        + .028 * Math.cos(9 * a - clock * 5) + .06 * noise(j + 8));
      crest.push([x + r * Math.cos(a), y + .85 * r * Math.sin(a)]);
    }
    shape(ctx, crest);
    line(ctx, amber ? '#ff6d166d' : '#007dff98', .25 * base);
    line(ctx, amber ? '#ffcb32' : '#37ffff', .077 * base);
    line(ctx, '#ffffd9', .024 * base);
    ctx.beginPath();
    for (let j = 0; j < crest.length; j += 2) {
      const [px, py] = crest[j];
      const outward = 1 + .41 * noise(j) ** 2;
      ctx.moveTo(px, py);
      ctx.lineTo(mix(x, px, outward), mix(y, py, outward));
    }
    line(ctx, '#c3ffffbb', Math.max(1, .006 * base));
  }
  ctx.restore();
}

function barrier(ctx, view, lenses) {
  const { width, height, f, clock, time, low } = view;
  const flare = ease(3610, 3990, time) * (1 - ease(4120, 4630, time));
  if (!flare) return;
  const pulse = ease(3670, 4580, time);
  const x = width * (.55 - .32 * pulse), y = height * (.43 + .12 * pulse);
  const far = Math.hypot(width, height);
  ctx.save();
  ctx.globalAlpha = flare;
  const field = ctx.createRadialGradient(x, y, 0, x, y, far * .62);
  field.addColorStop(0, '#fffdd2');
  field.addColorStop(.21, '#ffdd32');
  field.addColorStop(.57, '#ff8b16');
  field.addColorStop(1, '#ab2e49');
  ctx.fillStyle = field;
  ctx.fillRect(0, 0, width, height);
  ctx.translate(x, y);
  for (let i = 0; i < (low ? 22 : 36); i++) {
    const a = i * 2.4 + .04 * clock;
    const r = (.12 + .67 * noise(i + 4)) * f * (.65 + pulse * 1.44);
    const size = r * (.12 + .29 * noise(i));
    const px = r * Math.cos(a), py = r * Math.sin(a);
    contour(ctx, { x: px, y: py, rx: size * 1.28, ry: size }, clock, 1.7);
    fill(ctx, i % 2 ? '#ff811b55' : '#ff6f192d');
    line(ctx, '#fffd9b8a', f * .005);
    if (i % 4 === 0 && lenses.destination && r > f * .23) {
      ctx.drawImage(lenses.destination, i % 16 * 32, 0, 128, 128,
        px - size, py - size, 2 * size, 2 * size);
    }
  }
  for (let i = 0; i < 20; i++) {
    const a = TAU * i / 20, r = f * (.19 + noise(i) * .45);
    ctx.beginPath();
    ctx.moveTo(r * Math.cos(a), r * Math.sin(a));
    ctx.lineTo(0, f * .018);
    ctx.lineTo(0, -f * .018);
    fill(ctx, '#fffcd398');
  }
  bloom(ctx, 0, 0, f * .33, '#fffff9');
  ctx.restore();
}

// Each turn of the Curve carries a string of small golden worlds.
// The break travels outwards along the coil, scattering embers in its wake.
function spiral(ctx, view, lenses) {
  const { time, width, height, f, clock, low } = view;
  const reveal = ease(score.hold - 160, score.hold + 940, time);
  if (!reveal || time >= score.beyond) return;
  const rupture = ease(score.breach, score.beyond, time);
  const count = low ? 84 : 122;
  const scale = f * (.74 + .26 * reveal + .07 * Math.sin(clock * 3));
  const coil = u => {
    const a = u * 13.8 - .8 * clock + .06 * Math.sin(8 * u + clock * 4);
    const z = 1 + .17 * u * Math.cos(a + clock) - .61 * rupture;
    const r = scale * (.028 + .37 * u ** 1.5) / z;
    return [r * Math.cos(a), r * .91 * Math.sin(a)];
  };
  ctx.save();
  ctx.translate(width * .51, height * .415);
  ctx.rotate(-.38);
  ctx.globalAlpha = reveal * (1 - rupture);
  bloom(ctx, 0, 0, scale * .6, '#311740bc');
  const end = Math.floor(count * reveal);
  ctx.beginPath();
  for (let i = 0; i <= end; i++) ctx.lineTo(...coil(i / count));
  line(ctx, '#ff89226b', .041 * scale);
  line(ctx, '#ffcf2d', .012 * scale);
  line(ctx, '#ffffa4', .004 * scale);
  for (let i = 0; i <= end; i++) {
    const u = i / count;
    const [x, y] = coil(u);
    const radius = scale * (.006 + .026 * u ** 2) * (.7 + .5 * noise(i)) / (1 - .61 * rupture);
    const split = ease(.48 * u, .48 * u + .5, rupture);
    const map = i % 2 ? lenses.origin : lenses.destination;
    ctx.globalAlpha = reveal * (1 - split);
    if (split < 1) {
      drop(ctx, x, y, radius * 1.15, '#ffad24');
      if (map && radius > 4) {
        const r = radius * 1.23;
        ctx.drawImage(map, i % 4 * 128, 0, 128, 128, x - r, y - r, r * 2, r * 2);
      }
      drop(ctx, x, y, radius, '#fff5458d');
      line(ctx, '#fff895', 1.5);
      drop(ctx, x - radius * .35, y - radius * .4, radius * .2, '#ffffef');
    }
    if (!split || split === 1) continue;
    ctx.globalAlpha = Math.sin(Math.PI * split);
    for (let j = 0; j < 3; j++) {
      const a = i * 2.4 + j * 1.63;
      const d = f * split ** 1.7 * (.05 + .6 * noise(i + j * 41));
      drop(ctx, x + d * Math.cos(a), y + d * Math.sin(a), 1 + radius * .12,
        ['#fffdb6', '#ff8815', '#ff4a14'][j], 1.4 + split * 5, a);
    }
  }
  if (rupture) {
    ctx.globalAlpha = Math.sin(Math.PI * rupture);
    const [px, py] = coil(Math.min(1, rupture * 1.16));
    bloom(ctx, px, py, scale * .18, '#ff7023');
    bloom(ctx, px, py, scale * .055, '#ffffc2');
  }
  ctx.restore();
}

// Fractures subdivide as the eye passes them. Adjacent faces share an
// edge but peel away in depth, carrying slivers of the original world.
function fractures(ctx, view, origin) {
  const { width, height, f, low, clock, travel, contact } = view;
  const strength = ease(.35, 1, contact) * (1 - ease(3.5, 5.1, travel));
  if (!strength) return;
  ctx.save();
  for (let i = 0; i < (low ? 6 : 9); i++) {
    const depth = 3.2 + 2.9 * noise(i + 39) - travel;
    if (depth < .34) continue;
    const angle = i * 2.4 + .1 * clock;
    const [x, y] = project(view, depth, angle, .84 + .52 * noise(i + 11));
    const size = f * (.17 + .28 * noise(i + 42)) / depth;
    if (x < -2 * size || x > width + 2 * size || y < -2 * size || y > height + 2 * size) continue;
    const light = ['#ff98ed', '#85faff', '#a6ff75'][i % 3];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + .6 * Math.sin(clock * 1.7 + i));
    ctx.scale(size, size);
    ctx.globalAlpha = strength * ease(.34, 1.2, depth);
    const facets = (x, y, r, level) => {
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.lineTo(x + .7 * r, y - .58 * r);
      ctx.lineTo(x + .32 * r, y + .44 * r);
      ctx.closePath();
      if (level === 2 && origin) {
        ctx.save();
        ctx.clip();
        ctx.globalAlpha *= .6;
        const cut = Math.min(origin.w, origin.h) * .67;
        ctx.drawImage(origin.image, origin.x + (origin.w - cut) * noise(i),
          origin.y + (origin.h - cut) * noise(i + 3), cut, cut, -1, -1, 2, 2);
        ctx.restore();
      }
      fill(ctx, light + '35');
      line(ctx, light + 'c4', .012);
      if (level > 0) {
        facets(x + .67 * r, y + .09 * r, r * .38, level - 1);
        facets(x + .31 * r, y - .58 * r, r * .45, level - 1);
      }
    };
    facets(0, 0, 1, 2);
    ctx.restore();
  }
  ctx.restore();
}

function currents(ctx, view, images, clouds) {
  const { width, height, x, y, f, low, travel } = view;
  view.eyeX = bendX(travel);
  view.eyeY = bendY(travel);
  view.curvature = 1 - .92 * view.exit;
  view.shades = [];
  const size = Math.max(width, height) * 1.58;
  if (clouds) ctx.drawImage(clouds, x - size / 2, y - size / 2, size, size);
  else {
    ctx.fillStyle = '#07263b';
    ctx.fillRect(0, 0, width, height);
  }
  for (let i = 0; i < (low ? 10 : 15); i++) current(ctx, view, i, 8.5 + noise(i) * 4);
  const [throatX, throatY] = project(view, 7, 0, 0);
  bloom(ctx, throatX, throatY, f * .38, '#041029ca');
  ctx.save();
  bloom(ctx, throatX, throatY, f * .29, '#21ffb897');
  bloom(ctx, throatX, throatY, f * .09, '#baff41a6');
  ctx.restore();
  fractures(ctx, view, images.origin);
  drift(ctx, view, images);
}

export function between(ctx, view, images, clouds, cache) {
  const { extended, time } = view;
  if (!extended || time < 3060) currents(ctx, view, images, clouds);
  if (!extended) return;
  if (time < score.beyond) {
    if (images.origin) cache.origin ??= lensStrip(images.origin, 0);
    if (images.destination) cache.destination ??= lensStrip(images.destination, 2);
  }
  prepareNebula(view, cache);
  if (time < 3990) acceleration(ctx, view);
  else if (time > 4120) drawNebula(ctx, view, cache);
  barrier(ctx, view, cache);
  spiral(ctx, view, cache);
}
