// The two sets of yarn cross at right angles on a 35-unit diagonal pitch.
// Each canvas is drawn once, so pulling the yarn apart only composites layers.
export const yarns = [
  "#cf9af8",
  "#eaa776",
  "#ed719d",
  "#69b4fa",
  "#93a0fc",
  "#66cece",
  "#e686bb",
  "#c8a0ff",
];

export function thread(index: number) {
  return yarns[index % yarns.length];
}

export function drawBand(
  canvas: HTMLCanvasElement,
  index: number,
  rows: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const right = index >= rows;
  const i = index % rows;
  const pitch = 105 / Math.max(1, rows - 1);
  const row = (i * pitch) / 35;
  const start = ((i + 0.5) * 540) / rows;
  const x = 360 - row * 35,
    y = 79 + row * 35;
  // Sample cubic segments at unit arc length without querying the DOM per fibre.
  const middle: { x: number; y: number }[] = [];
  let previous = { x: 0, y: start },
    distance = 0;
  function add(px: number, py: number) {
    const step = Math.hypot(px - previous.x, py - previous.y);
    while (middle.length < distance + step) {
      const t = (middle.length - distance) / step;
      middle.push({
        x: previous.x + (px - previous.x) * t,
        y: previous.y + (py - previous.y) * t,
      });
    }
    distance += step;
    previous = { x: px, y: py };
  }
  function curve(
    a: number,
    b: number,
    c: number,
    d: number,
    endX: number,
    endY: number,
  ) {
    const from = previous;
    for (let step = 1; step <= 96; step++) {
      const t = step / 96,
        u = 1 - t;
      add(
        u ** 3 * from.x + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * endX,
        u ** 3 * from.y + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * endY,
      );
    }
  }
  const bend = 100 - Math.max(0, row - 1) * 20;
  curve(120, start, x - bend, y - bend, x, y);
  const origin = distance;
  add(x + 185, y + 185);
  curve(
    x + 235,
    y + 235,
    x + 277 - 30 * row,
    y + 260 + row * 12,
    x + 257 - row * 33,
    y + 315 + row * 5,
  );
  const length = middle.length;
  const last = middle[length - 1];
  const crossings = Array.from(
    { length: rows },
    (_, j) => origin + Math.SQRT2 * (40 + j * pitch),
  );
  ctx.reset();

  ctx.scale(canvas.width / 800, canvas.height / 540);
  if (right) {
    ctx.translate(800, 0);
    ctx.scale(-1, 1);
  }
  let seed = 31 + index;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const radius = Math.min(20, pitch * 0.57);
  const samples = middle.map((p, n) => {
    const next = middle[n + 1] ?? last;
    const a = Math.atan2(next.y - p.y, next.x - p.x);
    const tail = Math.max(0, (n - origin - 250) / (length - origin - 250));
    const spread = Math.min(1, n / origin);
    const width =
      radius *
      (0.05 + 0.95 * Math.sin((spread * Math.PI) / 2) ** 1.7) *
      (1 - 0.95 * tail);
    return { p, dx: -Math.sin(a), dy: Math.cos(a), width, tail, spread };
  });
  const tint = thread(index);
  const shine = ctx.createLinearGradient(0, 0, x, 0);
  shine.addColorStop(0, tint + "44");
  shine.addColorStop(0.48, tint);
  shine.addColorStop(0.76, "#fff3ed");
  shine.addColorStop(1, tint);
  for (let f = 0; f < 78; f++) {
    const loose = f >= 70;
    const offset = loose ? (random() - 0.5) * 3 : f / 35 - 1;
    const phase = random() * 6.28;
    const drift = (random() - 0.5) * 48;
    const stop = length - 1 - random() * 58;
    ctx.beginPath();
    for (let n = 0; n < stop; n += 4) {
      const { p, dx, dy, width, tail, spread } = samples[n];
      const d =
        offset * width +
        Math.sin(phase + n * 0.027) * (loose ? 9 : 0.48) * spread +
        drift * tail * tail +
        Math.sin(n * 0.018 + phase) *
          Math.sin(spread * Math.PI) *
          (loose ? 31 : 6);
      ctx.lineTo(p.x + dx * d, p.y + dy * d);
    }
    ctx.strokeStyle =
      loose || f % 9 === 0 ? shine : f % 4 === 0 ? "#201532" : tint;
    ctx.lineWidth = loose ? 0.6 : 1.15;
    ctx.globalAlpha = loose ? 0.62 : 0.48 + random() * 0.45;
    ctx.stroke();
  }
  // Crosswise picks catch the light on the crown and fall into shadow at each underpass.
  for (let n = 1; n < origin + 260; n += 3) {
    const { p, dx, dy, width } = samples[n];
    ctx.beginPath();
    ctx.moveTo(p.x - dx * width, p.y - dy * width);
    ctx.lineTo(p.x + dx * width + 1, p.y + dy * width - 1);
    ctx.strokeStyle = n % 2 === 1 ? "#fff4df" : "#281431";
    ctx.lineWidth = 0.7;
    ctx.globalAlpha = 0.18 + random() * 0.24;
    ctx.stroke();
  }
  // Keep intact yarn on the canvas. Only mask its underpasses once the
  // crossing strands have settled, so a pulled strand has no missing pieces.
  const holes: string[] = [];
  crossings.forEach((at, j) => {
    const over = (i + j) % 2 === 0;
    const { p } = samples[Math.round(at)];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.PI / 4);
    if (right && !over) {
      const cx = 800 - p.x,
        cy = p.y;
      const point = (x: number, y: number) =>
        `${(100 * x) / 800}% ${(100 * y) / 540}%`;
      const r = Math.SQRT2 * (radius + 1);
      holes.push(
        point(cx - r, cy),
        point(cx, cy - r),
        point(cx + r, cy),
        point(cx, cy + r),
        point(cx - r, cy),
        "0% 0%",
      );
    }
    const light = ctx.createLinearGradient(-pitch * 0.7, 0, pitch * 0.7, 0);
    light.addColorStop(0, "#160d2800");
    light.addColorStop(0.5, (right ? over : !over) ? "#fff4df66" : "#12091de8");
    light.addColorStop(1, "#160d2800");
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = 1;
    ctx.fillStyle = light;
    ctx.fillRect(-pitch * 0.7, -radius - 5, pitch * 1.4, 2 * radius + 10);
    ctx.restore();
  });

  if (holes.length) {
    canvas.style.setProperty(
      "--underpasses",
      `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${holes.join(",")})`,
    );
  }

  // Hit testing follows the bundle, with a little tolerance for narrow tails.
  return (px: number, py: number) => {
    const local = right ? 800 - px : px;
    for (let n = 0; n < samples.length - 32; n += 6) {
      const { p, width } = samples[n];
      if ((local - p.x) ** 2 + (py - p.y) ** 2 < (width + 5) ** 2) {
        return !(
          right &&
          crossings.some(
            (at, j) => (i + j) % 2 !== 0 && Math.abs(at - n) < radius,
          )
        );
      }
    }
    return false;
  };
}
