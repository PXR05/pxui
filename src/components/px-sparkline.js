const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-unit: var(--px-unit, 2px);
      --_px-bw: var(--px-bw, var(--_px-unit));
      --_px-surface-2: var(--px-surface-2, #1a202b);
      --_px-input: var(--px-surface-input, #0d1016);
      --_px-fg: var(--px-fg, #e6ecf5);
      --_px-muted: var(--px-fg-muted, #8795a8);
      --_px-border: var(--px-border, #293242);
      --_px-accent: var(--px-accent, #38bdf8);
      --_px-font-meta: var(--px-font-meta, 'Departure Mono', ui-monospace, monospace);
      --_px-font-mono: var(--px-font-mono, 'IBM Plex Mono', ui-monospace, monospace);
      display: grid;
      gap: var(--px-space-1, 4px);
      width: 100%;
      box-sizing: border-box;
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      line-height: 1;
      font-variant-numeric: tabular-nums;
      color: var(--_px-muted);
    }

    .head[hidden] { display: none; }

    .frame {
      background-color: var(--_px-input);
      border: var(--_px-bw) solid var(--_px-border);
      padding: var(--_px-unit);
      box-sizing: border-box;
    }

    svg {
      display: block;
      width: 100%;
      height: calc(var(--_rows, 16) * var(--_px-unit));
      image-rendering: pixelated;
      shape-rendering: crispEdges;
    }
  </style>
  <div class="head" part="head">
    <span class="label"></span>
    <span class="val"></span>
  </div>
  <div class="frame" part="frame">
    <svg shape-rendering="crispEdges" preserveAspectRatio="none" aria-hidden="true"></svg>
  </div>
`;

export class PxSparkline extends BaseElement {
  static observedAttributes = ['values', 'mode', 'cols', 'rows', 'min', 'max', 'label', 'unit'];

  #head;
  #labelEl;
  #valEl;
  #svg;
  #data = [];

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#head = root.querySelector('.head');
    this.#labelEl = root.querySelector('.label');
    this.#valEl = root.querySelector('.val');
    this.#svg = root.querySelector('svg');
  }

  connectedCallback() {
    this.#parseValues();
    this.#render();
  }

  attributeChangedCallback(name) {
    if (name === 'values') this.#parseValues();
    this.#render();
  }

  #parseValues() {
    const raw = this.getAttribute('values') || '';
    const nums = raw.split(/[\s,]+/).map(Number).filter((n) => !Number.isNaN(n));
    if (nums.length) this.#data = nums;
  }

  push(val) {
    const n = Number(val);
    if (Number.isNaN(n)) return;
    const maxPts = Math.max(8, Number(this.getAttribute('cols') || 48));
    this.#data.push(n);
    while (this.#data.length > maxPts) this.#data.shift();
    this.#render();
  }

  #bresenham(x0, y0, x1, y1, out) {
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;
    while (true) {
      out.push([x, y]);
      if (x === x1 && y === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }

  #render() {
    if (!this.#svg) return;
    const cols = Math.max(12, Math.min(128, Number(this.getAttribute('cols') || 48)));
    const rows = Math.max(8, Math.min(48, Number(this.getAttribute('rows') || 16)));
    const mode = this.getAttribute('mode') || 'area';
    this.style.setProperty('--_rows', String(rows));
    this.#svg.setAttribute('viewBox', `0 0 ${cols} ${rows}`);

    const vals = this.#data.length ? this.#data : [12, 24, 18, 36, 48, 42, 60, 54, 72, 65, 50, 62];
    const min = this.hasAttribute('min') ? Number(this.getAttribute('min')) : Math.min(...vals);
    const max = this.hasAttribute('max') ? Number(this.getAttribute('max')) : Math.max(...vals);
    const span = Math.max(0.0001, max - min);

    const pts = vals.map((v, i) => {
      const x = vals.length === 1 ? 0 : Math.round((i / (vals.length - 1)) * (cols - 1));
      const y = Math.round((rows - 1) - ((v - min) / span) * (rows - 1));
      return [x, Math.min(rows - 1, Math.max(0, y))];
    });

    let markup = '';
    // Subtle midline pixel ticks
    const midY = Math.floor(rows / 2);
    let midPath = '';
    for (let x = 0; x < cols; x += 4) midPath += `M${x},${midY}h1v1h-1z`;
    markup += `<path d="${midPath}" fill="var(--_px-border)" opacity="0.6" />`;

    if (mode === 'bar') {
      let bars = '';
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i];
        const h = rows - y;
        bars += `M${x},${y}h1v${h}h-1z`;
      }
      markup += `<path d="${bars}" fill="var(--_px-accent)" />`;
    } else {
      const lineCells = [];
      for (let i = 0; i < pts.length - 1; i++) {
        this.#bresenham(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], lineCells);
      }
      if (pts.length === 1) lineCells.push(pts[0]);

      if (mode === 'area') {
        const topByX = new Array(cols).fill(rows);
        for (let i = 0; i < lineCells.length; i++) {
          const [x, y] = lineCells[i];
          if (y < topByX[x]) topByX[x] = y;
        }
        let dither = '';
        for (let x = 0; x < cols; x++) {
          for (let y = topByX[x] + 1; y < rows; y++) {
            if (((x + y) & 1) === 0) dither += `M${x},${y}h1v1h-1z`;
          }
        }
        if (dither) markup += `<path d="${dither}" fill="var(--_px-accent)" opacity="0.35" />`;
      }

      let linePath = '';
      for (let i = 0; i < lineCells.length; i++) {
        linePath += `M${lineCells[i][0]},${lineCells[i][1]}h1v1h-1z`;
      }
      markup += `<path d="${linePath}" fill="var(--_px-accent)" />`;
    }

    this.#svg.innerHTML = markup;

    const label = this.getAttribute('label') || '';
    const unit = this.getAttribute('unit') || '';
    const latest = vals[vals.length - 1];
    this.#head.hidden = !label && !unit;
    this.#labelEl.textContent = label;
    this.#valEl.textContent = `${latest}${unit}`;
  }
}

export function definePxSparkline(tagName = 'px-sparkline') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxSparkline);
  }
}

definePxSparkline();
