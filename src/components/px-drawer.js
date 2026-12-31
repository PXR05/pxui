const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;
const CLOSE_GLYPH = '×';

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-surface: var(--px-surface, #ffffff);
      --_px-surface-2: var(--px-surface-2, #e9f0f4);
      --_px-fg: var(--px-fg, #14232e);
      --_px-border: var(--px-border, #d0dde5);
      --_px-focus: var(--px-focus, #4ca7d8);
      --_px-backdrop: var(--px-backdrop, rgba(20, 35, 46, 0.42));
      --_px-font-display: var(--px-font-display, 'Silkscreen', ui-monospace, monospace);
      --_px-font-body: var(--px-font-body, 'Space Grotesk', system-ui, sans-serif);
      display: contents;
    }

    dialog:modal {
      box-sizing: border-box;
      overscroll-behavior: contain;
      background-color: var(--_px-surface);
      color: var(--_px-fg);
      border: 0;
      border-left: var(--px-bw, 1px) solid var(--_px-border);
      padding: 0;
      margin: 0 0 0 auto;
      width: min(var(--_drawer-w, 440px), 100vw);
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      overflow: hidden;
      font-family: var(--_px-font-body);
    }

    :host([side="left"]) dialog:modal {
      margin: 0 auto 0 0;
      border-left: 0;
      border-right: var(--px-bw, 1px) solid var(--_px-border);
    }

    :host([size="sm"]) dialog:modal { --_drawer-w: 320px; }
    :host([size="lg"]) dialog:modal { --_drawer-w: 620px; }
    :host([size="full"]) dialog:modal { --_drawer-w: 100vw; border: 0; }

    dialog[open] { display: flex; flex-direction: column; animation: slide-in-r var(--px-motion-md, 140ms) steps(4, end); }
    dialog[data-closing] { animation: slide-out-r var(--px-motion-md, 140ms) steps(4, end) forwards; }
    :host([side="left"]) dialog[open] { animation: slide-in-l var(--px-motion-md, 140ms) steps(4, end); }
    :host([side="left"]) dialog[data-closing] { animation: slide-out-l var(--px-motion-md, 140ms) steps(4, end) forwards; }

    dialog::backdrop {
      background-color: var(--_px-backdrop);
      background-image: repeating-conic-gradient(var(--px-dither-color, rgba(0, 0, 0, 0.16)) 0% 25%, transparent 0% 50%);
      background-size: 4px 4px;
      overflow: hidden;
      overscroll-behavior: contain;
    }
    dialog[open]::backdrop { animation: dr-bd-in var(--px-motion-md, 140ms) steps(3, end); }
    dialog[data-closing]::backdrop { animation: dr-bd-out var(--px-motion-md, 140ms) steps(3, end) forwards; }

    @keyframes slide-in-r { from { transform: translateX(32px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @keyframes slide-out-r { from { transform: translateX(0); opacity: 1; } to { transform: translateX(32px); opacity: 0; } }
    @keyframes slide-in-l { from { transform: translateX(-32px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @keyframes slide-out-l { from { transform: translateX(0); opacity: 1; } to { transform: translateX(-32px); opacity: 0; } }
    @keyframes dr-bd-in { from { opacity: 0; } to { opacity: 1; } }
    @keyframes dr-bd-out { from { opacity: 1; } to { opacity: 0; } }

    .header {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      height: 52px;
      padding: 0 20px;
      border-bottom: var(--px-bw, 1px) solid var(--_px-border);
    }

    .title {
      font-family: var(--_px-font-display);
      font-size: 1.05rem;
      line-height: 1.25;
      min-width: 0;
    }

    .close {
      font: inherit;
      color: var(--_px-fg);
      background-color: var(--_px-surface-2);
      border: 0;
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex: none;
    }
    .close:hover { background-color: color-mix(in srgb, var(--_px-surface-2) 80%, var(--_px-fg)); }
    .close:focus-visible { outline: 2px solid var(--_px-focus); outline-offset: 2px; }

    .body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 24px 20px;
      font-size: var(--px-text-md, 14px);
      overscroll-behavior: contain;
    }

    .footer {
      flex-shrink: 0;
      padding: 16px 20px;
      background-color: color-mix(in srgb, var(--_px-surface-2) 55%, transparent);
    }
    .footer:not(.has-content) { display: none; }

    @media (prefers-reduced-motion: reduce) {
      dialog[open], dialog[open]::backdrop, dialog[data-closing], dialog[data-closing]::backdrop { animation: none; }
    }
  </style>
  <dialog part="dialog">
    <div class="header" part="header">
      <div class="title" part="title"><slot name="title">Panel</slot></div>
      <button type="button" class="close" part="close" aria-label="Close">${CLOSE_GLYPH}</button>
    </div>
    <div class="body" part="body"><slot></slot></div>
    <div class="footer" part="footer"><slot name="footer"></slot></div>
  </dialog>
`;

export class PxDrawer extends BaseElement {
  static observedAttributes = ['open', 'label', 'closedby'];

  #dialog;
  #footer;
  #footerSlot;
  #pressedOutside = false;
  #closing = false;
  #closeTimer;
  #pendingReturnValue = '';

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;

    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#dialog = root.querySelector('dialog');
    this.#footer = root.querySelector('.footer');
    this.#footerSlot = root.querySelector('slot[name="footer"]');

    root.querySelector('.close').addEventListener('click', () => this.close(''));
    this.#footerSlot.addEventListener('slotchange', () => this.#syncFooter());

    this.#dialog.addEventListener('close', () => {
      clearTimeout(this.#closeTimer);
      this.#closeTimer = undefined;
      this.#closing = false;
      this.#dialog.removeAttribute('data-closing');
      const returnValue = this.#pendingReturnValue || this.#dialog.returnValue || '';
      this.#pendingReturnValue = '';
      this.#dialog.returnValue = '';
      if (this.hasAttribute('open')) this.removeAttribute('open');
      this.dispatchEvent(new CustomEvent('px-close', { bubbles: true, composed: true, detail: { returnValue } }));
    });

    this.#dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      if (this.closedby !== 'none') this.close('');
    });

    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      this.#dialog.addEventListener('pointerdown', (e) => {
        this.#pressedOutside = this.closedby === 'any' && this.#isOutside(e);
      });
      this.#dialog.addEventListener('pointerup', (e) => {
        if (this.closedby === 'any' && this.#pressedOutside && this.#isOutside(e)) this.close('');
        this.#pressedOutside = false;
      });
    }
  }

  connectedCallback() {
    this.#dialog.setAttribute('closedby', this.closedby);
    const label = this.getAttribute('label');
    if (label) this.#dialog.setAttribute('aria-label', label);
    this.#syncFooter();
    if (this.hasAttribute('open') && !this.#dialog.open) this.#dialog.showModal();
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (!this.#dialog) return;
    if (name === 'closedby') this.#dialog.setAttribute('closedby', this.closedby);
    else if (name === 'label') {
      if (newValue) this.#dialog.setAttribute('aria-label', newValue);
      else this.#dialog.removeAttribute('aria-label');
    } else if (name === 'open') {
      if (newValue !== null && !this.#dialog.open) this.showModal();
      else if (newValue === null && this.#dialog.open) this.close('');
    }
  }

  get open() { return Boolean(this.#dialog?.open); }
  set open(val) { if (val) this.showModal(); else this.close(''); }
  get closedby() { return this.getAttribute('closedby') || 'any'; }

  showModal() {
    if (!this.#dialog || this.#dialog.open) return;
    clearTimeout(this.#closeTimer);
    this.#closing = false;
    this.#dialog.removeAttribute('data-closing');
    this.#dialog.showModal();
    if (!this.hasAttribute('open')) this.setAttribute('open', '');
    this.dispatchEvent(new CustomEvent('px-open', { bubbles: true, composed: true }));
  }

  close(returnValue = '') {
    if (!this.#dialog || !this.#dialog.open || this.#closing) return;
    this.#pendingReturnValue = String(returnValue);
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { this.#dialog.close(this.#pendingReturnValue); return; }
    this.#closing = true;
    this.#dialog.setAttribute('data-closing', '');
    clearTimeout(this.#closeTimer);
    this.#closeTimer = setTimeout(() => {
      this.#closeTimer = undefined;
      this.#closing = false;
      this.#dialog.removeAttribute('data-closing');
      if (this.#dialog.open) this.#dialog.close(this.#pendingReturnValue);
    }, 160);
  }

  #syncFooter() {
    const nodes = this.#footerSlot.assignedNodes({ flatten: true });
    this.#footer.classList.toggle('has-content', nodes.some((n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim().length > 0)));
  }

  #isOutside(e) {
    const r = this.#dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }
}

export function definePxDrawer(tagName = 'px-drawer') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxDrawer);
  }
}

definePxDrawer();
