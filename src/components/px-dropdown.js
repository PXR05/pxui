const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-surface: var(--px-surface, #ffffff);
      --_px-surface-2: var(--px-surface-2, #e9f0f4);
      --_px-fg: var(--px-fg, #14232e);
      --_px-border: var(--px-border, #d0dde5);
      --_px-accent: var(--px-accent, #4ca7d8);
      --_px-accent-fg: var(--px-accent-fg, #0e1e29);
      --_px-font-meta: var(--px-font-meta, 'Space Mono', ui-monospace, monospace);
      display: inline-block;
      position: relative;
    }

    .menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: 50;
      min-width: 180px;
      padding: 0;
      background-color: var(--_px-surface);
      border: 2px solid var(--_px-border);
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    :host([align="end"]) .menu {
      left: auto;
      right: 0;
    }

    .menu[hidden] {
      display: none;
    }

    .menu:not([hidden]) {
      animation: px-pop-in 120ms ease-out;
    }

    @keyframes px-pop-in {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (prefers-reduced-motion: reduce) {
      .menu:not([hidden]) { animation: none; }
    }

    ::slotted([slot="item"]) {
      appearance: none;
      font: inherit;
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      color: var(--_px-fg);
      background: transparent;
      border: 0;
      border-bottom: 1px solid var(--_px-border);
      padding: 8px 12px;
      text-align: left;
      text-decoration: none;
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      width: 100%;
    }

    ::slotted([slot="item"]:last-of-type) {
      border-bottom: 0;
    }

    ::slotted([slot="item"]:hover),
    ::slotted([slot="item"]:focus-visible) {
      background-color: var(--_px-accent);
      color: var(--_px-accent-fg);
      outline: none;
    }

    ::slotted([slot="item"][data-tone="danger"]) {
      color: var(--px-danger, #e06655);
    }

    ::slotted([slot="item"][data-tone="danger"]:hover),
    ::slotted([slot="item"][data-tone="danger"]:focus-visible) {
      background-color: var(--px-danger, #e06655);
      color: var(--px-danger-fg, #08090c);
    }
  </style>
  <slot name="trigger"></slot>
  <div class="menu" role="menu" part="menu" hidden>
    <slot name="item"></slot>
  </div>
`;

export class PxDropdown extends BaseElement {
  #menu;
  #triggerSlot;
  #itemSlot;
  #open = false;

  #onOutside = (e) => {
    if (this.#open && !e.composedPath().includes(this)) this.close();
  };

  #onTriggerClick = (e) => {
    const trigger = e.target.closest?.('[slot="trigger"]');
    if (!trigger) return;
    e.preventDefault();
    this.toggle();
  };

  #onItemClick = (e) => {
    const item = e.target.closest?.('[slot="item"]');
    if (!item) return;
    const value = item.getAttribute('data-value') ?? item.textContent.trim();
    this.close();
    this.dispatchEvent(new CustomEvent('px-select', { bubbles: true, composed: true, detail: { value } }));
  };

  #onKeyDown = (e) => {
    const items = this.#items();
    if (e.key === 'Escape' && this.#open) {
      e.preventDefault();
      e.stopPropagation();
      this.close();
      this.#trigger()?.focus();
    } else if (this.#open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      if (!items.length) return;
      const cur = items.indexOf(document.activeElement);
      const next = e.key === 'ArrowDown'
        ? (cur + 1) % items.length
        : (cur - 1 + items.length) % items.length;
      items[next]?.focus();
    } else if (this.#open && e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (this.#open && e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#menu = root.querySelector('.menu');
    this.#triggerSlot = root.querySelector('slot[name="trigger"]');
    this.#itemSlot = root.querySelector('slot[name="item"]');

    this.#triggerSlot.addEventListener('slotchange', () => this.#syncRoles());
    this.#itemSlot.addEventListener('slotchange', () => this.#syncRoles());
  }

  connectedCallback() {
    this.addEventListener('click', this.#onTriggerClick);
    this.addEventListener('click', this.#onItemClick);
    this.addEventListener('keydown', this.#onKeyDown);
    document.addEventListener('pointerdown', this.#onOutside);
    this.#syncRoles();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#onTriggerClick);
    this.removeEventListener('click', this.#onItemClick);
    this.removeEventListener('keydown', this.#onKeyDown);
    document.removeEventListener('pointerdown', this.#onOutside);
  }

  open() {
    this.#open = true;
    this.#menu.hidden = false;
    this.#trigger()?.setAttribute('aria-expanded', 'true');
  }

  close() {
    this.#open = false;
    this.#menu.hidden = true;
    this.#trigger()?.setAttribute('aria-expanded', 'false');
  }

  toggle() {
    if (this.#open) this.close();
    else {
      this.open();
      this.#items()[0]?.focus();
    }
  }

  #trigger() {
    return this.#triggerSlot?.assignedElements({ flatten: true })[0] ?? null;
  }

  #items() {
    return this.#itemSlot?.assignedElements({ flatten: true }) ?? [];
  }

  #syncRoles() {
    const trigger = this.#trigger();
    if (trigger) {
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-expanded', String(this.#open));
    }
    for (const item of this.#items()) {
      item.setAttribute('role', 'menuitem');
      if (item.tagName === 'BUTTON' && !item.hasAttribute('type')) item.setAttribute('type', 'button');
    }
  }
}

export function definePxDropdown(tagName = 'px-dropdown') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxDropdown);
  }
}

definePxDropdown();
