const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

let tabsUid = 0;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-surface: var(--px-surface, #ffffff);
      --_px-surface-slot: var(--px-surface-2, #e9f0f4);
      --_px-fg: var(--px-fg, #14232e);
      --_px-fg-muted: var(--px-fg-muted, #445d6e);
      --_px-accent: var(--px-accent, #4ca7d8);
      --_px-accent-fg: var(--px-accent-fg, #0e1e29);
      --_px-focus: var(--px-focus, #4ca7d8);
      --_px-font-meta: var(--px-font-meta, 'Space Mono', ui-monospace, monospace);
      display: block;
    }

    .root {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 0;
    }

    :host([orientation="vertical"]) .root {
      flex-direction: row;
      align-items: stretch;
    }

    .tablist {
      flex-shrink: 0;
      display: flex;
      flex-wrap: nowrap;
      align-items: stretch;
      min-height: var(--px-h-md, 36px);
      height: var(--px-h-md, 36px);
      overflow-x: auto;
      gap: 0;
      background-color: var(--_px-surface-slot);
      border-bottom: var(--px-bw, var(--px-unit, 2px)) solid var(--px-border, #d0dde5);
      padding: 0;
      scrollbar-width: thin;
      box-sizing: border-box;
    }
    :host([orientation="vertical"]) .tablist {
      border-bottom: 0;
      border-inline-end: var(--px-bw, var(--px-unit, 2px)) solid var(--px-border, #d0dde5);
      height: auto;
      min-height: 0;
    }

    :host([orientation="vertical"]) .tablist {
      flex-direction: column;
      overflow-x: visible;
      overflow-y: auto;
      min-width: 150px;
    }

    ::slotted([slot="tab"]) {
      position: relative;
      flex: none;
      display: inline-flex;
      align-items: center;
      appearance: none;
      font: inherit;
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      font-weight: 400;
      line-height: 1;
      color: var(--_px-fg-muted);
      background-color: transparent;
      border: 0;
      border-inline-end: var(--px-bw, var(--px-unit, 2px)) solid var(--px-border, #d0dde5);
      border-bottom: var(--px-bw, var(--px-unit, 2px)) solid transparent;
      padding: 0 14px;
      height: 100%;
      cursor: pointer;
      white-space: nowrap;
      margin: 0;
      transition: background-color var(--px-motion-fast, 90ms) steps(2, end), color var(--px-motion-fast, 90ms) steps(2, end);
    }

    ::slotted([slot="tab"]:hover) {
      color: var(--_px-fg);
      background-color: color-mix(in srgb, var(--_px-surface) 65%, transparent);
    }

    ::slotted([slot="tab"][aria-selected="true"]) {
      color: var(--_px-accent-fg);
      background-color: var(--_px-accent);
      font-weight: 700;
      border-bottom: 2px solid var(--_px-accent-fg);
    }

    :host([orientation="vertical"]) ::slotted([slot="tab"]) {
      border-inline-end: 0;
      border-bottom: 1px solid var(--px-border, #d0dde5);
    }

    :host([orientation="vertical"]) ::slotted([slot="tab"]:last-of-type) {
      border-bottom: 0;
    }

    :host([orientation="vertical"]) ::slotted([slot="tab"][aria-selected="true"]) {
      border-inline-end: 2px solid var(--_px-accent-fg);
    }

    ::slotted([slot="tab"]:focus-visible) {
      outline: 2px solid var(--_px-focus);
      outline-offset: -2px;
    }

    .panels {
      flex: 1;
      min-height: 0;
      display: grid;
      background-color: var(--_px-surface);
      color: var(--_px-fg);
    }

    ::slotted([slot="panel"]) {
      grid-area: 1 / 1;
      min-width: 0;
      min-height: 0;
      height: 100%;
    }

    ::slotted([slot="panel"]:not([hidden])) {
      animation: px-tab-in 120ms ease-out;
    }

    @keyframes px-tab-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @media (prefers-reduced-motion: reduce) {
      ::slotted([slot="panel"]:not([hidden])) { animation: none; }
    }
  </style>
  <div class="root" part="root">
    <div class="tablist" role="tablist" part="tablist">
      <slot name="tab"></slot>
    </div>
    <div class="panels" part="panels">
      <slot name="panel"></slot>
    </div>
  </div>
`;

export class PxTabs extends BaseElement {
  static observedAttributes = ['label', 'orientation', 'activation', 'value'];

  #idPrefix = `px-tabs-${++tabsUid}`;
  #tablist;
  #tabSlot;
  #panelSlot;
  #tabs = [];
  #panels = [];
  #selectedIndex = 0;

  #onTabClick = (e) => {
    const tab = e.target.closest?.('[slot="tab"]');
    if (!tab) return;
    const idx = this.#tabs.indexOf(tab);
    if (idx !== -1) this.#selectIndex(idx, { focus: false, emit: true });
  };

  #onKeyDown = (e) => {
    const tab = e.target.closest?.('[slot="tab"]');
    if (!tab) return;
    const idx = this.#tabs.indexOf(tab);
    if (idx === -1) return;

    const isVertical = this.orientation === 'vertical';
    const prevKey = isVertical ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight';
    let targetIdx = -1;

    if (e.key === prevKey) targetIdx = (idx - 1 + this.#tabs.length) % this.#tabs.length;
    else if (e.key === nextKey) targetIdx = (idx + 1) % this.#tabs.length;
    else if (e.key === 'Home') targetIdx = 0;
    else if (e.key === 'End') targetIdx = this.#tabs.length - 1;
    else if (this.activation === 'manual' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.#selectIndex(idx, { focus: false, emit: true });
      return;
    } else return;

    e.preventDefault();
    if (this.activation === 'manual') this.#tabs[targetIdx]?.focus();
    else this.#selectIndex(targetIdx, { focus: true, emit: true });
  };

  #onBeforeMatch = (e) => {
    const panel = e.target.closest?.('[slot="panel"]');
    if (!panel) return;
    const idx = this.#panels.indexOf(panel);
    if (idx !== -1) this.#selectIndex(idx, { focus: false, emit: true });
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;

    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;

    this.#tablist = root.querySelector('.tablist');
    this.#tabSlot = root.querySelector('slot[name="tab"]');
    this.#panelSlot = root.querySelector('slot[name="panel"]');

    this.#tabSlot.addEventListener('slotchange', () => this.#syncItems());
    this.#panelSlot.addEventListener('slotchange', () => this.#syncItems());
  }

  connectedCallback() {
    this.addEventListener('click', this.#onTabClick);
    this.addEventListener('keydown', this.#onKeyDown);
    this.addEventListener('beforematch', this.#onBeforeMatch);
    this.#syncTablistAttrs();
    this.#syncItems();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#onTabClick);
    this.removeEventListener('keydown', this.#onKeyDown);
    this.removeEventListener('beforematch', this.#onBeforeMatch);
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (!this.#tablist) return;
    if (name === 'label' || name === 'orientation') this.#syncTablistAttrs();
    else if (name === 'value' && newValue !== null) {
      const idx = this.#findIndexByValue(newValue);
      if (idx !== -1 && idx !== this.#selectedIndex) this.#selectIndex(idx, { focus: false, emit: false });
    }
  }

  get orientation() {
    return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal';
  }

  get activation() {
    return this.getAttribute('activation') === 'manual' ? 'manual' : 'auto';
  }

  get value() {
    const tab = this.#tabs[this.#selectedIndex];
    return tab?.getAttribute('data-value') ?? tab?.id ?? String(this.#selectedIndex);
  }

  set value(val) {
    const idx = this.#findIndexByValue(String(val));
    if (idx !== -1) this.#selectIndex(idx, { focus: false, emit: false });
  }

  select(valueOrIndex) {
    const idx = typeof valueOrIndex === 'number' ? valueOrIndex : this.#findIndexByValue(String(valueOrIndex));
    if (idx >= 0 && idx < this.#tabs.length) this.#selectIndex(idx, { focus: false, emit: true });
  }

  #findIndexByValue(val) {
    return this.#tabs.findIndex((tab, i) => (tab.getAttribute('data-value') ?? tab.id ?? String(i)) === val);
  }

  #syncTablistAttrs() {
    this.#tablist.setAttribute('aria-orientation', this.orientation);
    const label = this.getAttribute('label');
    if (label) this.#tablist.setAttribute('aria-label', label);
    else this.#tablist.removeAttribute('aria-label');
  }

  #syncItems() {
    this.#tabs = this.#tabSlot.assignedElements({ flatten: true });
    this.#panels = this.#panelSlot.assignedElements({ flatten: true });

    this.#tabs.forEach((tab, i) => {
      if (!tab.id) tab.id = `${this.#idPrefix}-tab-${i}`;
      tab.setAttribute('role', 'tab');
      if (tab.tagName === 'BUTTON' && !tab.hasAttribute('type')) tab.setAttribute('type', 'button');
      const panel = this.#panels[i];
      if (panel) {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
      }
    });

    if (this.#tabs.length === 0) return;

    const attrVal = this.getAttribute('value');
    const preselectedIdx = attrVal !== null
      ? this.#findIndexByValue(attrVal)
      : this.#tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const nextIdx = preselectedIdx !== -1 ? preselectedIdx : Math.min(this.#selectedIndex, this.#tabs.length - 1);
    this.#selectIndex(nextIdx, { focus: false, emit: false });
  }

  #selectIndex(index, { focus = false, emit = false } = {}) {
    if (index < 0 || index >= this.#tabs.length) return;
    this.#selectedIndex = index;

    this.#tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
      if (selected && focus) {
        tab.focus();
        tab.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }
    });

    this.#panels.forEach((panel, i) => {
      const selected = i === index;
      if (selected) {
        panel.removeAttribute('hidden');
        panel.setAttribute('tabindex', '0');
      } else {
        panel.setAttribute('hidden', 'until-found');
        panel.removeAttribute('tabindex');
      }
    });

    if (emit) {
      this.dispatchEvent(new CustomEvent('px-tab-change', {
        bubbles: true,
        composed: true,
        detail: { value: this.value, index }
      }));
    }
  }
}

export function definePxTabs(tagName = 'px-tabs') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxTabs);
  }
}

definePxTabs();
