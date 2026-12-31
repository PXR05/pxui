const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-surface: var(--px-surface, #ffffff);
      --_px-fg: var(--px-fg, #14232e);
      --_px-border: var(--px-border, #d0dde5);
      display: inline-block;
      position: relative;
    }

    .panel {
      position: absolute;
      z-index: 50;
      min-width: 220px;
      padding: 16px;
      background-color: var(--_px-surface);
      color: var(--_px-fg);
      border: 2px solid var(--_px-border);
      top: calc(100% + 8px);
      left: 0;
    }

    :host([align="end"]) .panel { left: auto; right: 0; }
    :host([placement="top"]) .panel { top: auto; bottom: calc(100% + 8px); }
    :host([placement="right"]) .panel { top: 0; left: calc(100% + 8px); }
    :host([placement="left"]) .panel { top: 0; left: auto; right: calc(100% + 8px); }

    .panel[hidden] { display: none; }
    .panel:not([hidden]) { animation: px-pop-in var(--px-motion-fast, 90ms) steps(3, end); }
    @keyframes px-pop-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
    @media (prefers-reduced-motion: reduce) { .panel:not([hidden]) { animation: none; } }
  </style>
  <slot name="trigger"></slot>
  <div class="panel" part="panel" hidden>
    <slot></slot>
  </div>
`;

export class PxPopover extends BaseElement {
  #panel;
  #triggerSlot;
  #isOpen = false;

  #onOutside = (e) => {
    if (this.#isOpen && !e.composedPath().includes(this)) this.close();
  };

  #onTriggerClick = (e) => {
    const trigger = e.target.closest?.('[slot="trigger"]');
    if (!trigger) return;
    e.preventDefault();
    this.toggle();
  };

  #onKeyDown = (e) => {
    if (e.key === 'Escape' && this.#isOpen) {
      e.preventDefault();
      e.stopPropagation();
      this.close();
      this.#trigger()?.focus();
    }
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#panel = root.querySelector('.panel');
    this.#triggerSlot = root.querySelector('slot[name="trigger"]');
    this.#triggerSlot.addEventListener('slotchange', () => this.#syncTrigger());
  }

  connectedCallback() {
    this.addEventListener('click', this.#onTriggerClick);
    this.addEventListener('keydown', this.#onKeyDown);
    document.addEventListener('pointerdown', this.#onOutside);
    this.#syncTrigger();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#onTriggerClick);
    this.removeEventListener('keydown', this.#onKeyDown);
    document.removeEventListener('pointerdown', this.#onOutside);
  }

  open() {
    this.#isOpen = true;
    this.#panel.hidden = false;
    this.#syncTrigger();
    this.dispatchEvent(new CustomEvent('px-open-change', { bubbles: true, composed: true, detail: { open: true } }));
  }

  close() {
    if (!this.#isOpen) return;
    this.#isOpen = false;
    this.#panel.hidden = true;
    this.#syncTrigger();
    this.dispatchEvent(new CustomEvent('px-open-change', { bubbles: true, composed: true, detail: { open: false } }));
  }

  toggle() {
    if (this.#isOpen) this.close();
    else this.open();
  }

  #trigger() { return this.#triggerSlot?.assignedElements({ flatten: true })[0] ?? null; }
  #syncTrigger() {
    const t = this.#trigger();
    if (t) t.setAttribute('aria-expanded', String(this.#isOpen));
  }
}

export function definePxPopover(tagName = 'px-popover') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxPopover);
  }
}

definePxPopover();
