const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TOGGLE_TEMPLATE = `
  <style>
    :host {
      --_px-surface-2: var(--px-surface-2, #e9f0f4);
      --_px-fg: var(--px-fg, #14232e);
      --_px-accent: var(--px-accent, #4ca7d8);
      --_px-accent-fg: var(--px-accent-fg, #0e1e29);
      --_px-focus: var(--px-focus, #4ca7d8);
      --_px-font-meta: var(--px-font-meta, 'Space Mono', ui-monospace, monospace);
      display: inline-flex;
    }

    :host([disabled]) { opacity: 0.5; pointer-events: none; }

    button {
      font: inherit;
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      font-weight: 700;
      line-height: 1;
      min-height: var(--px-h-md, 36px);
      height: 100%;
      width: 100%;
      padding: 0 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background-color: var(--_px-surface-2);
      color: var(--_px-fg);
      border: var(--px-toggle-border, var(--px-bw, 1px) solid var(--px-border, transparent));
      cursor: pointer;
      transition: background-color 120ms ease, color 120ms ease;
    }

    button:focus-visible { outline: 2px solid var(--_px-focus); outline-offset: 2px; }

    :host([pressed]) button {
      background-color: var(--_px-accent);
      color: var(--_px-accent-fg);
    }
  </style>
  <button type="button" part="button" aria-pressed="false"><slot></slot></button>
`;

export class PxToggle extends BaseElement {
  static observedAttributes = ['pressed', 'disabled', 'value'];
  #btn;

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
    root.innerHTML = TOGGLE_TEMPLATE;
    this.#btn = root.querySelector('button');
    this.#btn.addEventListener('click', () => this.toggle());
  }

  connectedCallback() { this.#sync(); }
  attributeChangedCallback() { this.#sync(); }

  get pressed() { return this.hasAttribute('pressed'); }
  set pressed(val) { this.toggleAttribute('pressed', Boolean(val)); }
  get value() { return this.getAttribute('value') ?? this.textContent.trim(); }

  toggle() {
    if (this.hasAttribute('disabled')) return;
    this.pressed = !this.pressed;
    this.dispatchEvent(new CustomEvent('px-change', {
      bubbles: true,
      composed: true,
      detail: { pressed: this.pressed, value: this.value }
    }));
  }

  #sync() {
    if (!this.#btn) return;
    this.#btn.setAttribute('aria-pressed', String(this.pressed));
    this.#btn.disabled = this.hasAttribute('disabled');
  }
}

export class PxToggleGroup extends BaseElement {
  static observedAttributes = ['type', 'value'];

  #onToggleChange = (e) => {
    const target = e.target;
    if (!(target instanceof PxToggle)) return;
    e.stopPropagation();

    const toggles = this.#toggles();
    if (this.type === 'single') {
      for (const t of toggles) {
        if (t !== target) t.pressed = false;
      }
      this.dispatchEvent(new CustomEvent('px-change', {
        bubbles: true,
        composed: true,
        detail: { value: target.pressed ? target.value : '' }
      }));
    } else {
      this.dispatchEvent(new CustomEvent('px-change', {
        bubbles: true,
        composed: true,
        detail: { value: toggles.filter((t) => t.pressed).map((t) => t.value) }
      }));
    }
  };

  #onKeyDown = (e) => {
    const toggles = this.#toggles();
    const cur = toggles.indexOf(e.target);
    if (cur === -1) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (cur + 1) % toggles.length;
    else if (e.key === 'ArrowLeft') next = (cur - 1 + toggles.length) % toggles.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = toggles.length - 1;
    if (next !== -1) {
      e.preventDefault();
      toggles[next]?.focus();
    }
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>:host { --px-toggle-border: 0; display: inline-flex; align-items: stretch; gap: 0; min-height: var(--px-h-md, 36px); border: var(--px-bw, 1px) solid var(--px-border, #d0dde5); vertical-align: middle; } ::slotted(*) { border: 0 !important; border-inline-end: var(--px-bw, 1px) solid var(--px-border, #d0dde5) !important; } ::slotted(:last-child) { border-inline-end: 0 !important; }</style><slot></slot>`;
  }

  connectedCallback() {
    this.setAttribute('role', 'group');
    this.addEventListener('px-change', this.#onToggleChange);
    this.addEventListener('keydown', this.#onKeyDown);
  }

  disconnectedCallback() {
    this.removeEventListener('px-change', this.#onToggleChange);
    this.removeEventListener('keydown', this.#onKeyDown);
  }

  get type() { return this.getAttribute('type') === 'multiple' ? 'multiple' : 'single'; }
  #toggles() { return Array.from(this.querySelectorAll('px-toggle')); }
}

export function definePxToggle(tagName = 'px-toggle') {
  if (typeof customElements !== 'undefined') {
    if (!customElements.get(tagName)) customElements.define(tagName, PxToggle);
    if (!customElements.get('px-toggle-group')) customElements.define('px-toggle-group', PxToggleGroup);
  }
}

definePxToggle();
