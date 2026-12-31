const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;
const CHEVRON_SVG = '<svg class="icon" width="12" height="12" viewBox="0 0 11 11" fill="currentColor" aria-hidden="true"><path d="M1 3h2v1H1V3zm7 0h2v1H8V3zM2 4h2v1H2V4zm5 0h2v1H7V4zM3 5h2v1H3V5zm3 0h2v1H6V5zM4 6h3v1H4V6zm1 1h1v1H5V7z"/></svg>';

const TEMPLATE_HTML = `
  <style>
    *, *::before, *::after { box-sizing: border-box; }

    :host {
      --_px-input: var(--px-surface-input, #eef4f7);
      --_px-surface: var(--px-surface, #ffffff);
      --_px-fg: var(--px-fg, #14232e);
      --_px-muted: var(--px-fg-muted, #445d6e);
      --_px-accent: var(--px-accent, #4ca7d8);
      --_px-accent-fg: var(--px-accent-fg, #0e1e29);
      --_px-border: var(--px-border, #d0dde5);
      --_px-focus: var(--px-focus, #4ca7d8);
      --_px-font-body: var(--px-font-body, 'Space Grotesk', system-ui, sans-serif);
      --_px-font-meta: var(--px-font-meta, 'Space Mono', ui-monospace, monospace);
      display: block;
      position: relative;
      font-family: var(--_px-font-body);
    }

    :host([disabled]) { opacity: 0.55; pointer-events: none; }

    .trigger {
      font: inherit;
      font-size: var(--px-text-md, 14px);
      width: 100%;
      min-height: var(--px-h-md, 36px);
      height: var(--px-h-md, 36px);
      padding: 0 0 0 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      background-color: var(--_px-input);
      color: var(--_px-fg);
      border: var(--px-bw, 1px) solid var(--_px-border);
      cursor: pointer;
      text-align: left;
    }

    .trigger:focus-visible { outline: 2px solid var(--_px-focus); outline-offset: 0; }
    .placeholder { color: var(--_px-muted); }

    .chevron {
      width: 34px;
      height: 100%;
      display: grid;
      place-items: center;
      flex: none;
      color: var(--_px-muted);
    }

    .chevron .icon {
      display: block;
      transition: transform 140ms ease;
    }

    .trigger[aria-expanded="true"] .chevron .icon {
      transform: rotate(180deg);
    }

    @media (prefers-reduced-motion: reduce) {
      .chevron .icon { transition: none; }
    }

    .listbox {
      position: absolute;
      inset: calc(100% + 4px) 0 auto 0;
      z-index: 45;
      margin: 0;
      padding: 0;
      list-style: none;
      max-height: 220px;
      overflow-y: auto;
      background-color: var(--_px-surface);
      border: var(--px-bw, 1px) solid var(--_px-border);
    }

    .listbox[hidden] { display: none; }
    .listbox:not([hidden]) { animation: px-pop-in 120ms ease-out; }
    @keyframes px-pop-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
    @media (prefers-reduced-motion: reduce) { .listbox:not([hidden]) { animation: none; } }

    .option {
      padding: 8px 12px;
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      border-bottom: 1px solid var(--_px-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
    }
    .option:last-child { border-bottom: 0; }

    .option[data-active="true"],
    .option:hover { background-color: var(--_px-accent); color: var(--_px-accent-fg); font-weight: 700; }
    .option[aria-selected="true"]::after { content: ""; width: 8px; height: 8px; background: currentColor; }
  </style>
  <button
    type="button"
    class="trigger"
    part="trigger"
    role="combobox"
    aria-haspopup="listbox"
    aria-expanded="false"
    aria-controls="px-sel-list"
  >
    <span class="label"></span>
    <span class="chevron" aria-hidden="true">${CHEVRON_SVG}</span>
  </button>
  <ul class="listbox" id="px-sel-list" role="listbox" part="listbox" hidden></ul>
`;

export class PxSelect extends BaseElement {
  static formAssociated = true;
  static observedAttributes = ['value', 'placeholder', 'label', 'disabled', 'name'];

  #internals;
  #trigger;
  #labelEl;
  #listbox;
  #options = [];
  #value = '';
  #activeIndex = 0;
  #open = false;
  #observer;

