export const C = {
  cloudLight: 'var(--px-cloud-light, #f4fcf9)',
  cloudMid: 'var(--px-cloud-mid, #d5edf3)',
  cloudShadow: 'var(--px-cloud-shadow, #b3d5e7)',
  stoneLight: 'var(--px-stone-light, #b8c2c8)',
  stoneMid: 'var(--px-stone-mid, #88949c)',
  stoneDark: 'var(--px-stone-dark, #58646e)',
  stoneDeep: 'var(--px-stone-deep, #333d46)',
  stoneFace: 'var(--px-stone-face, #d5dee3)',
  mossDark: 'var(--px-moss-dark, #5a8257)',
  mossMid: 'var(--px-moss-mid, #72944d)',
  mossLight: 'var(--px-moss-light, #8aad53)',
  runeGlow: 'var(--px-rune-glow, #66c2e9)',
  runeCore: 'var(--px-rune-core, #f4fcf9)',
  woodLight: 'var(--px-wood-light, #a87b4f)',
  woodMid: 'var(--px-wood-mid, #7d5634)',
  woodDark: 'var(--px-wood-dark, #573922)',
  woodDeep: 'var(--px-wood-deep, #382315)',
  woodFace: 'var(--px-wood-face, #f0ead8)',
  ropeLight: 'var(--px-rope-light, #c9ae7b)',
  ropeDark: 'var(--px-rope-dark, #7d623b)'
};

export function makeGrid(h, w) {
  return Array.from({ length: h }, () => Array(w).fill(null));
}

export function rle(grid) {
  const rects = [];
  const h = grid.length;
  const w = grid[0]?.length ?? 0;
  for (let y = 0; y < h; y++) {
    let x = 0;
    while (x < w) {
      const fill = grid[y][x];
      if (!fill) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < w && grid[y][end] === fill) end++;
      rects.push({ x, y, w: end - x, fill });
      x = end;
    }
  }
  return rects;
}

export function plotPts(grid, pts, color) {
  const h = grid.length;
  const w = grid[0]?.length ?? 0;
  for (const [x, y] of pts) {
    if (y >= 0 && y < h && x >= 0 && x < w) grid[y][x] = color;
  }
}

export function addMoss(grid, cx, cy, rx, ry, skip) {
  const h = grid.length;
  const w = grid[0]?.length ?? 0;
  for (let y = Math.max(0, cy - ry); y <= Math.min(h - 1, cy + ry); y++) {
    for (let x = Math.max(0, cx - rx); x <= Math.min(w - 1, cx + rx); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1 && grid[y][x] && grid[y][x] !== skip) {
        grid[y][x] = y < cy ? C.mossLight : y === cy ? C.mossMid : C.mossDark;
      }
    }
  }
}

export function drawShard(grid, x0, y0, w, h) {
  const gh = grid.length;
  const gw = grid[0]?.length ?? 0;
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      if (x < 0 || x >= gw || y < 0 || y >= gh) continue;
      if (w >= 4 && h >= 3 && ((x === x0 && y === y0 + h - 1) || (x === x0 + w - 1 && y === y0))) {
        continue;
      }
      grid[y][x] =
        y === y0 ? C.stoneLight : y === y0 + h - 1 ? C.stoneDeep : x === x0 ? C.stoneMid : C.stoneDark;
    }
  }
}

export function fillPuffs(mask, puffs, threshold = 1) {
  const h = mask.length;
  const w = mask[0]?.length ?? 0;
  for (const p of puffs) {
    for (let y = Math.max(0, Math.floor(p.cy - p.ry)); y <= Math.min(h - 1, Math.ceil(p.cy + p.ry)); y++) {
      for (let x = Math.max(0, Math.floor(p.cx - p.rx)); x <= Math.min(w - 1, Math.ceil(p.cx + p.rx)); x++) {
        const dx = (x - p.cx) / p.rx;
        const dy = (y - p.cy) / p.ry;
        if (dx * dx + dy * dy <= threshold) mask[y][x] = true;
      }
    }
  }
}

