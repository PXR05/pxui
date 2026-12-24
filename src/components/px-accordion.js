const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

let accordionUid = 0;

export class PxAccordion extends BaseElement {
  static observedAttributes = ['exclusive'];
  #name = `px-acc-${++accordionUid}`;

  #onToggle = (e) => {
    if (!this.hasAttribute('exclusive')) return;
    const target = e.target;
    if (target?.tagName === 'DETAILS' && target.open) {
      for (const el of this.querySelectorAll('details')) {
        if (el !== target && el.open) el.open = false;
      }
    }
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        :host { display: grid; gap: 0; border: 1px solid var(--px-border, #d0dde5); }
    ::slotted(*) { border: 0; border-bottom: 1px solid var(--px-border, #d0dde5); }
    ::slotted(:last-child) { border-bottom: 0; }
      </style>
      <slot></slot>
    `;
  }

  connectedCallback() {
    this.#syncExclusive();
    this.addEventListener('toggle', this.#onToggle, true);
  }

  disconnectedCallback() {
    this.removeEventListener('toggle', this.#onToggle, true);
  }

  attributeChangedCallback() {
    this.#syncExclusive();
  }

  #syncExclusive() {
    const exclusive = this.hasAttribute('exclusive');
    for (const el of this.querySelectorAll('details')) {
      if (exclusive) el.setAttribute('name', this.#name);
      else el.removeAttribute('name');
    }
  }
}

export function definePxAccordion(tagName = 'px-accordion') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxAccordion);
  }
}

definePxAccordion();
