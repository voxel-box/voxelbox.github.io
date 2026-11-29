const sceneWidth = 960;
const sceneHeight = 548;
const paper = "#ebe9dd";
const ink = "#152327";
const mint = "#8cdec3";
const amber = "#f5aa72";
const cell = 9;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function noise(x, y, seed) {
  const mixed = Math.imul(x + seed, 374761393) + Math.imul(y - seed, 668265263);
  return ((Math.imul(mixed ^ (mixed >>> 13), 1274126177) >>> 0) / 4294967296);
}

function pixel(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, size, size);
}

function glyph(ctx, text, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function polygon(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  points.slice(1).forEach(point => ctx.lineTo(...point));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function hatch(ctx, points, base, highlight, marks, density, seed) {
  ctx.save();
  polygon(ctx, points, base);
  ctx.clip();
  const xs = points.map(point => point[0]);
  const ys = points.map(point => point[1]);
  for (let y = Math.min(...ys); y < Math.max(...ys); y += cell) {
    for (let x = Math.min(...xs); x < Math.max(...xs); x += cell) {
      const shade = noise(x, y, seed);
      if (shade < density) glyph(ctx, marks[Math.floor(shade * 100) % marks.length], x, y, highlight);
    }
  }
  ctx.restore();
}

function moon(ctx, x, y) {
  const step = 5;
  for (let row = -6; row <= 6; row++) {
    for (let col = -6; col <= 6; col++) {
      if ((row * row + col * col) > 39) continue;
      if ((row + 2) ** 2 + (col - 3) ** 2 < 33) continue;
      pixel(ctx, x + col * step, y + row * step, step, row > 1 ? "#cf885b" : "#a86242");
    }
  }
}

function cloud(ctx, centerX, centerY, width, seed) {
  const marks = ".·-~:='";
  for (let x = -width; x <= width; x += cell) {
    for (let y = -30; y <= 18; y += cell) {
      const swell = (x / width) ** 2 + (y / (y < 0 ? 30 : 19)) ** 2;
      const shade = noise(x, y, seed);
      if (swell + shade * .85 > 1.1 || shade < .15) continue;
      glyph(ctx, marks[Math.floor(shade * 100) % marks.length], centerX + x, centerY + y,
        y > 0 ? "#7f8c85" : "#a5aaa0");
    }
  }
}

const terrainLayers = [
  {
    seed: 11, baseline: 297, amplitude: 49, phase: .3, fill: null,
    start: "...:~-", end: "::+~-=", edge: "#7a8782", shadow: "#9aa59a", length: 93
  },
  {
    seed: 49, baseline: 337, amplitude: 52, phase: 1.9, fill: "#bac4b4",
    start: ".-/+×:", end: "/×|:=+", edge: "#395450", shadow: "#55706a", length: 125
  },
  {
    seed: 82, baseline: 412, amplitude: 46, phase: 4.2, fill: "#64837a",
    start: "/+×#·|", end: "#×%=:;", edge: ink, shadow: "#263f3e", length: 91
  },
  {
    seed: 104, baseline: 476, amplitude: 46, phase: 1.9, fill: ink,
    start: "/×#%+|", end: ".:·'-=", edge: "#263e3d", shadow: "#587873", length: 85
  }
];

function ridge(ctx, layer) {
  for (let x = 0; x < sceneWidth; x += cell) {
    const column = x / cell;
    const offset = (Math.sin(x / 95 + layer.phase) + Math.sin(x / 43 - layer.phase) * .38) * layer.amplitude;
    const steps = noise(Math.floor(column / 3), 0, layer.seed) * 15;
    const edge = Math.round((layer.baseline + offset - steps) / cell) * cell;
    if (layer.fill) {
      ctx.fillStyle = layer.fill;
      ctx.fillRect(x, edge + cell, cell, sceneHeight - edge);
    }
    const maximum = Math.min(edge + layer.length, sceneHeight + cell);
    for (let y = edge; y < maximum; y += cell) {
      const shade = noise(column, y / cell, layer.seed);
      if (shade < .2) continue;
      const marks = y < edge + cell * 3 ? layer.start : layer.end;
      const color = y < edge + cell * 2 ? layer.edge : layer.shadow;
      glyph(ctx, marks[Math.floor(shade * 100) % marks.length], x, y - 3, color);
    }
  }
}

function pine(ctx, x, base, height, color, lit) {
  const step = 4;
  const tiers = Math.floor(height / step);
  for (let row = 0; row < tiers; row++) {
    const y = base - height + row * step;
    const spread = Math.max(0, Math.floor(row * .3) - (row % 5 === 0 ? 1 : 0));
    for (let col = -spread; col <= spread; col++) {
      const shade = noise(x + col, y, 29);
      if (shade < .16 && row > 2) continue;
      pixel(ctx, x + step * col, y, step, col < 0 && shade > .65 ? lit : color);
    }
  }
  for (let y = base; y < base + 12; y += step) pixel(ctx, x, y, step, color);
}

function workshop(ctx) {
  hatch(ctx, [[335, 401], [532, 338], [722, 400], [542, 466]], "#a9b6a3", "#4d6b62", "/:·=+", .59, 13);
  hatch(ctx, [[335, 401], [542, 466], [542, 483], [335, 419]], "#3a5b54", "#7d9988", "×/-_", .46, 25);
  hatch(ctx, [[542, 466], [722, 400], [722, 418], [542, 483]], "#263f3e", "#628578", "#×:;", .51, 37);

  for (let step = 0; step < 16; step++) {
    ctx.fillStyle = step % 2 ? "#b6c4b1" : "#8ca493";
    ctx.fillRect(389 + step * 6, 424 - step * 2, 15, 3);
  }

  const roofLeft = [406, 284];
  const roofBack = [520, 241];
  const roofRight = [638, 280];
  const roofFront = [523, 325];
  const baseLeft = [406, 377];
  const baseRight = [638, 374];
  const baseFront = [523, 419];
  hatch(ctx, [roofLeft, roofFront, baseFront, baseLeft], "#294840", "#638979", "·:|×+", .64, 31);
  hatch(ctx, [roofFront, roofRight, baseRight, baseFront], ink, "#42695b", "-+|:×", .7, 55);
  hatch(ctx, [roofLeft, roofBack, roofRight, roofFront], "#427267", "#78aa94", "×+/-·", .79, 73);
  polygon(ctx, [[406, 284], [523, 325], [638, 280], [638, 290], [523, 335], [406, 294]], "#679884");
  polygon(ctx, [[408, 283], [520, 242], [636, 280], [523, 323]], "#527f70");

  hatch(ctx, [[441, 281], [519, 252], [605, 280], [524, 310]], "#285650", "#6c9d87", "·:/+=", .86, 47);
  polygon(ctx, [[442, 281], [518, 253], [525, 255], [448, 283]], mint);
  polygon(ctx, [[447, 282], [524, 308], [599, 280], [605, 282], [524, 312], [441, 284]], "#74b5a0");

  polygon(ctx, [[429, 315], [501, 340], [501, 381], [429, 356]], "#19332f");
  for (let index = 0; index < 6; index++) {
    const x = 435 + index * 10;
    const y = 324 + Math.round(index * 3.5);
    ctx.fillStyle = index % 2 ? "#507e70" : "#6ea68c";
    ctx.fillRect(x, y, 3, 25);
  }
  polygon(ctx, [[431, 351], [499, 375], [499, 380], [431, 356]], "#78aa94");

  polygon(ctx, [[545, 343], [619, 314], [619, 362], [545, 391]], "#0e1b1a");
  polygon(ctx, [[552, 347], [612, 323], [612, 356], [552, 380]], "#803f30");
  for (let index = 0; index < 12; index++) {
    const x = 552 + index * 5;
    const y = 347 - index * 2;
    ctx.fillStyle = index % 4 === 0 ? "#ab6247" : amber;
    ctx.fillRect(x, y, 5, 30);
    ctx.fillStyle = index % 4 === 0 ? "#613b32" : "#e38e5c";
    ctx.fillRect(x, y + 14, 5, 3);
  }
  polygon(ctx, [[550, 378], [613, 353], [621, 358], [552, 385]], "#ca815a");

  hatch(ctx, [[629, 386], [653, 376], [671, 382], [648, 392]], "#548777", "#94c5ad", "++·/", .62, 51);
  polygon(ctx, [[629, 386], [648, 392], [648, 416], [629, 410]], "#356154");
  polygon(ctx, [[648, 392], [671, 382], [671, 406], [648, 416]], "#203b36");
  pixel(ctx, 657, 397, 5, mint);

  ctx.fillStyle = "#243c36";
  ctx.fillRect(579, 213, 5, 62);
  ctx.fillRect(581, 228, 23, 3);
  ctx.fillRect(593, 221, 3, 14);
  pixel(ctx, 578, 211, 7, "#a15e44");
}

function drawLandscape(ctx) {
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, sceneWidth, sceneHeight);
  ctx.font = "600 12px ui-monospace, monospace";
  ctx.textBaseline = "top";

  cloud(ctx, 113, 157, 104, 81);
  cloud(ctx, 309, 98, 107, 65);
  cloud(ctx, 705, 192, 148, 46);
  cloud(ctx, 911, 107, 121, 97);
  moon(ctx, 761, 117);

  for (let i = 0; i < 69; i++) {
    const x = Math.round(noise(i, 0, 10) * sceneWidth / cell) * cell;
    const y = Math.round(noise(i, 0, 16) * 245 / cell) * cell + 8;
    glyph(ctx, i % 9 === 0 ? "+" : "·", x, y, i % 9 === 0 ? "#717f78" : "#9da69c");
  }

  terrainLayers.forEach(layer => ridge(ctx, layer));

  hatch(ctx, [[0, 469], [127, 426], [255, 389], [321, 393], [181, 442], [85, 488], [112, 522], [231, 548], [0, 548]],
    "#6f9a8b", "#b9d0bb", "-_=:.·", .78, 28);
  hatch(ctx, [[0, 527], [117, 498], [225, 504], [294, 493], [334, 528], [512, 548], [0, 548]],
    ink, "#4f7067", "-=×#·/", .66, 62);

  for (const [x, y, height] of [[165, 393, 49], [187, 400, 31], [248, 402, 28], [307, 414, 58], [342, 390, 34], [717, 392, 44], [742, 413, 59], [781, 395, 37], [801, 405, 74], [857, 429, 46]]) {
    pine(ctx, x, y, height, "#244440", "#58796e");
  }

  workshop(ctx);

  for (const [x, y, height] of [[15, 495, 63], [68, 515, 52], [107, 506, 87], [152, 526, 61], [263, 523, 34], [785, 507, 54], [828, 520, 88], [879, 515, 64], [924, 488, 85], [948, 521, 53]]) {
    pine(ctx, x, y, height, ink, "#42645b");
  }

  for (const [x, y] of [[386, 423], [477, 431], [507, 443], [691, 413], [715, 394]]) {
    ctx.fillStyle = "#344a42";
    ctx.fillRect(x, y, 3, 7);
    pixel(ctx, x, y - 2, 3, mint);
  }
}

const lights = [
  {x: 217, y: 132, color: "#5e8074", timing: 0},
  {x: 584, y: 115, color: "#658577", timing: 1.1},
  {x: 834, y: 159, color: "#6b8579", timing: 1.9},
  {x: 581, y: 213, color: amber, timing: .4},
  {x: 657, y: 399, color: mint, timing: 2.7}
];

function mount(canvas) {
  const backdrop = document.createElement("canvas");
  const ctx = canvas.getContext("2d", {alpha: false});
  const base = backdrop.getContext("2d", {alpha: false});
  if (!ctx || !base) return;

  let inView = false;
  let timer = 0;
  let scale = 1;
  let left = 0;
  let top = 0;

  function paintLights(time) {
    for (const light of lights) {
      const x = Math.max(0, Math.floor((light.x - 7) * scale + left));
      const y = Math.max(0, Math.floor((light.y - 7) * scale + top));
      const size = Math.ceil(15 * scale + 1);
      ctx.drawImage(backdrop, x, y, size, size, x, y, size, size);
    }
    ctx.setTransform(scale, 0, 0, scale, left, top);
    for (const light of lights) {
      ctx.globalAlpha = .55 + Math.sin(time + light.timing) * .35;
      ctx.fillStyle = light.color;
      ctx.fillRect(light.x - 4, light.y, 9, 1);
      ctx.fillRect(light.x, light.y - 4, 1, 9);
      ctx.fillRect(light.x - 1, light.y - 1, 3, 3);
    }
    ctx.globalAlpha = 1;
    ctx.resetTransform();
  }

  function allowed() {
    return inView && !document.hidden && !reduced.matches && !document.body.hasAttribute("data-glass-paused");
  }

  function pulse() {
    timer = 0;
    if (!allowed()) return;
    paintLights(performance.now() / 1150);
    timer = window.setTimeout(pulse, 225);
  }

  function sync() {
    if (allowed()) {
      if (!timer) pulse();
    } else {
      window.clearTimeout(timer);
      timer = 0;
      if (inView && !document.hidden) paintLights(0);
    }
  }

  function fit() {
    const {width, height} = canvas.getBoundingClientRect();
    if (!(width && height)) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(width * ratio));
    const h = Math.max(1, Math.round(height * ratio));
    if (w === backdrop.width && h === backdrop.height && canvas.hasAttribute("data-voxel-ready")) return;

    canvas.width = backdrop.width = w;
    canvas.height = backdrop.height = h;
    scale = Math.max(w / sceneWidth, h / sceneHeight);
    left = Math.round((w - sceneWidth * scale) / 2);
    top = Math.round((h - sceneHeight * scale) / 2);
    base.setTransform(scale, 0, 0, scale, left, top);
    drawLandscape(base);
    ctx.drawImage(backdrop, 0, 0);
    paintLights(0);
    canvas.setAttribute("data-voxel-ready", "");
  }

  fit();
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener("visibilitychange", sync);
  addEventListener("voxelbox-motion-change", sync);
  addEventListener("resize", fit, {passive: true});
  reduced.addEventListener("change", sync);
}

document.querySelectorAll("canvas[data-voxel-terrain]").forEach(mount);
