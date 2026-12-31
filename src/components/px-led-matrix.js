const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-unit: var(--px-unit, 2px);
      --_px-bw: var(--px-bw, var(--_px-unit));
      --_px-input: var(--px-surface-input, #0d1016);
      --_px-border: var(--px-border, #293242);
      --_px-accent: var(--px-accent, #38bdf8);
      --_px-fg: var(--px-fg, #e6ecf5);
      display: inline-grid;
      background-color: var(--_px-input);
      border: var(--_px-bw) solid var(--_px-border);
      padding: var(--_px-unit);
      user-select: none;
      touch-action: none;
      box-sizing: border-box;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(var(--_cols, 8), calc(var(--_cell, 5) * var(--_px-unit)));
      grid-auto-rows: calc(var(--_cell, 5) * var(--_px-unit));
      gap: var(--_px-unit);
    }

    .led {
      appearance: none;
      border: 0;
      padding: 0;
      margin: 0;
      background-color: color-mix(in srgb, var(--_px-border) 50%, transparent);
      cursor: default;
    }

    :host([interactive]) .led {
      cursor: pointer;
    }

    :host([interactive]) .led:hover {
      background-color: color-mix(in srgb, var(--_px-accent) 45%, var(--_px-border));
    }

    .led[data-on="1"] {
      background-color: var(--_px-accent);
    }

    .led[data-playhead="1"] {
      outline: var(--_px-unit) solid var(--_px-fg);
      outline-offset: calc(var(--_px-unit) * -1);
    }
  </style>
  <div class="grid" part="grid" role="grid"></div>
`;

export class PxLedMatrix extends BaseElement {
  static observedAttributes = ['cols', 'rows', 'cell-size', 'pattern', 'active-col', 'interactive'];

  #grid;
  #bits = [];
  #painting = null;

  #onUp = () => {
    this.#painting = null;
    window.removeEventListener('pointerup', this.#onUp);
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#grid = root.querySelector('.grid');

    this.#grid.addEventListener('pointerdown', (e) => {
      if (!this.hasAttribute('interactive')) return;
      const btn = e.target.closest('.led');
      if (!btn) return;
      e.preventDefault();
      const idx = Number(btn.dataset.idx);
      const next = this.#bits[idx] ? 0 : 1;
      this.#painting = next;
      this.#setIndex(idx, next, true);
      window.addEventListener('pointerup', this.#onUp);
    });

    this.#grid.addEventListener('pointerover', (e) => {
      if (this.#painting === null || !this.hasAttribute('interactive')) return;
      const btn = e.target.closest('.led');
      if (!btn) return;
      this.#setIndex(Number(btn.dataset.idx), this.#painting, true);
    });
  }

  connectedCallback() {
    this.#syncFromAttr();
    this.#render();
  }

  disconnectedCallback() { this.#onUp(); }

  attributeChangedCallback(name) {
    if (name === 'cols' || name === 'rows' || name === 'pattern') {
      this.#syncFromAttr();
    }
    this.#render();
  }

  get cols() { return Math.max(1, Math.min(32, Number(this.getAttribute('cols') || 8))); }
  get rows() { return Math.max(1, Math.min(16, Number(this.getAttribute('rows') || 4))); }

  #syncFromAttr() {
    const total = this.cols * this.rows;
    const pat = (this.getAttribute('pattern') || '').replace(/[^01]/g, '');
    const next = new Array(total).fill(0);
    for (let i = 0; i < Math.min(total, pat.length); i++) {
      next[i] = pat[i] === '1' ? 1 : 0;
    }
    this.#bits = next;
  }

  setCell(col, row, on) {
    const idx = row * this.cols + col;
    if (idx < 0 || idx >= this.#bits.length) return;
    this.#setIndex(idx, on ? 1 : 0, false);
  }

  toggleCell(col, row) {
    const idx = row * this.cols + col;
    if (idx < 0 || idx >= this.#bits.length) return;
    this.#setIndex(idx, this.#bits[idx] ? 0 : 1, true);
  }

  getPattern() {
    return this.#bits.join('');
  }

  #setIndex(idx, val, emit) {
    if (this.#bits[idx] === val) return;
    this.#bits[idx] = val;
    const el = this.#grid?.children[idx];
    if (el) {
      el.dataset.on = String(val);
      el.setAttribute('aria-pressed', String(Boolean(val)));
    }
    if (emit) {
      const col = idx % this.cols;
      const row = Math.floor(idx / this.cols);
      this.dispatchEvent(new CustomEvent('px-change', {
        bubbles: true,
        composed: true,
        detail: { col, row, active: Boolean(val), pattern: this.getPattern() }
      }));
    }
  }

  #render() {
    if (!this.#grid) return;
    const cols = this.cols;
    const rows = this.rows;
    const cell = Math.max(2, Math.min(12, Number(this.getAttribute('cell-size') || 5)));
    const activeCol = this.hasAttribute('active-col') ? Number(this.getAttribute('active-col')) : -1;
    this.style.setProperty('--_cols', String(cols));
    this.style.setProperty('--_cell', String(cell));

    const total = cols * rows;
    if (this.#grid.children.length !== total) {
      let html = '';
      for (let i = 0; i < total; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        html += `<button type="button" class="led" data-idx="${i}" data-on="${this.#bits[i] ? 1 : 0}" data-playhead="${c === activeCol ? 1 : 0}" aria-label="Cell ${c + 1},${r + 1}" aria-pressed="${Boolean(this.#bits[i])}"></button>`;
      }
      this.#grid.innerHTML = html;
    } else {
      for (let i = 0; i < total; i++) {
        const c = i % cols;
        const el = this.#grid.children[i];
        el.dataset.on = this.#bits[i] ? '1' : '0';
        el.dataset.playhead = c === activeCol ? '1' : '0';
        el.setAttribute('aria-pressed', String(Boolean(this.#bits[i])));
      }
    }
  }
}

export function definePxLedMatrix(tagName = 'px-led-matrix') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxLedMatrix);
  }
}

definePxLedMatrix();
