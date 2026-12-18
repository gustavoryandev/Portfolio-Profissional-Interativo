export const TAU = 2 * Math.PI;
export const mix = (a, b, f) => a + (b - a) * f;
export const clamp = x => Math.min(1, Math.max(0, x));
export function ease(a, b, t) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
export function noise(i) {
  const n = Math.sin(i * 83.173 + 17.4) * 41372.295;
  return n - Math.floor(n);
}

export const green = {
  deep: '#0a4928', pool: '#228a1b', body: '#54e91b', foam: '#aaff21', spark: '#f6ffe0',
};
export const amber = {
  deep: '#81340c', pool: '#dc7410', body: '#ffb419', foam: '#ffe943', spark: '#fffdd6',
};

export function fill(ctx, paint) {
  ctx.fillStyle = paint;
  ctx.fill();
}
export function line(ctx, paint, width) {
  ctx.strokeStyle = paint;
  ctx.lineWidth = width;
  ctx.stroke();
}
export function drop(ctx, x, y, r, color, stretch = 1, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, r * stretch, r, angle, 0, TAU);
  fill(ctx, color);
}
export function bloom(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

// Smooth both banks together. Tapering to a point or rounding the last
// sample gives the currents their split ends and little beads of fluid.
export function shape(ctx, points) {
  const last = points[points.length - 1];
  ctx.beginPath();
  ctx.moveTo((last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2);
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i];
    const [nextX, nextY] = points[(i + 1) % points.length];
    ctx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
  }
  ctx.closePath();
}

function edge(a, clock, agitation) {
  return 1 + agitation * (.035 * Math.sin(3 * a + 2 * clock) + .024 * Math.cos(7 * a - 1.7 * clock)
    + .013 * Math.sin(13 * a + 3.4 * clock) + .008 * Math.sin(23 * a - 4 * clock));
}

// All gates, including the aperture torn through the moving film, use
// this contour. The actual opening and its luminous lip cannot drift apart.
export function contour(ctx, gate, clock, agitation = 1) {
  const points = [];
  for (let i = 0; i < 96; i++) {
    const a = i * TAU / 96;
    const r = edge(a, clock, agitation);
    points.push([gate.x + gate.rx * r * Math.cos(a), gate.y + gate.ry * r * Math.sin(a)]);
  }
  shape(ctx, points);
}

const unit = { x: 0, y: 0, rx: 1, ry: 1 };

// A current winds faster near the throat. Its width, angular velocity and
// distance from the axis evolve separately from those of its neighbours.
function swirl(ctx, clock, phase, outer, inner, turns, size, paint, steps) {
  const banks = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = phase + turns * u + .16 * Math.sin(5 * u + 2 * clock + phase);
    const r = mix(outer, inner, u) * edge(a, clock, .73);
    const wave = .78 + .24 * Math.sin(19 * u + phase + clock) + .18 * Math.cos(32 * u - 3 * clock);
    const w = size * Math.sin(Math.PI * u) ** .57 * wave;
    const dx = (1 - r) * .043 * Math.sin(2.3 * clock + 3 * u);
    const dy = (1 - r) * .055 * Math.cos(1.7 * clock - 2 * u);
    const x = Math.cos(a), y = Math.sin(a);
    banks[i] = [dx + (r + w) * x, dy + (r + w) * y];
    banks[2 * steps + 1 - i] = [dx + (r - w) * x, dy + (r - w) * y];
  }
  shape(ctx, banks);
  fill(ctx, paint);
}