  #onOutside = (e) => {
    if (this.#open && !e.composedPath().includes(this)) this.#close();
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    this.#internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
    root.innerHTML = TEMPLATE_HTML;
    this.#trigger = root.querySelector('.trigger');
    this.#labelEl = root.querySelector('.label');
    this.#listbox = root.querySelector('.listbox');

    this.#trigger.addEventListener('click', () => (this.#open ? this.#close() : this.#show()));
    this.#trigger.addEventListener('keydown', (e) => this.#onKeyDown(e));
    this.#listbox.addEventListener('click', (e) => {
      const li = e.target.closest?.('[role="option"]');
      if (!li) return;
      const opt = this.#options[Number(li.dataset.index)];
      if (opt) { this.#setValue(opt.value, true); this.#close(); this.#trigger.focus(); }
    });
  }

  connectedCallback() {
    this.#readOptions();
    this.#syncLabel();
    this.#internals?.setFormValue(this.#value);
    if (typeof MutationObserver !== 'undefined') {
      this.#observer = new MutationObserver(() => { this.#readOptions(); this.#syncLabel(); });
      this.#observer.observe(this, { childList: true, subtree: true, characterData: true });
    }
    document.addEventListener('pointerdown', this.#onOutside);
  }

  disconnectedCallback() {
    this.#observer?.disconnect();
    document.removeEventListener('pointerdown', this.#onOutside);
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (!this.#trigger) return;
    if (name === 'value') this.#setValue(newValue ?? '', false);
    else if (name === 'label') {
      if (newValue) this.#trigger.setAttribute('aria-label', newValue);
      else this.#trigger.removeAttribute('aria-label');
    } else if (name === 'disabled') {
      this.#trigger.disabled = this.hasAttribute('disabled');
    } else {
      this.#syncLabel();
    }
  }

  get value() { return this.#value; }
  set value(val) { this.#setValue(String(val ?? ''), false); }

  #readOptions() {
    this.#options = Array.from(this.querySelectorAll('option')).map((el) => ({
      value: el.hasAttribute('value') ? el.getAttribute('value') : el.textContent.trim(),
      label: el.textContent.trim()
    }));
    if (this.hasAttribute('value') && !this.#value) this.#value = this.getAttribute('value') ?? '';
    this.#renderList();
  }

  #syncLabel() {
    const match = this.#options.find((o) => o.value === this.#value);
    if (match) {
      this.#labelEl.textContent = match.label;
      this.#labelEl.classList.remove('placeholder');
    } else {
      this.#labelEl.textContent = this.getAttribute('placeholder') || 'Select...';
      this.#labelEl.classList.add('placeholder');
    }
  }

  #setValue(val, emit) {
    this.#value = val;
    this.#internals?.setFormValue(val);
    this.#syncLabel();
    this.#renderList();
    if (emit) {
      this.dispatchEvent(new CustomEvent('px-change', { bubbles: true, composed: true, detail: { value: val } }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }
  }

  #renderList() {
    this.#listbox.textContent = '';
    this.#options.forEach((opt, i) => {
      const li = document.createElement('li');
      li.className = 'option';
      li.id = `px-sel-opt-${i}`;
      li.setAttribute('role', 'option');
      li.dataset.index = String(i);
      li.setAttribute('aria-selected', String(opt.value === this.#value));
      li.dataset.active = String(i === this.#activeIndex);
      li.textContent = opt.label;
      this.#listbox.appendChild(li);
    });
  }

  #show() {
    this.#open = true;
    this.#activeIndex = Math.max(0, this.#options.findIndex((o) => o.value === this.#value));
    this.#renderList();
    this.#listbox.hidden = false;
    this.#trigger.setAttribute('aria-expanded', 'true');
  }

  #close() {
    this.#open = false;
    this.#listbox.hidden = true;
    this.#trigger.setAttribute('aria-expanded', 'false');
  }

  #onKeyDown(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!this.#open) { this.#show(); return; }
      const len = this.#options.length;
      if (!len) return;
      this.#activeIndex = e.key === 'ArrowDown'
        ? (this.#activeIndex + 1) % len
        : (this.#activeIndex - 1 + len) % len;
      this.#renderList();
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (this.#open && this.#options[this.#activeIndex]) {
        e.preventDefault();
        this.#setValue(this.#options[this.#activeIndex].value, true);
        this.#close();
      }
    } else if (e.key === 'Escape' && this.#open) {
      e.preventDefault();
      e.stopPropagation();
      this.#close();
    }
  }
}

export function definePxSelect(tagName = 'px-select') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxSelect);
  }
}

definePxSelect();
