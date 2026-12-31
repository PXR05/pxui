const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-surface: var(--px-surface, #11151c);
      --_px-surface-2: var(--px-surface-2, #1a202b);
      --_px-input: var(--px-surface-input, #0d1016);
      --_px-fg: var(--px-fg, #e6ecf5);
      --_px-muted: var(--px-fg-muted, #8795a8);
      --_px-border: var(--px-border, #293242);
      --_px-border-strong: var(--px-border-strong, #38bdf8);
      --_px-accent: var(--px-accent, #38bdf8);
      --_px-unit: var(--px-unit, 2px);
      --_px-bw: var(--px-bw, var(--_px-unit));
      --_px-font-meta: var(--px-font-meta, 'Departure Mono', ui-monospace, monospace);
      --_px-font-mono: var(--px-font-mono, 'IBM Plex Mono', ui-monospace, monospace);
      display: inline-grid;
      justify-items: center;
      align-content: center;
      gap: var(--px-space-1, 4px);
      min-width: calc(var(--_px-unit) * 28);
      user-select: none;
      touch-action: none;
      cursor: ns-resize;
      outline: none;
      box-sizing: border-box;
    }

    :host([disabled]) {
      opacity: 0.5;
      pointer-events: none;
    }

    :host(:focus-visible) .dial {
      outline: var(--_px-bw) solid var(--_px-accent);
      outline-offset: var(--_px-unit);
    }

    .label {
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      line-height: 1;
      color: var(--_px-muted);
      text-align: center;
    }

    .dial {
      width: calc(var(--_px-unit) * 25);
      height: calc(var(--_px-unit) * 25);
      display: grid;
      place-items: center;
    }

    svg {
      display: block;
      width: calc(var(--_px-unit) * 25);
      height: calc(var(--_px-unit) * 25);
      image-rendering: pixelated;
      shape-rendering: crispEdges;
    }

    :host(:hover) .cap-rim,
    :host([data-dragging]) .cap-rim {
      fill: var(--_px-accent);
    }

    .readout {
      width: 100%;
      min-width: calc(var(--_px-unit) * 28);
      height: calc(var(--_px-unit) * 12);
      min-height: 22px;
      padding: 0 var(--px-space-1, 4px);
      display: grid;
      place-items: center;
      background-color: var(--_px-input);
      border: var(--_px-bw) solid var(--_px-border);
      font-family: var(--_px-font-mono);
      font-size: var(--px-text-xs, 12px);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--_px-fg);
      line-height: 1;
      box-sizing: border-box;
    }

    :host([data-dragging]) .readout {
      border-color: var(--_px-accent);
    }
  </style>
  <span class="label" part="label"></span>
  <div class="dial" part="dial">
    <svg viewBox="0 0 25 25" shape-rendering="crispEdges" aria-hidden="true"></svg>
  </div>
  <span class="readout" part="readout"></span>
`;

export class PxKnob extends BaseElement {
  static formAssociated = true;
  static observedAttributes = ['min', 'max', 'step', 'value', 'unit', 'label', 'disabled', 'name'];

  #internals;
  #svg;
  #readout;
  #labelEl;
  #value = 50;
  #defaultValue = 50;
  #dragStartY = 0;
  #dragStartVal = 50;
  #dragging = false;

  #onMove = (e) => {
    if (!this.#dragging) return;
    const dy = this.#dragStartY - e.clientY;
    const span = this.max - this.min;
    const next = this.#dragStartVal + (dy / 110) * span;
    this.#commit(next, true);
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
    this.#internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#svg = root.querySelector('svg');
    this.#readout = root.querySelector('.readout');
    this.#labelEl = root.querySelector('.label');

    if (this.#internals && 'role' in this.#internals) {
      this.#internals.role = 'slider';
    } else {
      this.setAttribute('role', 'slider');
    }

    this.addEventListener('pointerdown', (e) => {
      if (this.hasAttribute('disabled')) return;
      e.preventDefault();
      this.focus();
      this.#dragging = true;
      this.setAttribute('data-dragging', '');
      this.#dragStartY = e.clientY;
      this.#dragStartVal = this.#value;
      window.addEventListener('pointermove', this.#onMove);
      window.addEventListener('pointerup', this.#onUp);
    });

    this.addEventListener('dblclick', () => {
      if (!this.hasAttribute('disabled')) this.#commit(this.#defaultValue, true);
    });

    this.addEventListener('wheel', (e) => {
      if (this.hasAttribute('disabled')) return;
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      this.#commit(this.#value + this.step * dir, true);
    }, { passive: false });

    this.addEventListener('keydown', (e) => {
      if (this.hasAttribute('disabled')) return;
      const mult = e.shiftKey ? 5 : 1;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.#commit(this.#value + this.step * mult, true);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        this.#commit(this.#value - this.step * mult, true);
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        this.#commit(this.#value + this.step * 10, true);
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        this.#commit(this.#value - this.step * 10, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        this.#commit(this.min, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        this.#commit(this.max, true);
      }
    });
  }

  connectedCallback() {
    if (!this.hasAttribute('tabindex')) {
      this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;
    }
    const init = Number(this.getAttribute('value'));
    this.#defaultValue = Number.isNaN(init) ? this.min : init;
    this.#value = this.#clamp(this.#defaultValue);
    this.#render();
  }

  disconnectedCallback() {
    this.#onUp();
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (name === 'value' && newVal !== null) {
      const n = Number(newVal);
      if (!Number.isNaN(n)) this.#value = this.#clamp(n);
    }
    if (name === 'disabled') {
      this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;
    }
    this.#render();
  }

  get min() { return Number(this.getAttribute('min') ?? 0); }
  get max() { return Number(this.getAttribute('max') ?? 100); }
  get step() { return Math.max(0.01, Number(this.getAttribute('step') ?? 1)); }
  get value() { return this.#value; }
  set value(v) { this.#commit(Number(v), true); }

  #clamp(n) {
    const snapped = Math.round((n - this.min) / this.step) * this.step + this.min;
    const clamped = Math.min(this.max, Math.max(this.min, snapped));
    return Number(clamped.toFixed(4));
  }

  #commit(raw, emit) {
    const next = this.#clamp(raw);
    if (next === this.#value) return;
    this.#value = next;
    this.#render();
    if (emit) {
      this.dispatchEvent(new CustomEvent('px-change', { bubbles: true, composed: true, detail: { value: next } }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }
  }

  #bresenham(x0, y0, x1, y1) {
    const pts = [];
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;
    while (true) {
      pts.push([x, y]);
      if (x === x1 && y === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
    return pts;
  }

  #pixelsToPath(cells) {
    let d = '';
    for (let i = 0; i < cells.length; i++) {
      d += `M${cells[i][0]},${cells[i][1]}h1v1h-1z`;
    }
    return d;
  }

  #render() {
    if (!this.#svg) return;
    const pct = this.max === this.min ? 0 : (this.#value - this.min) / (this.max - this.min);
    const cx = 12;
    const cy = 12;

    // 1. 270-degree quantized pixel scale ticks (15 stops on integer lattice)
    const totalTicks = 15;
    const activeTicks = Math.round(pct * (totalTicks - 1));
    const litTicks = [];
    const dimTicks = [];
    const seen = new Set();
    for (let i = 0; i < totalTicks; i++) {
      const a = (135 + (i / (totalTicks - 1)) * 270) * (Math.PI / 180);
      const tx = Math.round(cx + Math.cos(a) * 11.2);
      const ty = Math.round(cy + Math.sin(a) * 11.2);
      const key = `${tx},${ty}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (i <= activeTicks) litTicks.push([tx, ty]);
      else dimTicks.push([tx, ty]);
    }

    // 2. Integer-rasterized circular pixel cap with 1-pixel rim + inner bevel
    const rim = [];
    const body = [];
    const hi = [];
    const lo = [];
    for (let y = 3; y <= 21; y++) {
      for (let x = 3; x <= 21; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist <= 8.5 && dist >= 7.25) {
          rim.push([x, y]);
        } else if (dist < 7.25) {
          body.push([x, y]);
          if (dist >= 6.0 && dx + dy < -1) hi.push([x, y]);
          else if (dist >= 6.0 && dx + dy > 1) lo.push([x, y]);
        }
      }
    }

    // 3. Bresenham integer-pixel pointer needle
    const pointerAngle = (135 + pct * 270) * (Math.PI / 180);
    const tipX = Math.round(cx + Math.cos(pointerAngle) * 6.2);
    const tipY = Math.round(cy + Math.sin(pointerAngle) * 6.2);
    const needle = this.#bresenham(cx, cy, tipX, tipY);

    let markup = '';
    if (dimTicks.length) markup += `<path d="${this.#pixelsToPath(dimTicks)}" fill="var(--_px-border)" />`;
    if (litTicks.length) markup += `<path d="${this.#pixelsToPath(litTicks)}" fill="var(--_px-accent)" />`;
    markup += `<path d="${this.#pixelsToPath(body)}" fill="var(--_px-surface-2)" />`;
    if (hi.length) markup += `<path d="${this.#pixelsToPath(hi)}" fill="var(--_px-surface)" />`;
    if (lo.length) markup += `<path d="${this.#pixelsToPath(lo)}" fill="var(--_px-input)" />`;
    markup += `<path class="cap-rim" d="${this.#pixelsToPath(rim)}" fill="var(--_px-border-strong)" />`;
    markup += `<path d="${this.#pixelsToPath(needle)}" fill="var(--_px-accent)" />`;
    markup += `<rect x="${cx}" y="${cy}" width="1" height="1" fill="var(--_px-fg)" />`;

    this.#svg.innerHTML = markup;

    const unit = this.getAttribute('unit') || '';
    this.#readout.textContent = `${this.#value}${unit}`;
    const label = this.getAttribute('label') || '';
    this.#labelEl.textContent = label;
    this.#labelEl.hidden = !label;

    this.#internals?.setFormValue(String(this.#value));
    this.setAttribute('aria-valuemin', String(this.min));
    this.setAttribute('aria-valuemax', String(this.max));
    this.setAttribute('aria-valuenow', String(this.#value));
    if (label) this.setAttribute('aria-label', label);
  }
}

export function definePxKnob(tagName = 'px-knob') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxKnob);
  }
}

definePxKnob();
