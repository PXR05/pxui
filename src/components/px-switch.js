const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-slot: var(--px-surface-2, #e9f0f4);
      --_px-off-thumb: var(--px-primary, #14232e);
      --_px-rune: var(--px-accent, #4ca7d8);
      --_px-rune-ink: var(--px-accent-fg, #0e1e29);
      --_px-rune-core: var(--px-surface, #ffffff);
      --_px-fg: var(--px-fg, #14232e);
      --_px-font-meta: var(--px-font-meta, 'Space Mono', ui-monospace, monospace);
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-height: var(--px-h-sm, 32px);
      cursor: pointer;
      user-select: none;
      vertical-align: middle;
    }

    :host([disabled]) {
      opacity: 0.55;
      cursor: not-allowed;
      pointer-events: none;
    }

    :host(:focus-visible) {
      outline: 2px solid var(--_px-rune);
      outline-offset: 3px;
    }

    .track {
      position: relative;
      width: 36px;
      height: 20px;
      flex: none;
      background-color: var(--_px-slot);
      transition: background-color var(--px-motion-fast, 90ms) steps(2, end);
    }

    .thumb {
      position: absolute;
      top: 4px;
      left: 4px;
      width: 12px;
      height: 12px;
      background-color: var(--_px-off-thumb);
      display: grid;
      place-items: center;
      transition: transform var(--px-motion-fast, 90ms) steps(3, end), background-color var(--px-motion-fast, 90ms) steps(2, end);
    }

    .pip {
      width: 4px;
      height: 4px;
      background-color: transparent;
    }

    :host([checked]) .track {
      background-color: var(--_px-rune);
    }

    :host([checked]) .thumb {
      transform: translateX(16px);
      background-color: var(--_px-rune-ink);
    }

    :host([checked]) .pip {
      background-color: var(--_px-rune-core);
    }

    .label {
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      line-height: 1;
      color: var(--_px-fg);
    }
  </style>
  <span class="track" part="track" aria-hidden="true">
    <span class="thumb" part="thumb"><span class="pip"></span></span>
  </span>
  <span class="label" part="label"><slot></slot></span>
`;

export class PxSwitch extends BaseElement {
  static formAssociated = true;
  static observedAttributes = ['checked', 'disabled', 'value', 'name'];

  #internals;
  #defaultChecked = false;
  #initialized = false;

  #onClick = () => {
    if (this.hasAttribute('disabled')) return;
    this.toggle();
  };

  #onKeyDown = (e) => {
    if (this.hasAttribute('disabled')) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this.toggle();
    }
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;

    this.#internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;

    if (this.#internals && 'role' in this.#internals) {
      this.#internals.role = 'switch';
      this.#internals.ariaChecked = 'false';
    } else {
      this.setAttribute('role', 'switch');
      this.setAttribute('aria-checked', 'false');
    }
  }

  connectedCallback() {
    if (!this.#initialized) {
      this.#defaultChecked = this.hasAttribute('checked');
      this.#initialized = true;
    }
    if (!this.hasAttribute('tabindex')) {
      this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;
    }
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeyDown);
    this.#syncState();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('keydown', this.#onKeyDown);
  }

  attributeChangedCallback(name) {
    if (name === 'disabled') {
      this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;
    }
    this.#syncState();
  }

  formResetCallback() { this.checked = this.#defaultChecked; }
  formDisabledCallback(disabled) {
    this.toggleAttribute('disabled', disabled);
    this.tabIndex = disabled ? -1 : 0;
  }

  get checked() { return this.hasAttribute('checked'); }
  set checked(val) { this.toggleAttribute('checked', Boolean(val)); }
  get value() { return this.getAttribute('value') || 'on'; }
  set value(val) { this.setAttribute('value', String(val)); }
  get form() { return this.#internals?.form ?? null; }

  toggle() {
    this.checked = !this.checked;
    this.dispatchEvent(new CustomEvent('px-change', {
      bubbles: true,
      composed: true,
      detail: { checked: this.checked, value: this.checked ? this.value : null }
    }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  #syncState() {
    const isChecked = this.checked;
    if (this.#internals && 'ariaChecked' in this.#internals) {
      this.#internals.ariaChecked = String(isChecked);
      if (this.#internals.states) {
        if (isChecked) this.#internals.states.add('checked');
        else this.#internals.states.delete('checked');
      }
      this.#internals.setFormValue(isChecked ? this.value : null);
    } else if (typeof this.setAttribute === 'function') {
      this.setAttribute('aria-checked', String(isChecked));
    }
  }
}

export function definePxSwitch(tagName = 'px-switch') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxSwitch);
  }
}

definePxSwitch();
