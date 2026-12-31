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
      --_px-border-strong: var(--px-border-strong, #38bdf8);
      --_px-accent: var(--px-accent, #38bdf8);
      --_px-font-meta: var(--px-font-meta, 'Departure Mono', ui-monospace, monospace);
      --_px-font-mono: var(--px-font-mono, 'IBM Plex Mono', ui-monospace, monospace);
      display: inline-grid;
      justify-items: center;
      align-content: center;
      gap: var(--px-space-1, 4px);
      min-width: calc(var(--_px-unit) * 22);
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

    :host(:focus-visible) .rail {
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

    .rail {
      width: calc(var(--_px-unit) * 17);
      height: calc(var(--_px-unit) * 44);
      display: grid;
      place-items: center;
    }

    svg {
      display: block;
      width: calc(var(--_px-unit) * 17);
      height: calc(var(--_px-unit) * 44);
      image-rendering: pixelated;
      shape-rendering: crispEdges;
    }

    :host(:hover) .cap-rim,
    :host([data-dragging]) .cap-rim {
      fill: var(--_px-accent);
    }

    .readout {
      width: 100%;
      min-width: calc(var(--_px-unit) * 22);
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
  <div class="rail" part="rail">
    <svg viewBox="0 0 17 44" shape-rendering="crispEdges" aria-hidden="true"></svg>
  </div>
  <span class="readout" part="readout"></span>
`;

export class PxFader extends BaseElement {
  static formAssociated = true;
  static observedAttributes = ['min', 'max', 'step', 'value', 'unit', 'label', 'disabled', 'name'];

  #internals;
  #svg;
  #readout;
  #labelEl;
  #value = 50;
  #defaultValue = 50;
  #dragging = false;

  #valueFromPointer(clientY) {
    const rect = this.#svg.getBoundingClientRect();
    const pad = rect.height * (4 / 44);
    const usable = Math.max(1, rect.height - pad * 2);
    const ratio = 1 - Math.min(1, Math.max(0, (clientY - (rect.top + pad)) / usable));
    return this.min + ratio * (this.max - this.min);
  }

  #onMove = (e) => {
    if (!this.#dragging) return;
    this.#commit(this.#valueFromPointer(e.clientY), true);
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
      this.#commit(this.#valueFromPointer(e.clientY), true);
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

  #render() {
    if (!this.#svg) return;
    const pct = this.max === this.min ? 0 : (this.#value - this.min) / (this.max - this.min);
    const capY = Math.round(39 - pct * 34); // 5..39
    let markup = '';

    // 9 stepped side ticks on integer rows (5, 9, 13, 17, 21, 25, 29, 33, 37)
    for (let i = 0; i < 9; i++) {
      const ty = 5 + i * 4;
      const major = i === 0 || i === 4 || i === 8;
      const len = major ? 3 : 2;
      const lit = ty >= capY;
      const fill = lit ? 'var(--_px-accent)' : 'var(--_px-border)';
      markup += `<rect x="${4 - len}" y="${ty}" width="${len}" height="1" fill="${fill}" />`;
      markup += `<rect x="13" y="${ty}" width="${len}" height="1" fill="${fill}" />`;
    }

    // Recessed center slot (width 3u, x=7..9, y=3..40)
    markup += `<rect x="6" y="2" width="5" height="40" fill="var(--_px-border)" />`;
    markup += `<rect x="7" y="3" width="3" height="38" fill="var(--_px-input)" />`;

    // Active fill bar inside slot
    const fillH = Math.max(0, 41 - capY);
    if (fillH > 0) {
      markup += `<rect x="8" y="${capY}" width="1" height="${fillH}" fill="var(--_px-accent)" />`;
    }

    // Notched pixel fader cap (13 x 7 centered at capY)
    const cy = capY - 3;
    // Outer rim (notched 1u corners)
    markup += `<path class="cap-rim" d="M3,${cy}h11v1h1v5h-1v1h-11v-1h-1v-5h1z" fill="var(--_px-border-strong)" />`;
    // Inner body
    markup += `<rect x="3" y="${cy + 1}" width="11" height="5" fill="var(--_px-surface-2)" />`;
    // Top highlight + bottom shade
    markup += `<rect x="3" y="${cy + 1}" width="11" height="1" fill="var(--_px-surface)" />`;
    markup += `<rect x="3" y="${cy + 5}" width="11" height="1" fill="var(--_px-input)" />`;
    // Center pointer line
    markup += `<rect x="3" y="${cy + 3}" width="11" height="1" fill="var(--_px-accent)" />`;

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
    this.setAttribute('aria-orientation', 'vertical');
    if (label) this.setAttribute('aria-label', label);
  }
}

export function definePxFader(tagName = 'px-fader') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxFader);
  }
}

definePxFader();
