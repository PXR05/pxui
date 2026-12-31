const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-border: var(--px-border, #293242);
      --_px-accent: var(--px-accent, #38bdf8);
      --_px-surface: var(--px-surface, #11151c);
      --_px-bw: var(--px-bw, var(--px-unit, 2px));
      display: grid;
      grid-template-columns: minmax(0, var(--_ratio, 34%)) var(--_px-bw) minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr);
      width: 100%;
      height: 100%;
      min-width: 0;
      min-height: 0;
      background-color: var(--_px-surface);
      border: var(--_px-bw) solid var(--_px-border);
      box-sizing: border-box;
    }

    :host([orientation="vertical"]) {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, var(--_ratio, 50%)) var(--_px-bw) minmax(0, 1fr);
    }

    .pane {
      min-width: 0;
      min-height: 0;
      overflow: auto;
      display: flex;
      flex-direction: column;
    }

    .pane ::slotted(*) {
      flex: 1;
      min-width: 0;
      min-height: 0;
      border: 0 !important;
    }

    .handle {
      position: relative;
      background-color: var(--_px-border);
      cursor: col-resize;
      user-select: none;
      touch-action: none;
      z-index: 2;
    }

    :host([orientation="vertical"]) .handle {
      cursor: row-resize;
    }

    .handle::after {
      content: "";
      position: absolute;
      inset: 0 -4px;
    }

    :host([orientation="vertical"]) .handle::after {
      inset: -4px 0;
    }

    .handle:hover,
    .handle:focus-visible,
    :host([data-dragging]) .handle {
      background-color: var(--_px-accent);
      outline: none;
    }

    @media (max-width: 720px) {
      :host(:not([orientation="vertical"])) {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto 1px auto;
      }
      :host(:not([orientation="vertical"])) .handle {
        cursor: default;
        pointer-events: none;
      }
    }
  </style>
  <div class="pane start" part="start"><slot name="start"></slot></div>
  <div class="handle" part="handle" role="separator" tabindex="0" aria-label="Resize panes"></div>
  <div class="pane end" part="end"><slot name="end"></slot></div>
`;

export class PxSplit extends BaseElement {
  static observedAttributes = ['orientation', 'ratio', 'min', 'max'];

  #handle;
  #ratio = 34;
  #defaultRatio = 34;
  #dragging = false;

  #onPointerMove = (e) => {
    if (!this.#dragging) return;
    const rect = this.getBoundingClientRect();
    const isVert = this.orientation === 'vertical';
    const raw = isVert
      ? ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100
      : ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    this.#setRatio(raw, true);
  };

  #onPointerUp = () => {
    if (!this.#dragging) return;
    this.#dragging = false;
    this.removeAttribute('data-dragging');
    window.removeEventListener('pointermove', this.#onPointerMove);
    window.removeEventListener('pointerup', this.#onPointerUp);
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#handle = root.querySelector('.handle');

    this.#handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.#dragging = true;
      this.setAttribute('data-dragging', '');
      window.addEventListener('pointermove', this.#onPointerMove);
      window.addEventListener('pointerup', this.#onPointerUp);
    });

    this.#handle.addEventListener('dblclick', () => {
      this.#setRatio(this.#defaultRatio, true);
    });

    this.#handle.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 10 : 2;
      const isVert = this.orientation === 'vertical';
      if ((!isVert && e.key === 'ArrowLeft') || (isVert && e.key === 'ArrowUp')) {
        e.preventDefault();
        this.#setRatio(this.#ratio - step, true);
      } else if ((!isVert && e.key === 'ArrowRight') || (isVert && e.key === 'ArrowDown')) {
        e.preventDefault();
        this.#setRatio(this.#ratio + step, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        this.#setRatio(this.min, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        this.#setRatio(this.max, true);
      }
    });
  }

  connectedCallback() {
    const initial = Number(this.getAttribute('ratio'));
    if (!Number.isNaN(initial) && initial > 0) {
      this.#defaultRatio = initial;
      this.#ratio = initial;
    }
    this.#sync();
  }

  disconnectedCallback() {
    this.#onPointerUp();
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (name === 'ratio' && newVal !== null) {
      const n = Number(newVal);
      if (!Number.isNaN(n)) this.#ratio = n;
    }
    this.#sync();
  }

  get orientation() { return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal'; }
  get min() { return Math.max(5, Number(this.getAttribute('min') || 18)); }
  get max() { return Math.min(95, Number(this.getAttribute('max') || 82)); }
  get ratio() { return this.#ratio; }
  set ratio(v) { this.#setRatio(Number(v), true); }

  #setRatio(val, emit) {
    const clamped = Math.round(Math.min(this.max, Math.max(this.min, val)) * 2) / 2;
    if (clamped === this.#ratio && emit) return;
    this.#ratio = clamped;
    this.#sync();
    if (emit) {
      this.dispatchEvent(new CustomEvent('px-resize', { bubbles: true, composed: true, detail: { ratio: clamped } }));
    }
  }

  #sync() {
    if (!this.#handle) return;
    this.style.setProperty('--_ratio', `${this.#ratio}%`);
    this.#handle.setAttribute('aria-orientation', this.orientation === 'vertical' ? 'horizontal' : 'vertical');
    this.#handle.setAttribute('aria-valuemin', String(this.min));
    this.#handle.setAttribute('aria-valuemax', String(this.max));
    this.#handle.setAttribute('aria-valuenow', String(Math.round(this.#ratio)));
  }
}

export function definePxSplit(tagName = 'px-split') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxSplit);
  }
}

definePxSplit();
