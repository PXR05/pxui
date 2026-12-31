const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

export class PxToolbar extends BaseElement {
  #onKeyDown = (e) => {
    const items = this.#items();
    const idx = items.indexOf(e.target);
    if (idx === -1 || !items.length) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % items.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next !== -1) {
      e.preventDefault();
      items[idx].tabIndex = -1;
      items[next].tabIndex = 0;
      items[next].focus();
    }
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        :host {
          --px-toggle-border: 0;
          display: inline-flex;
          flex-wrap: wrap;
          align-items: stretch;
          gap: 0;
          padding: 0;
          min-height: var(--px-h-md, 36px);
          background-color: var(--px-surface, #ffffff);
          border: var(--px-bw, 1px) solid var(--px-border, #d0dde5);
        }
        ::slotted(*) {
          border: 0 !important;
          border-inline-end: var(--px-bw, 1px) solid var(--px-border, #d0dde5) !important;
          height: auto;
        }
        ::slotted(:last-child) {
          border-inline-end: 0 !important;
        }
      </style>
      <slot></slot>
    `;
  }

  connectedCallback() {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'toolbar');
    this.#initTabIndex();
    this.addEventListener('keydown', this.#onKeyDown);
  }

  disconnectedCallback() {
    this.removeEventListener('keydown', this.#onKeyDown);
  }

  #items() {
    return Array.from(this.querySelectorAll('button:not(:disabled), a[href], px-toggle:not([disabled])'));
  }

  #initTabIndex() {
    this.#items().forEach((el, i) => { el.tabIndex = i === 0 ? 0 : -1; });
  }
}

export function definePxToolbar(tagName = 'px-toolbar') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxToolbar);
  }
}

definePxToolbar();