function film(ctx, ink, clock, low) {
  const pool = ctx.createRadialGradient(-.05, .03, 0, 0, 0, 1);
  pool.addColorStop(0, ink.deep);
  pool.addColorStop(.36, ink.pool);
  pool.addColorStop(.68, ink.pool);
  pool.addColorStop(.84, ink.body);
  pool.addColorStop(1, ink.foam);
  fill(ctx, pool);
  ctx.save();
  ctx.clip();
  const steps = low ? 28 : 44;
  for (let i = 0; i < 3; i++) {
    const a = TAU * i / 3 + clock * .93;
    swirl(ctx, clock, a, 1.13, .04, 5.15, .143, ink.body, steps);
    swirl(ctx, clock, a + .47, .96, .12, 5, .031, ink.foam, steps);
    swirl(ctx, clock, a + 1.14, .78, .036, 5.16, .041, ink.deep + '94', steps);
    swirl(ctx, clock, a + 1.02, .58, .017, 4.76, .045, ink.body, steps);
  }
  for (let i = 0; i < (low ? 14 : 26); i++) {
    const r = .17 + .73 * noise(i + 12);
    const a = i * 2.4 + clock * (1.15 - r * .34);
    swirl(ctx, clock, a, r, r * .74, .37 + noise(i + 3) * .87, .008 + .02 * noise(i),
      i % 4 === 1 ? ink.pool : ink.foam + 'da', 10);
  }
  ctx.restore();
}

export function membrane(ctx, gate, ink, clock, low, solid, energy) {
  if (gate.rx < 1) return;
  ctx.save();
  ctx.translate(gate.x, gate.y);
  ctx.scale(gate.rx, gate.ry);
  contour(ctx, unit, clock);
  if (solid) film(ctx, ink, clock, low);
  if (gate.covers) {
    ctx.restore();
    return;
  }
  // Opposite sides of the sheet catch slightly different wavelengths.
  if (energy) {
    ctx.save();
    ctx.translate(.016 * energy, -.005);
    contour(ctx, unit, clock);
    line(ctx, '#57ffe2aa', .058);
    ctx.translate(-.032 * energy, .01);
    contour(ctx, unit, clock);
    line(ctx, '#ff9d73a6', .044);
    ctx.restore();
  }
  // save/restore leaves the current path intact. Rebuild the rim after
  // drawing the inner swirls or the displaced chromatic outlines.
  if (solid || energy) contour(ctx, unit, clock);
  line(ctx, ink.body + '27', .24);
  line(ctx, ink.body + '66', .135);
  line(ctx, ink.body, .085);
  line(ctx, ink.foam, .039);
  for (let i = 0; i < (low ? 11 : 18); i++) {
    const a = i * 2.4 + .52 * clock;
    swirl(ctx, clock, a, 1.015, .88 + noise(16 + i) * .09, .42 + noise(i) * .65,
      .018 + .038 * noise(i + 4), i % 3 ? ink.foam : ink.body, 12);
  }
  // The foam clings to the moving contour before separating into droplets.
  for (let i = 0; i < (low ? 59 : 98); i++) {
    const a = i * 2.4 + clock * (.26 + noise(i) * .25);
    const life = (noise(i * 3) + clock * (.36 + noise(i) * .45)) % 1;
    const loose = i % 4 === 0;
    const r = edge(a, clock, 1) + (loose ? life ** 2 * (.47 + energy) : -.18 * noise(i + 3));
    const radius = (.004 + .023 * noise(i + 7) ** 3) * Math.sin(Math.PI * life);
    drop(ctx, r * Math.cos(a), r * Math.sin(a), radius, i % 3 ? ink.spark : ink.foam,
      1 + noise(i + 42) * 1.9, loose ? a + .46 : a + Math.PI / 2);
  }
  ctx.restore();
}

// Filaments are short lived and anchored to two points on the wet edge.
export function discharge(ctx, gate, clock, ink, pulse) {
  if (pulse <= 0 || gate.rx < 4) return;
  ctx.save();
  ctx.globalAlpha *= pulse;
  for (let i = 0; i < 5; i++) {
    const start = i * 2.4 + clock * 1.3;
    ctx.beginPath();
    for (let j = 0; j <= 14; j++) {
      const a = start + .038 * j;
      const r = edge(a, clock, 1) + Math.sin(j / 14 * Math.PI) *
        (.13 + .092 * Math.sin(j * 17 + clock * 32) + .065 * Math.cos(j * 7 - clock * 27));
      const x = gate.x + gate.rx * r * Math.cos(a), y = gate.y + gate.ry * r * Math.sin(a);
      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    line(ctx, ink.body + '74', 4.5);
    line(ctx, ink.spark, 1.3);
  }
  ctx.restore();
}
