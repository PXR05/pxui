const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;
const MINUS_GLYPH = '−';
const PLUS_GLYPH = '+';

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-input: var(--px-surface-input, #eef4f7);
      --_px-surface-2: var(--px-surface-2, #e9f0f4);
      --_px-fg: var(--px-fg, #14232e);
      --_px-focus: var(--px-focus, #4ca7d8);
      --_px-font-mono: var(--px-font-mono, 'IBM Plex Mono', ui-monospace, monospace);
      display: inline-flex;
      font-family: var(--_px-font-mono);
    }

    :host([disabled]) { opacity: 0.55; pointer-events: none; }

    .wrap {
      display: inline-flex;
      align-items: stretch;
      height: var(--px-h-md, 36px);
      background-color: var(--_px-input);
      border: var(--px-bw, 1px) solid var(--px-border, #d0dde5);
      box-sizing: border-box;
    }

    .wrap:focus-within {
      outline: 2px solid var(--_px-focus);
      outline-offset: 0;
    }

    button {
      font: inherit;
      font-size: var(--px-text-md, 14px);
      width: 36px;
      height: 100%;
      border: 0;
      background-color: var(--_px-surface-2);
      color: var(--_px-fg);
      cursor: pointer;
      display: grid;
      place-items: center;
    }
    button.dec { border-inline-end: var(--px-bw, 1px) solid var(--px-border, #d0dde5); }
    button.inc { border-inline-start: var(--px-bw, 1px) solid var(--px-border, #d0dde5); }
    button:hover { background-color: color-mix(in srgb, var(--_px-surface-2) 82%, var(--_px-fg)); }

    input {
      font: inherit;
      font-size: 0.875rem;
      color: var(--_px-fg);
      background: transparent;
      border: 0;
      width: 72px;
      text-align: center;
      padding: 6px 8px;
      outline: none;
      -moz-appearance: textfield;
      appearance: textfield;
    }

    input::-webkit-inner-spin-button,
    input::-webkit-outer-spin-button {
      -webkit-appearance: none;
      appearance: none;
      margin: 0;
    }
  </style>
  <div class="wrap" part="control">
    <button type="button" class="dec" part="decrement" aria-label="Decrease">${MINUS_GLYPH}</button>
    <input type="number" part="input" />
    <button type="button" class="inc" part="increment" aria-label="Increase">${PLUS_GLYPH}</button>
  </div>
`;

export class PxNumberField extends BaseElement {
  static formAssociated = true;
  static observedAttributes = ['value', 'min', 'max', 'step', 'disabled', 'label', 'name'];

  #internals;
  #input;
  #dec;
  #inc;

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    this.#internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
    root.innerHTML = TEMPLATE_HTML;
    this.#input = root.querySelector('input');
    this.#dec = root.querySelector('.dec');
    this.#inc = root.querySelector('.inc');

    this.#dec.addEventListener('click', () => this.stepBy(-1));
    this.#inc.addEventListener('click', () => this.stepBy(1));
    this.#input.addEventListener('input', () => this.#commit(this.#input.value, false));
    this.#input.addEventListener('change', () => this.#commit(this.#input.value, true));
    this.#input.addEventListener('keydown', (e) => {
      if (e.key === 'PageUp') { e.preventDefault(); this.stepBy(10); }
      else if (e.key === 'PageDown') { e.preventDefault(); this.stepBy(-10); }
    });
  }

  connectedCallback() { this.#syncAttrs(); }
  attributeChangedCallback() { if (this.#input) this.#syncAttrs(); }

  formResetCallback() { this.value = this.getAttribute('value') ?? '0'; }
  formDisabledCallback(disabled) {
    if (this.#input) this.#input.disabled = disabled;
    this.#dec.disabled = disabled;
    this.#inc.disabled = disabled;
  }

  get value() { return Number(this.#input?.value ?? this.getAttribute('value') ?? 0); }
  set value(val) { this.#commit(val, true); }

  stepBy(mult = 1) {
    const step = Number(this.getAttribute('step') || 1);
    this.#commit(this.value + step * mult, true);
  }

  #commit(raw, clamp = true) {
    let n = Number(raw);
    if (Number.isNaN(n)) n = 0;
    if (clamp) {
      if (this.hasAttribute('min')) n = Math.max(Number(this.getAttribute('min')), n);
      if (this.hasAttribute('max')) n = Math.min(Number(this.getAttribute('max')), n);
    }
    this.#input.value = String(n);
    this.#internals?.setFormValue(String(n));
    this.dispatchEvent(new CustomEvent('px-change', { bubbles: true, composed: true, detail: { value: n } }));
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    if (clamp) this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  #syncAttrs() {
    this.#input.value = this.getAttribute('value') ?? '0';
    for (const attr of ['min', 'max', 'step']) {
      if (this.hasAttribute(attr)) this.#input.setAttribute(attr, this.getAttribute(attr));
      else this.#input.removeAttribute(attr);
    }
    const disabled = this.hasAttribute('disabled');
    this.#input.disabled = disabled;
    this.#dec.disabled = disabled;
    this.#inc.disabled = disabled;
    const label = this.getAttribute('label');
    if (label) this.#input.setAttribute('aria-label', label);
    this.#internals?.setFormValue(this.#input.value);
  }
}

export function definePxNumberField(tagName = 'px-number-field') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxNumberField);
  }
}

definePxNumberField();
