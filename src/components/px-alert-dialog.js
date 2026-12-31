const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-surface: var(--px-surface, #ffffff);
      --_px-surface-2: var(--px-surface-2, #e9f0f4);
      --_px-fg: var(--px-fg, #14232e);
      --_px-border: var(--px-border, #d0dde5);
      --_px-danger: var(--px-danger, #9e3223);
      --_px-backdrop: var(--px-backdrop, rgba(20, 35, 46, 0.48));
      --_px-font-display: var(--px-font-display, 'Silkscreen', ui-monospace, monospace);
      --_px-font-body: var(--px-font-body, 'Space Grotesk', system-ui, sans-serif);
      display: contents;
    }

    dialog:modal {
      overscroll-behavior: contain;
      background-color: var(--_px-surface);
      color: var(--_px-fg);
      border: 2px solid var(--_px-border);
      border-top: 4px solid var(--_px-danger);
      padding: 0;
      margin: auto;
      width: min(28rem, calc(100vw - 2rem));
      max-height: calc(100dvh - 2rem);
      overflow: hidden;
      font-family: var(--_px-font-body);
    }

    dialog[open] { display: flex; flex-direction: column; animation: ad-in var(--px-motion-md, 140ms) steps(4, end); }
    dialog[data-closing] { animation: ad-out var(--px-motion-md, 140ms) steps(4, end) forwards; }
    dialog::backdrop {
      background-color: var(--_px-backdrop);
      background-image: repeating-conic-gradient(var(--px-dither-color, rgba(0, 0, 0, 0.16)) 0% 25%, transparent 0% 50%);
      background-size: 4px 4px;
      overflow: hidden;
      overscroll-behavior: contain;
    }
    dialog[open]::backdrop { animation: ad-bd-in var(--px-motion-md, 140ms) steps(3, end); }
    dialog[data-closing]::backdrop { animation: ad-bd-out var(--px-motion-md, 140ms) steps(3, end) forwards; }

    @keyframes ad-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes ad-out { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(8px); } }
    @keyframes ad-bd-in { from { opacity: 0; } to { opacity: 1; } }
    @keyframes ad-bd-out { from { opacity: 1; } to { opacity: 0; } }

    .header { padding: 1.25rem 1.4rem 0.6rem; }
    .title { font-family: var(--_px-font-display); font-size: 1.15rem; line-height: 1.25; }
    .body { padding: 0.4rem 1.4rem 1.1rem; overflow-y: auto; font-size: 0.88rem; }
    .footer {
      padding: 0.9rem 1.4rem 1.15rem;
      background-color: color-mix(in srgb, var(--_px-surface-2) 55%, transparent);
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    @media (prefers-reduced-motion: reduce) {
      dialog[open], dialog[open]::backdrop, dialog[data-closing], dialog[data-closing]::backdrop { animation: none; }
    }
  </style>
  <dialog part="dialog" role="alertdialog" closedby="none">
    <div class="header" part="header"><div class="title" part="title"><slot name="title">Confirm action</slot></div></div>
    <div class="body" part="body"><slot></slot></div>
    <div class="footer" part="footer"><slot name="footer"></slot></div>
  </dialog>
`;

export class PxAlertDialog extends BaseElement {
  static observedAttributes = ['open', 'label'];
  #dialog;
  #closing = false;
  #closeTimer;
  #pendingReturnValue = '';

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#dialog = root.querySelector('dialog');

    // Alert dialog requires an explicit choice: prevent Esc dismissal
    this.#dialog.addEventListener('cancel', (e) => e.preventDefault());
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
  }

  connectedCallback() {
    const label = this.getAttribute('label');
    if (label) this.#dialog.setAttribute('aria-label', label);
    if (this.hasAttribute('open') && !this.#dialog.open) this.#dialog.showModal();
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (!this.#dialog) return;
    if (name === 'label') {
      if (newValue) this.#dialog.setAttribute('aria-label', newValue);
      else this.#dialog.removeAttribute('aria-label');
    } else if (name === 'open') {
      if (newValue !== null && !this.#dialog.open) this.showModal();
      else if (newValue === null && this.#dialog.open) this.close('');
    }
  }

  get open() { return Boolean(this.#dialog?.open); }
  set open(val) { if (val) this.showModal(); else this.close(''); }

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
    }, 150);
  }
}

export function definePxAlertDialog(tagName = 'px-alert-dialog') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxAlertDialog);
  }
}

definePxAlertDialog();
