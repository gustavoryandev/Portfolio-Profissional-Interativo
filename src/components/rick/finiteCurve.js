import { mix, ease, noise, shape, fill, line, drop, bloom } from './flightArt.js';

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

export function between(ctx, view, images, clouds) {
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
