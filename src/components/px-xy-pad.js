const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-unit: var(--px-unit, 2px);
      --_px-bw: var(--px-bw, var(--_px-unit));
      --_px-surface: var(--px-surface, #11151c);
      --_px-surface-2: var(--px-surface-2, #1a202b);
      --_px-input: var(--px-surface-input, #0d1016);
      --_px-fg: var(--px-fg, #e6ecf5);
      --_px-muted: var(--px-fg-muted, #8795a8);
      --_px-border: var(--px-border, #293242);
      --_px-accent: var(--px-accent, #38bdf8);
      --_px-font-meta: var(--px-font-meta, 'Departure Mono', ui-monospace, monospace);
      --_px-font-mono: var(--px-font-mono, 'IBM Plex Mono', ui-monospace, monospace);
      display: inline-grid;
      gap: 0;
      user-select: none;
      touch-action: none;
      outline: none;
      border: var(--_px-bw) solid var(--_px-border);
      background-color: var(--_px-input);
      box-sizing: border-box;
    }

    :host([disabled]) {
      opacity: 0.5;
      pointer-events: none;
    }

    :host(:focus-visible) {
      outline: var(--_px-bw) solid var(--_px-accent);
      outline-offset: var(--_px-unit);
    }

    .stage {
      cursor: crosshair;
      display: block;
      width: calc(var(--_px-unit) * 49);
      height: calc(var(--_px-unit) * 33);
      max-width: 100%;
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
      image-rendering: pixelated;
      shape-rendering: crispEdges;
    }

    .bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--px-space-2, 8px);
      height: calc(var(--_px-unit) * 12);
      min-height: 24px;
      padding: 0 var(--px-space-2, 8px);
      background-color: var(--_px-surface-2);
      border-top: var(--_px-bw) solid var(--_px-border);
      font-family: var(--_px-font-mono);
      font-size: var(--px-text-xs, 12px);
      font-variant-numeric: tabular-nums;
      line-height: 1;
      color: var(--_px-fg);
    }

    .axis {
      color: var(--_px-muted);
      font-family: var(--_px-font-meta);
    }
  </style>
  <div class="stage" part="stage">
    <svg viewBox="0 0 49 33" shape-rendering="crispEdges" aria-hidden="true"></svg>
  </div>
  <div class="bar" part="readout">
    <span><span class="axis" data-lx>X</span> <strong data-vx>50</strong></span>
    <span><span class="axis" data-ly>Y</span> <strong data-vy>50</strong></span>
  </div>
`;

export class PxXyPad extends BaseElement {
  static observedAttributes = ['x', 'y', 'min-x', 'max-x', 'min-y', 'max-y', 'step', 'label-x', 'label-y', 'disabled'];

  #svg;
  #stage;
  #vx;
  #vy;
  #lx;
  #ly;
  #x = 50;
  #y = 50;
  #dragging = false;

  #updateFromPointer(e) {
    const rect = this.#stage.getBoundingClientRect();
    const rx = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const ry = 1 - Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    const nx = this.minX + rx * (this.maxX - this.minX);
    const ny = this.minY + ry * (this.maxY - this.minY);
    this.#commit(nx, ny, true);
  }

  #onMove = (e) => {
    if (!this.#dragging) return;
    this.#updateFromPointer(e);
  };

  #onUp = () => {
    if (!this.#dragging) return;
    this.#dragging = false;
    this.removeAttribute('data-dragging');
    window.removeEventListener('pointermove', this.#onMove);
    window.removeEventListener('pointerup', this.#onUp);
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#svg = root.querySelector('svg');
    this.#stage = root.querySelector('.stage');
    this.#vx = root.querySelector('[data-vx]');
    this.#vy = root.querySelector('[data-vy]');
    this.#lx = root.querySelector('[data-lx]');
    this.#ly = root.querySelector('[data-ly]');

    this.#stage.addEventListener('pointerdown', (e) => {
      if (this.hasAttribute('disabled')) return;
      e.preventDefault();
      this.focus();
      this.#dragging = true;
      this.setAttribute('data-dragging', '');
      this.#updateFromPointer(e);
      window.addEventListener('pointermove', this.#onMove);
      window.addEventListener('pointerup', this.#onUp);
    });

    this.addEventListener('keydown', (e) => {
      if (this.hasAttribute('disabled')) return;
      const mult = e.shiftKey ? 5 : 1;
      const s = this.step * mult;
      if (e.key === 'ArrowRight' || e.key === 'l') { e.preventDefault(); this.#commit(this.#x + s, this.#y, true); }
      else if (e.key === 'ArrowLeft' || e.key === 'h') { e.preventDefault(); this.#commit(this.#x - s, this.#y, true); }
      else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); this.#commit(this.#x, this.#y + s, true); }
      else if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); this.#commit(this.#x, this.#y - s, true); }
    });
  }

  connectedCallback() {
    if (!this.hasAttribute('tabindex')) this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;
    this.setAttribute('role', 'group');
    this.#x = this.#snap(Number(this.getAttribute('x') ?? 50), this.minX, this.maxX);
    this.#y = this.#snap(Number(this.getAttribute('y') ?? 50), this.minY, this.maxY);
    this.#render();
  }

  disconnectedCallback() { this.#onUp(); }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (name === 'x' && newVal !== null) this.#x = this.#snap(Number(newVal), this.minX, this.maxX);
    if (name === 'y' && newVal !== null) this.#y = this.#snap(Number(newVal), this.minY, this.maxY);
    if (name === 'disabled') this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;
    this.#render();
  }

  get minX() { return Number(this.getAttribute('min-x') ?? 0); }
  get maxX() { return Number(this.getAttribute('max-x') ?? 100); }
  get minY() { return Number(this.getAttribute('min-y') ?? 0); }
  get maxY() { return Number(this.getAttribute('max-y') ?? 100); }
  get step() { return Math.max(0.1, Number(this.getAttribute('step') ?? 1)); }
  get x() { return this.#x; }
  set x(v) { this.#commit(Number(v), this.#y, true); }
  get y() { return this.#y; }
  set y(v) { this.#commit(this.#x, Number(v), true); }

  #snap(val, min, max) {
    const s = Math.round((val - min) / this.step) * this.step + min;
    return Number(Math.min(max, Math.max(min, s)).toFixed(2));
  }

  #commit(nx, ny, emit) {
    const cx = this.#snap(nx, this.minX, this.maxX);
    const cy = this.#snap(ny, this.minY, this.maxY);
    if (cx === this.#x && cy === this.#y) return;
    this.#x = cx;
    this.#y = cy;
    this.#render();
    if (emit) {
      this.dispatchEvent(new CustomEvent('px-change', { bubbles: true, composed: true, detail: { x: cx, y: cy } }));
    }
  }

  #render() {
    if (!this.#svg) return;
    const rx = this.maxX === this.minX ? 0 : (this.#x - this.minX) / (this.maxX - this.minX);
    const ry = this.maxY === this.minY ? 0 : (this.#y - this.minY) / (this.maxY - this.minY);
    const px = Math.round(2 + rx * 44);
    const py = Math.round(30 - ry * 28);

    // Subtle integer pixel grid dots
    let dots = '';
    for (let gy = 4; gy < 33; gy += 4) {
      for (let gx = 4; gx < 49; gx += 4) {
        dots += `M${gx},${gy}h1v1h-1z`;
      }
    }

    let markup = `<path d="${dots}" fill="var(--_px-border)" opacity="0.55" />`;
    // Center reference axes
    markup += `<rect x="24" y="0" width="1" height="33" fill="var(--_px-border)" opacity="0.45" />`;
    markup += `<rect x="0" y="16" width="49" height="1" fill="var(--_px-border)" opacity="0.45" />`;
    // Live crosshair lines
    markup += `<rect x="${px}" y="0" width="1" height="33" fill="var(--_px-accent)" opacity="0.4" />`;
    markup += `<rect x="0" y="${py}" width="49" height="1" fill="var(--_px-accent)" opacity="0.4" />`;
    // 5x5 notched pixel reticle
    markup += `<path d="M${px - 1},${py - 2}h3v1h-3zM${px - 1},${py + 2}h3v1h-3zM${px - 2},${py - 1}h1v3h-1zM${px + 2},${py - 1}h1v3h-1z" fill="var(--_px-fg)" />`;
    markup += `<rect x="${px}" y="${py}" width="1" height="1" fill="var(--_px-accent)" />`;

    this.#svg.innerHTML = markup;
    this.#lx.textContent = this.getAttribute('label-x') || 'X';
    this.#ly.textContent = this.getAttribute('label-y') || 'Y';
    this.#vx.textContent = String(this.#x);
    this.#vy.textContent = String(this.#y);
  }
}

export function definePxXyPad(tagName = 'px-xy-pad') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxXyPad);
  }
}

definePxXyPad();
