import { score } from './flightTimeline.js';
import { TAU, mix, clamp, ease, noise, bloom, oval, disc, line, texture } from './flightArt.js';

// A miniature sky sealed inside a transparent shell. The ring crosses in
// front of the equator but passes behind the north limb.
export function worlds() {
  return ['#39dcd7', '#fdad51', '#bc89ff', '#709cff', '#ffbf52', '#fed87c'].map((hue, n) =>
    texture(192, ctx => {
      ctx.translate(96, 96);
      ctx.rotate(n * .6 - .7);
      bloom(ctx, 0, 0, 95, hue + '68');
      const ringed = n === 2 || n === 4;
      if (ringed) {
        oval(ctx, 0, 0, 82, 19, -.35);
        line(ctx, hue + 'be', 1.4);
      }
      const g = ctx.createRadialGradient(-23, -23, 2, 0, 0, 61);
      g.addColorStop(0, hue);
      g.addColorStop(.37, '#443975');
      g.addColorStop(.75, '#0b1029');
      g.addColorStop(.94, hue + '9a');
      g.addColorStop(1, '#fffade');
      disc(ctx, 0, 0, 60, g);
      line(ctx, '#fff9c7', 2);
      ctx.save();
      ctx.clip();
      for (let j = 0; j < 292; j++) {
        const r = 55 * noise(j + 70), a = r * (.075 + .023 * n) + j * Math.PI + noise(j) * 1.08;
        const x = r * Math.cos(a), y = r * Math.sin(a) * (.44 + .09 * n);
        if (j % 4 === 0) bloom(ctx, x, y, 15, hue + '37');
        disc(ctx, x, y, .32 + noise(j + 800) ** 3 * 1.38, j % 5 ? hue + 'b9' : '#fffbe5');
      }
      bloom(ctx, 0, 0, 26, '#fffbdfbf');
      if (n % 3 === 1) {
        disc(ctx, 0, 0, 10, '#0d0a22');
        line(ctx, '#fffbd1', 1.8);
      } else {
        disc(ctx, 0, 0, 4, '#ffffff');
      }
      ctx.restore();
      if (ringed) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 82, 19, -.35, 0, Math.PI);
        line(ctx, '#fff6c4c9', 2);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 55, 3.6, 4.3);
      line(ctx, '#fff8d9c9', 4);
    }));
}