export function renderPixelSvg({ w, h, rects, runes, stretch = false, className = '' }) {
  const par = stretch ? ' preserveAspectRatio="none"' : '';
  const body = rects
    .map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="1" fill="${r.fill}"/>`)
    .join('');
  const runeLayer = runes
    ? `<g class="rune-glow">${runes
        .map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="1" fill="${r.fill}"/>`)
        .join('')}</g>`
    : '';
  return `<svg viewBox="0 0 ${w} ${h}"${par} shape-rendering="crispEdges" aria-hidden="true" class="${className}">${body}${runeLayer}</svg>`;
}

export const CAP_W = 120;
export const CLOUD_TOP_H = 14;
export const CLOUD_BOT_H = 12;
export const CLOUD_SIDE_W = 8;
export const CLOUD_SIDE_H = 56;
export const STONE_TOP_H = 16;
export const STONE_BOT_H = 12;
export const WOOD_TOP_H = 13;
export const WOOD_BOT_H = 10;

function buildCloudTop() {
  const mask = Array.from({ length: CLOUD_TOP_H }, (_, y) =>
    Array(CAP_W).fill(y >= CLOUD_TOP_H - 3)
  );
  fillPuffs(mask, [
    { cx: 12, cy: 13, rx: 13, ry: 9 },
    { cx: 30, cy: 12, rx: 16, ry: 11 },
    { cx: 52, cy: 11, rx: 20, ry: 11 },
    { cx: 76, cy: 12, rx: 18, ry: 10 },
    { cx: 96, cy: 12, rx: 15, ry: 10 },
    { cx: 111, cy: 13, rx: 10, ry: 8 }
  ]);
  const grid = makeGrid(CLOUD_TOP_H, CAP_W);
  for (let y = 0; y < CLOUD_TOP_H; y++) {
    for (let x = 0; x < CAP_W; x++) {
      if (!mask[y][x]) continue;
      const n =
        (y > 0 && mask[y - 1][x] ? 1 : 0) +
        (y < CLOUD_TOP_H - 1 && mask[y + 1][x] ? 1 : 0) +
        (x > 0 && mask[y][x - 1] ? 1 : 0) +
        (x < CAP_W - 1 && mask[y][x + 1] ? 1 : 0);
      if (y === CLOUD_TOP_H - 1 || n >= 2) grid[y][x] = C.cloudLight;
    }
  }
  return rle(grid);
}

function buildCloudBot() {
  const mask = Array.from({ length: CLOUD_BOT_H }, (_, y) => Array(CAP_W).fill(y <= 2));
  fillPuffs(mask, [
    { cx: 11, cy: 1, rx: 12, ry: 8 },
    { cx: 30, cy: 1, rx: 17, ry: 10 },
    { cx: 56, cy: 1, rx: 22, ry: 11 },
    { cx: 83, cy: 1, rx: 19, ry: 10 },
    { cx: 104, cy: 1, rx: 15, ry: 9 }
  ]);
  const grid = makeGrid(CLOUD_BOT_H, CAP_W);
  for (let x = 0; x < CAP_W; x++) {
    let botY = -1;
    for (let y = CLOUD_BOT_H - 1; y >= 0; y--) {
      if (mask[y][x]) {
        botY = y;
        break;
      }
    }
    if (botY === -1) continue;
    for (let y = 0; y <= botY; y++) {
      if (!mask[y][x]) continue;
      const d = botY - y;
      grid[y][x] =
        d <= 2
          ? C.cloudShadow
          : d === 3
            ? (x + y) % 2 === 0
              ? C.cloudShadow
              : C.cloudMid
            : d <= 5
              ? C.cloudMid
              : C.cloudLight;
    }
  }
  return rle(grid);
}

function buildCloudSide(side) {
  const cx = side === 'left' ? CLOUD_SIDE_W - 1 : 0;
  const mask = Array.from({ length: CLOUD_SIDE_H }, () =>
    Array.from({ length: CLOUD_SIDE_W }, (_, x) => (side === 'left' ? x >= CLOUD_SIDE_W - 3 : x <= 2))
  );
  fillPuffs(mask, [
    { cx, cy: 8, rx: 6, ry: 9 },
    { cx, cy: 22, rx: 7, ry: 10 },
    { cx, cy: 36, rx: 6.5, ry: 9 },
    { cx, cy: 48, rx: 5.5, ry: 8 }
  ]);
  const grid = makeGrid(CLOUD_SIDE_H, CLOUD_SIDE_W);
  for (let y = 0; y < CLOUD_SIDE_H; y++) {
    for (let x = 0; x < CLOUD_SIDE_W; x++) {
      if (!mask[y][x]) continue;
      const outer = side === 'left' ? x <= 2 : x >= CLOUD_SIDE_W - 3;
      grid[y][x] =
        (y >= CLOUD_SIDE_H - 9 && outer) || (y >= CLOUD_SIDE_H - 4 && (x + y) % 2 === 0)
          ? C.cloudMid
          : C.cloudLight;
    }
  }
  return rle(grid);
}

function stampRails(body, y) {
  body[y][0] = C.stoneLight;
  body[y][1] = C.stoneMid;
  body[y][CAP_W - 2] = C.stoneDark;
  body[y][CAP_W - 1] = C.stoneDeep;
}

function buildStoneTop() {
  const body = makeGrid(STONE_TOP_H, CAP_W);
  const runes = makeGrid(STONE_TOP_H, CAP_W);
  const bounds = [
    [16, 94], [10, 98], [6, 102], [3, 105], [1, 109], [0, 113], [0, 113]
  ];
  for (let y = 0; y < STONE_TOP_H; y++) {
    const [x0, x1] = bounds[y] ?? [0, CAP_W - 1];
    for (let x = x0; x <= x1; x++) {
      if (y <= 6 && x >= 100 + y * 2) continue;
      if (y >= 11 && x >= 2 && x <= CAP_W - 3) {
        body[y][x] = y === 11 ? C.stoneDark : C.stoneFace;
      } else {
        body[y][x] = y <= 1 || x <= x0 + 2 ? C.stoneLight : x >= x1 - 2 ? C.stoneDark : C.stoneMid;
      }
    }
    if (y >= 11) stampRails(body, y);
  }
  drawShard(body, 107, 1, 8, 4);
  plotPts(body, [
    [22, 2], [23, 3], [24, 4], [24, 5], [25, 6], [26, 7], [27, 8], [28, 9],
    [84, 3], [85, 4], [85, 5], [86, 6], [87, 7], [88, 8], [89, 9]
  ], C.stoneDeep);
  addMoss(body, 15, 7, 7, 2, C.stoneFace);
  addMoss(body, 95, 8, 7, 2, C.stoneFace);

  const cx = 60;
  plotPts(runes, [
    [cx - 1, 2], [cx, 2], [cx - 2, 3], [cx + 1, 3], [cx - 3, 4], [cx + 2, 4],
    [cx - 4, 5], [cx + 3, 5], [cx - 3, 6], [cx + 2, 6], [cx - 2, 7], [cx + 1, 7],
    [cx - 1, 8], [cx, 8], [cx - 7, 5], [cx - 6, 5], [cx + 5, 5], [cx + 6, 5]
  ], C.runeGlow);
  plotPts(runes, [
    [cx - 1, 4], [cx, 4], [cx - 2, 5], [cx - 1, 5], [cx, 5], [cx + 1, 5], [cx - 1, 6], [cx, 6]
  ], C.runeCore);

  return { body: rle(body), runes: rle(runes) };
}

function buildStoneBot() {
  const body = makeGrid(STONE_BOT_H, CAP_W);
  const runes = makeGrid(STONE_BOT_H, CAP_W);
  for (let y = 0; y < STONE_BOT_H; y++) {
    const inset = y >= 4 ? (y - 3) * 3 : 0;
    const x0 = inset;
    const x1 = CAP_W - 1 - inset;
    for (let x = x0; x <= x1; x++) {
      if (y === 9 && (x === 22 || x === 23 || x === 94 || x === 95)) continue;
      if (y === 11 && (x < 32 || x > 88)) continue;
      if (y <= 1 && x >= 2 && x <= CAP_W - 3) {
        body[y][x] = y === 1 ? C.stoneLight : C.stoneFace;
      } else {
        body[y][x] = y >= 8 || x >= x1 - 2 ? C.stoneDeep : y >= 5 ? C.stoneDark : x <= x0 + 2 ? C.stoneLight : C.stoneMid;
      }
    }
    if (y <= 1) stampRails(body, y);
  }
  addMoss(body, 14, 4, 6, 2, C.stoneFace);
  addMoss(body, 106, 4, 6, 2, C.stoneFace);
  plotPts(runes, [
    [40, 5], [41, 5], [44, 5], [45, 5], [74, 5], [75, 5], [78, 5], [79, 5],
    [56, 6], [57, 7], [61, 7], [62, 6]
  ], C.runeGlow);
  plotPts(runes, [[58, 8], [59, 8], [60, 8]], C.runeCore);

  return { body: rle(body), runes: rle(runes) };
}

function stampWoodRails(body, y) {
  body[y][0] = C.woodLight;
  body[y][1] = C.woodMid;
  body[y][CAP_W - 2] = C.woodDark;
  body[y][CAP_W - 1] = C.woodDeep;
}

function drawWoodDowel(body, x0, y0) {
  for (let y = y0; y < y0 + 2; y++) {
    for (let x = x0; x < x0 + 3; x++) {
      body[y][x] = x === x0 && y === y0 ? C.woodLight : C.woodDeep;
    }
  }
}

function buildWoodTop() {
  const body = makeGrid(WOOD_TOP_H, CAP_W);

  // Subtle raised center wooden keystone (y = 0)
  for (let x = 52; x <= 67; x++) {
    body[0][x] = x === 52 || x === 67 ? C.woodMid : C.woodLight;
  }

  // Horizontal timber crossbeam (y = 1..8)
  for (let y = 1; y <= 8; y++) {
    const x0 = y === 1 ? 2 : y === 8 ? 1 : 0;
    const x1 = y === 1 ? 117 : y === 8 ? 118 : 119;
    for (let x = x0; x <= x1; x++) {
      if (y <= 2) body[y][x] = C.woodLight;
      else if (y === 7) body[y][x] = C.woodDark;
      else if (y === 8) body[y][x] = C.woodDeep;
      else body[y][x] = C.woodMid;
    }
  }

  // Horizontal wood-grain dashes
  for (let x = 10; x <= 14; x++) body[3][x] = C.woodDark;
  for (let x = 18; x <= 25; x++) body[5][x] = C.woodDark;
  for (let x = 31; x <= 41; x++) body[4][x] = C.woodDark;
  for (let x = 44; x <= 50; x++) body[3][x] = C.woodLight;
  for (let x = 57; x <= 66; x++) body[5][x] = C.woodDark;
  for (let x = 72; x <= 80; x++) body[4][x] = C.woodLight;
  for (let x = 83; x <= 90; x++) body[6][x] = C.woodDark;
  for (let x = 95; x <= 101; x++) body[3][x] = C.woodDark;
  for (let x = 104; x <= 109; x++) body[4][x] = C.woodDark;

  // Corner dowels
  drawWoodDowel(body, 5, 4);
  drawWoodDowel(body, 112, 4);

  // Seamless join to dialog face (y = 9..12)
  for (let y = 9; y <= 12; y++) {
    for (let x = 2; x <= CAP_W - 3; x++) {
      body[y][x] = y === 9 ? C.woodDark : C.woodFace;
    }
    stampWoodRails(body, y);
  }

  return rle(body);
}

function buildWoodBot() {
  const body = makeGrid(WOOD_BOT_H, CAP_W);

  // Seamless join from dialog face (y = 0..1)
  for (let y = 0; y <= 1; y++) {
    for (let x = 2; x <= CAP_W - 3; x++) {
      body[y][x] = y === 0 ? C.woodFace : C.woodLight;
    }
    stampWoodRails(body, y);
  }

  // Matching bottom timber crossbeam (y = 2..8)
  for (let y = 2; y <= 8; y++) {
    const x0 = y === 8 ? 2 : 0;
    const x1 = y === 8 ? 117 : 119;
    for (let x = x0; x <= x1; x++) {
      if (y === 2) body[y][x] = C.woodLight;
      else if (y <= 5) body[y][x] = C.woodMid;
      else if (y === 6) body[y][x] = C.woodDark;
      else body[y][x] = C.woodDeep;
    }
  }

  // Horizontal wood-grain dashes
  for (let x = 11; x <= 15; x++) body[3][x] = C.woodDark;
  for (let x = 19; x <= 26; x++) body[5][x] = C.woodDark;
  for (let x = 30; x <= 39; x++) body[4][x] = C.woodDark;
  for (let x = 48; x <= 56; x++) body[3][x] = C.woodLight;
  for (let x = 62; x <= 71; x++) body[5][x] = C.woodDark;
  for (let x = 78; x <= 86; x++) body[4][x] = C.woodLight;
  for (let x = 92; x <= 99; x++) body[3][x] = C.woodDark;
  for (let x = 104; x <= 109; x++) body[4][x] = C.woodDark;

  // Corner dowels
  drawWoodDowel(body, 5, 4);
  drawWoodDowel(body, 112, 4);

  // Stepped bottom shadow (y = 9)
  for (let x = 8; x <= 111; x++) {
    body[9][x] = C.woodDeep;
  }

  return rle(body);
}

export const CLOUD_TOP_RECTS = buildCloudTop();
export const CLOUD_BOT_RECTS = buildCloudBot();
export const CLOUD_SIDE_L_RECTS = buildCloudSide('left');
export const CLOUD_SIDE_R_RECTS = buildCloudSide('right');
const _stoneTop = buildStoneTop();
const _stoneBot = buildStoneBot();
export const STONE_TOP_RECTS = _stoneTop.body;
export const STONE_TOP_RUNES = _stoneTop.runes;
export const STONE_BOT_RECTS = _stoneBot.body;
export const STONE_BOT_RUNES = _stoneBot.runes;
export const WOOD_TOP_RECTS = buildWoodTop();
export const WOOD_BOT_RECTS = buildWoodBot();

/**
 * Procedural pixel-stepped hardware bezel generator.
 * Uses CSS custom properties by default so the output adapts to light/dark themes.
 */
export function buildBezelFrame({
  w = 64,
  h = 32,
  notch = 2,
  stroke = 'var(--px-border-strong, #5eaee6)',
  fill = 'var(--px-surface, #10141c)',
  accent = 'var(--px-accent, #5eaee6)',
  cornerTicks = true
} = {}) {
  const grid = makeGrid(h, w);
  const n = Math.max(0, Math.min(notch, Math.floor(Math.min(w, h) / 4)));

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cutTL = x + y < n;
      const cutTR = (w - 1 - x) + y < n;
      const cutBL = x + (h - 1 - y) < n;
      const cutBR = (w - 1 - x) + (h - 1 - y) < n;
      if (cutTL || cutTR || cutBL || cutBR) continue;

      const onEdge =
        x === 0 ||
        x === w - 1 ||
        y === 0 ||
        y === h - 1 ||
        x + y === n ||
        (w - 1 - x) + y === n ||
        x + (h - 1 - y) === n ||
        (w - 1 - x) + (h - 1 - y) === n;

      grid[y][x] = onEdge ? stroke : fill;
    }
  }

  if (cornerTicks && w >= 12 && h >= 12) {
    const o = Math.max(2, n);
    plotPts(
      grid,
      [
        [o, o], [o + 1, o], [o, o + 1],
        [w - 1 - o, o], [w - 2 - o, o], [w - 1 - o, o + 1],
        [o, h - 1 - o], [o + 1, h - 1 - o], [o, h - 2 - o],
        [w - 1 - o, h - 1 - o], [w - 2 - o, h - 1 - o], [w - 1 - o, h - 2 - o]
      ],
      accent
    );
  }

  return rle(grid);
}

export function renderBezelSvg(options = {}) {
  const { w = 64, h = 32, stretch = false, className = 'px-bezel-svg' } = options;
  const rects = buildBezelFrame(options);
  return renderPixelSvg({ w, h, rects, stretch, className });
}

export function svgToDataUri(svg) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
