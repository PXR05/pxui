const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-surface-2: var(--px-surface-2, #1a202b);
      --_px-border: var(--px-border, #293242);
      --_px-fg: var(--px-fg, #e6ecf5);
      --_px-muted: var(--px-fg-muted, #8795a8);
      --_px-ok: var(--px-success, #4ade80);
      --_px-warn: var(--px-warning, #f59e0b);
      --_px-hot: var(--px-danger, #f87171);
      --_px-font-meta: var(--px-font-meta, 'Departure Mono', ui-monospace, monospace);
      display: grid;
      gap: 4px;
      width: 100%;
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

    .bar {
      --_u: var(--px-unit, 2px);
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: 1fr;
      gap: var(--_u);
      height: calc(var(--_u) * 8);
      padding: var(--_u);
      background-color: var(--_px-surface-2);
      border: var(--px-bw, var(--_u)) solid var(--_px-border);
      box-sizing: border-box;
    }

    .seg {
      background-color: color-mix(in srgb, var(--_px-border) 55%, transparent);
    }

    .seg[data-on="ok"] { background-color: var(--_px-ok); }
    .seg[data-on="warn"] { background-color: var(--_px-warn); }
    .seg[data-on="hot"] { background-color: var(--_px-hot); }
    .seg[data-peak="true"] { background-color: var(--_px-fg); }
  </style>
  <div class="head" part="head">
    <span class="label"></span>
    <span class="val"></span>
  </div>
  <div class="bar" part="bar" role="meter"></div>
`;

export class PxMeterBar extends BaseElement {
  static observedAttributes = ['value', 'peak', 'max', 'segments', 'warn', 'hot', 'label', 'unit'];

  #head;
  #labelEl;
  #valEl;
  #bar;

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#head = root.querySelector('.head');
    this.#labelEl = root.querySelector('.label');
    this.#valEl = root.querySelector('.val');
    this.#bar = root.querySelector('.bar');
  }

  connectedCallback() { this.#render(); }
  attributeChangedCallback() { this.#render(); }

  get value() { return Number(this.getAttribute('value') || 0); }
  set value(v) { this.setAttribute('value', String(v)); }

  get peak() { return this.hasAttribute('peak') ? Number(this.getAttribute('peak')) : -1; }
  set peak(v) { this.setAttribute('peak', String(v)); }

  #render() {
    if (!this.#bar) return;
    const max = Math.max(1, Number(this.getAttribute('max') || 100));
    const segments = Math.max(4, Math.min(48, Number(this.getAttribute('segments') || 20)));
    const val = Math.max(0, Math.min(max, this.value));
    const warnAt = Number(this.getAttribute('warn') || 70) / 100;
    const hotAt = Number(this.getAttribute('hot') || 90) / 100;
    const filled = Math.round((val / max) * segments);
    const peakIdx = this.peak >= 0 ? Math.min(segments - 1, Math.round((this.peak / max) * (segments - 1))) : -1;

    const label = this.getAttribute('label') || '';
    const unit = this.getAttribute('unit') || '%';
    this.#head.hidden = !label;
    this.#labelEl.textContent = label;
    this.#valEl.textContent = `${Math.round(val)}${unit}`;

    this.#bar.setAttribute('aria-valuemin', '0');
    this.#bar.setAttribute('aria-valuemax', String(max));
    this.#bar.setAttribute('aria-valuenow', String(val));
    if (label) this.#bar.setAttribute('aria-label', label);

    if (this.#bar.children.length !== segments) {
      this.#bar.innerHTML = '';
      for (let i = 0; i < segments; i++) {
        const s = document.createElement('span');
        s.className = 'seg';
        this.#bar.appendChild(s);
      }
    }

    Array.from(this.#bar.children).forEach((seg, i) => {
      const ratio = (i + 1) / segments;
      seg.removeAttribute('data-on');
      seg.removeAttribute('data-peak');
      if (i < filled) {
        seg.dataset.on = ratio >= hotAt ? 'hot' : ratio >= warnAt ? 'warn' : 'ok';
      }
      if (i === peakIdx && peakIdx >= filled) {
        seg.dataset.peak = 'true';
      }
    });
  }
}

export function definePxMeterBar(tagName = 'px-meter-bar') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxMeterBar);
  }
}

definePxMeterBar();