// Project a curved lattice in camera space. The two nearest meridians
// peel apart first. Outlying worlds keep their own angular momentum.
export function barrier(ctx, view, sprites) {
  const { width, height, x, y, f, t, low } = view;
  const open = ease(score.breach, score.beyond + 130, t);
  const form = ease(score.thrust, score.align, t);
  if (open === 1 || form === 0) return;
  const approach = ease(score.thrust, score.hold + 250, t);
  const focus = ease(score.hold, score.breach, t);
  const arc = mix(.46, 1.55, form) + approach * 1.65 + focus * .28;
  const scale = Math.min(width * .83, f) * arc;
  const tilt = mix(-.48, .13, approach) - focus * .15;
  const offset = (1 - approach) * .28;
  const drift = .09 * Math.sin(t / 1380);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.globalAlpha = form * (1 - open ** 3) * (1 - .64 * ease(score.hold, score.hold + 1080, t) * (1 - ease(score.breach - 85, score.breach + 70, t)));
  const projection = (u, v) => {
    const z = 1 + .67 * u * u;
    return [scale * ((u + offset) / z + v * drift), scale * (v / z + .29 * u * u - offset * .22)];
  };
  const rows = low ? 4 : 6;
  const cols = low ? 7 : 10;
  const dx = 1.18 / cols;
  const dy = .57 / rows;
  const bright = ease(score.align, score.hold, t);
  const arr = [];
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.translate(sign * open * width * .94, -open * f * .2);
    ctx.rotate(sign * open * .35);
    const wall = ctx.createLinearGradient(0, -scale * .54, 0, scale * .51);
    wall.addColorStop(0, '#5440b100');
    wall.addColorStop(.35, '#4c5dbe69');
    wall.addColorStop(.52, '#c99aff54');
    wall.addColorStop(1, '#157fa600');
    ctx.beginPath();
    ctx.moveTo(...projection(0, -.57));
    for (let i = 1; i <= cols; i++) ctx.lineTo(...projection(i * sign * dx, -.57));
    for (let i = cols; i >= 0; i--) ctx.lineTo(...projection(i * sign * dx, .57));
    ctx.fillStyle = wall;
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i <= cols; i++) {
      const u = i * sign * dx;
      ctx.moveTo(...projection(u, -.57));
      ctx.lineTo(...projection(u, .57));
    }
    for (let j = -rows; j <= rows; j++) {
      ctx.moveTo(...projection(0, j * dy));
      for (let i = 1; i <= cols; i++) ctx.lineTo(...projection(sign * i * dx, j * dy));
    }
    line(ctx, '#a7edff35', .9);
    for (let lane = -2; lane <= 2; lane++) {
      ctx.beginPath();
      for (let k = 0; k <= 88; k++) {
        const u = sign * k / 75;
        const v = (.28 + lane * .032) * Math.sin(u * 5.3 + offset * 6);
        const p = projection(u, v);
        if (k === 0) ctx.moveTo(...p);
        else ctx.lineTo(...p);
      }
      if (!lane) line(ctx, '#ffbc4b48', 11);
      line(ctx, lane % 2 ? '#ffca6abb' : '#fff0be', lane === 0 ? 2.2 : .8);
    }
    for (let j = -rows; j < rows; j++) {
      for (let i = cols - 1; i >= 0; i--) {
        const key = 100 + i + j * 23 + sign * 780;
        const u = sign * (i + .5) * dx;
        const v = (j + .5) * dy;
        const [px, py] = projection(u, v);
        const r = scale * dy * (.24 + noise(key) * .46) / (1 + u * u);
        if (Math.abs(px) > width * .81 + r || Math.abs(py) > height * .86 + r) continue;
        const wave = Math.sin(t * .003 + u * 6 - v * 4);
        const hot = bright * Math.exp(-Math.hypot(u, v) * 2.5);
        if (noise(key + 19) < .39 || (low && i % 2 && j % 2)) {
          disc(ctx, px, py, 1 + .8 * wave, '#d0ecf6');
          continue;
        }
        ctx.save();
        ctx.globalAlpha *= .68 + .25 * wave + hot * .07;
        const type = Math.floor(noise(key + 32) * 4);
        ctx.translate(px, py);
        ctx.rotate(key * .73 + t * .00015);
        ctx.drawImage(sprites[type], -r, -r, r * 2, r * 2);
        if (hot > .23) {
          ctx.globalAlpha *= ease(.23, .61, hot);
          ctx.drawImage(sprites[[1,4,5][Math.abs(key) % 3]], -r, -r, r * 2, r * 2);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // At first the damage is confined to hairline paths between worlds.
  // The same vertices define independent shards at the downbeat.
  const crack = ease(score.fracture, score.hold, t);
  if (crack > 0) {
    const count = low ? 11 : 17;
    const travel = Math.max(0, (t - score.breach) / 890);
    for (let i = 0; i < count; i++) {
      const angle = TAU * (i + .22 * noise(i)) / count;
      let px = 0, py = 0;
      const radius = f * (.26 + noise(i + 93) * .58);
      for (let j = 1; j <= 7; j++) {
        const a = angle + .37 * (noise(37 * i + j) - .5);
        const d = radius * Math.min(crack, j / 7);
        const qx = Math.cos(a) * d, qy = Math.sin(a) * d;
        arr.push([px, py, qx, qy, i * 7 + j]);
        px = qx; py = qy;
        if (j / 7 >= crack) break;
      }
    }
    ctx.beginPath();
    for (const [ax, ay, bx, by, id] of arr) {
      const k = 1 + travel * (1 + noise(id) * 10);
      ctx.moveTo(ax * k, ay * k);
      ctx.lineTo(bx * k, by * k);
    }
    line(ctx, '#fa830e42', 6);
    line(ctx, '#ffe598', 1.2);
    if (travel > 0) {
      for (const [ax, ay, bx, by, id] of arr) {
        const d = f * travel * (.21 + noise(id + 61) * 1.18);
        const angle = Math.atan2(by, bx) + .23 * travel;
        ctx.save();
        ctx.translate(ax + Math.cos(angle) * d, ay + Math.sin(angle) * d);
        ctx.rotate(travel * (noise(id + 21) - .5) * 11);
        ctx.scale(1 + travel, Math.cos(travel * 9 + id));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(bx - ax, by - ay);
        ctx.lineTo((ax - bx) * .25 - (by - ay) * .47, (bx - ax) * .38);
        ctx.closePath();
        ctx.fillStyle = ['#ffcd63cb', '#55467bac', '#80cfdf8e'][id % 3];
        ctx.fill();
        line(ctx, '#ffe7a9', 1.1);
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

export function shockwave(ctx, x, y, f, t) {
  const gather = ease(score.fracture, score.hold, t);
  const hold = ease(score.hold, score.breach, t);
  const burst = clamp((t - score.breach) / 910);
  if (!gather || burst === 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.12 + burst * .18);
  const r = f * (.008 + gather * .082 * (1 - hold) + burst ** .57 * .93);
  const peak = ease(score.breach - 85, score.breach, t) * (1 - burst);
  ctx.globalAlpha = gather * (1 - burst * burst);
  bloom(ctx, 0, 0, r * 1.99, peak ? '#ffb63290' : '#ffb6324d');
  // A jagged lightning seam, visually distinct from the later gold doorway.
  for (const sign of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 1; i <= 16; i++) {
      const offset = (noise(i + 30 * sign) - .5) * .12;
      ctx.lineTo(r * (offset + .15 * sign * i / 16), r * sign * i / 16);
    }
    line(ctx, '#ffca7066', 5 + peak * 7);
    line(ctx, '#fffde0', 1 + peak * 3);
  }
  ctx.scale(1, .021 + peak * .09);
  bloom(ctx, 0, 0, f * (.22 + peak * .88), '#fff5b8');
  ctx.restore();
}
