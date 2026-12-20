const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      display: block;
      --_px-surface-2: var(--px-surface-2, #e9f0f4);
      --_px-border: var(--px-border, #d0dde5);
    }
    .panel[hidden] { display: none; }
    .panel { padding-top: 8px; }
    .panel:not([hidden]) { animation: px-col-in 140ms ease-out; }
    @keyframes px-col-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
    @media (prefers-reduced-motion: reduce) { .panel:not([hidden]) { animation: none; } }
  </style>
  <slot name="trigger"></slot>
  <div class="panel" part="panel" hidden>
    <slot></slot>
  </div>
`;

export class PxCollapsible extends BaseElement {
  static observedAttributes = ['open', 'disabled'];
  #panel;
  #triggerSlot;

  #onTriggerClick = (e) => {
    const trigger = e.target.closest?.('[slot="trigger"]');
    if (!trigger || this.hasAttribute('disabled')) return;
    e.preventDefault();
    this.toggle();
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#panel = root.querySelector('.panel');
    this.#triggerSlot = root.querySelector('slot[name="trigger"]');
    this.#triggerSlot.addEventListener('slotchange', () => this.#sync());
  }

  connectedCallback() {
    this.addEventListener('click', this.#onTriggerClick);
    this.#sync();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#onTriggerClick);
  }

  attributeChangedCallback() { this.#sync(); }

  get open() { return this.hasAttribute('open'); }
  set open(val) { this.toggleAttribute('open', Boolean(val)); }

  toggle() {
    this.open = !this.open;
    this.dispatchEvent(new CustomEvent('px-open-change', {
      bubbles: true,
      composed: true,
      detail: { open: this.open }
    }));
  }

  #sync() {
    if (!this.#panel) return;
    const open = this.open;
    this.#panel.hidden = !open;
    const trigger = this.#triggerSlot?.assignedElements({ flatten: true })[0];
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(open));
      if (this.hasAttribute('disabled')) trigger.setAttribute('disabled', '');
      else trigger.removeAttribute('disabled');
    }
  }
}

export function definePxCollapsible(tagName = 'px-collapsible') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxCollapsible);
  }
}

definePxCollapsible();
