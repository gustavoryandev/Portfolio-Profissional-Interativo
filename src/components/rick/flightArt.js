// The camera and the motor exhaust use scene time, never a frame counter.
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
export function line(ctx, paint, width) {
  ctx.strokeStyle = paint;
  ctx.lineWidth = width;
  ctx.stroke();
}
export function oval(ctx, x, y, a, b = a, tilt = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, a, b, tilt, 0, TAU);
}
export function disc(ctx, x, y, r, paint) {
  oval(ctx, x, y, r);
  ctx.fillStyle = paint;
  ctx.fill();
}
export function bloom(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

export function texture(size, draw) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = size;
  const ctx = tile.getContext('2d');
  if (ctx) draw(ctx, size);
  return tile;
}

// Bake the dusty band once for a flight. The bright points nearer the camera
// are projected separately so the backdrop can drift more slowly than them.
export function deepSky(ctx, size) {
  ctx.fillStyle = '#060714';
  ctx.fillRect(0, 0, size, size);
  bloom(ctx, 336, 184, 236, '#28376eab');
  bloom(ctx, 130, 340, 227, '#4d206bb8');
  for (let i = 1; i < 136; i++) {
    const x = noise(3 * i) * size;
    const y = size * (.79 - .55 * x / size + .15 * Math.sin(x * .012) + .22 * (noise(3 * i + 1) - .5));
    bloom(ctx, x, y, 9 + noise(3 * i + 2) * 74, ['#9c6be02b', '#3da9de21', '#ffe9be12', '#09061c67'][i % 4]);
  }
  for (let i = 0; i < 1450; i++) {
    const x = noise(i) * size;
    const y = noise(i + 1500) * size;
    ctx.fillStyle = i % 7 ? '#cbe7ff7d' : '#fff7d9dc';
    ctx.fillRect(x, y, i % 7 ? .55 : .97, .72);
  }
}

export function streaks(ctx, x, y, f, travel, velocity, low, color) {
  for (let layer = 1; layer <= 3; layer++) {
    ctx.beginPath();
    for (let i = layer; i < (low ? 93 : 213); i += 3) {
      const z = (i * .61803399 + travel * (.07 + layer * .018)) % 1;
      const r = f * (.045 + 1.6 * z ** 3);
      const a = noise(i + 210) * TAU;
      const dx = r * Math.cos(a), dy = r * Math.sin(a);
      const trail = 1 + velocity * (.04 + .11 * layer) * z;
      ctx.moveTo(x + dx, y + dy);
      ctx.lineTo(x + dx * trail, y + dy * trail + .7);
    }
    line(ctx, color + ['','54','94','dc'][layer], .32 + .36 * layer);
  }
}

// An original rear-view skiff. Foreshortened vanes, independently gimballed
// jets and their light cones turn into the next bend before the hull rolls.
export function skiff(ctx, x, y, span, bank, thrust, t, accent) {
  if (span <= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank);
  ctx.scale(span / 160, span / 160);
  const metal = ctx.createLinearGradient(0, -27, 0, 19);
  for (const [stop, color] of [[0,'#fff6c9'],[.24,'#c6c5ce'],[.48,'#555073'],[.52,'#282033'],[.82,'#131020'],[1,accent]]) {
    metal.addColorStop(stop, color);
  }
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.scale(sign, 1);
    const lift = bank * sign * 12;
    ctx.beginPath();
    ctx.moveTo(15, -9);
    ctx.lineTo(73, -22 + lift);
    ctx.lineTo(82, -19 + lift);
    ctx.lineTo(72, 2 + lift);
    ctx.lineTo(26, 14);
    ctx.closePath();
    ctx.fillStyle = metal;
    ctx.fill();
    line(ctx, '#090820', 2);
    ctx.beginPath();
    ctx.moveTo(22, 1);
    ctx.lineTo(70, -11 + lift);
    ctx.lineTo(73, -19 + lift);
    line(ctx, accent, 2.4);
    disc(ctx, 74, -18 + lift, 2, '#fffcdb');
    ctx.restore();
  }
  oval(ctx, 0, -9, 24, 20);
  ctx.fillStyle = '#201837';
  ctx.fill();
  line(ctx, accent, 1.7);
  ctx.beginPath();
  ctx.ellipse(0, -9, 20, 16, 0, 3.7, 5.25);
  line(ctx, '#fff4b8', 3);
  oval(ctx, 0, 2, 47, 17);
  ctx.fillStyle = metal;
  ctx.fill();
  line(ctx, '#080817', 2.4);
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.translate(30 * sign, 8);
    ctx.rotate(-bank * .6 - sign * .09);
    oval(ctx, 0, 0, 13, 10);
    ctx.fillStyle = '#151322';
    ctx.fill();
    line(ctx, accent, 2.6);
    const length = 20 + thrust * (115 + 11 * Math.sin(t * .038 + sign));
    const jet = ctx.createLinearGradient(0, 0, 0, length);
    jet.addColorStop(0, '#ffffec');
    jet.addColorStop(.19, accent + 'db');
    jet.addColorStop(1, accent + '00');
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.quadraticCurveTo(-6, length * .42, 1, length);
    ctx.lineTo(9, 0);
    ctx.fillStyle = jet;
    ctx.fill();
    bloom(ctx, 0, 4, 27, accent + 'cf');
    oval(ctx, 0, 0, 9, 6);
    ctx.fillStyle = '#ffffee';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
