const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;
const CLOSE_GLYPH = '×';

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-surface: var(--px-surface, #ffffff);
      --_px-surface-2: var(--px-surface-2, #e9f0f4);
      --_px-fg: var(--px-fg, #14232e);
      --_px-muted: var(--px-fg-muted, #445d6e);
      --_px-info: var(--px-info, #5eaee6);
      --_px-accent: var(--px-accent, #4ca7d8);
      --_px-success: var(--px-success, #4f684a);
      --_px-warning: var(--px-warning, #d99b43);
      --_px-danger: var(--px-danger, #9e3223);
      --_px-border: var(--px-border, #d0dde5);
      --_px-font-meta: var(--px-font-meta, 'Space Mono', ui-monospace, monospace);
      --_px-font-body: var(--px-font-body, 'Space Grotesk', system-ui, sans-serif);

      position: fixed;
      z-index: 100;
      bottom: 20px;
      right: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: min(340px, calc(100vw - 32px));
      pointer-events: none;
    }

    :host([position="top-right"]) { bottom: auto; top: 76px; }
    :host([position="bottom-left"]) { right: auto; left: 20px; }

    .toast {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 16px;
      background-color: var(--_px-surface);
      color: var(--_px-fg);
      border: 2px solid var(--_px-border);
      border-inline-start: 4px solid var(--_px-info);
      font-family: var(--_px-font-body);
      animation: toast-in var(--px-motion-md, 140ms) steps(4, end);
    }

    .toast[data-tone="success"] { border-inline-start-color: var(--_px-success); }
    .toast[data-tone="warning"] { border-inline-start-color: var(--_px-warning); }
    .toast[data-tone="danger"] { border-inline-start-color: var(--_px-danger); }

    .title {
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      font-weight: 700;
      margin: 0;
    }

    .desc {
      font-size: var(--px-text-sm, 13px);
      color: var(--_px-muted);
      margin: 3px 0 0;
    }

    .close {
      background: var(--_px-surface-2);
      color: var(--_px-fg);
      border: 0;
      width: 24px;
      height: 24px;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex: none;
    }

    .toast[data-closing] {
      animation: toast-out 140ms ease-in forwards;
    }

    @keyframes toast-in {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes toast-out {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(6px); }
    }

    @media (prefers-reduced-motion: reduce) {
      .toast, .toast[data-closing] { animation: none; }
    }
  </style>
  <div role="region" aria-live="polite" aria-label="Notifications" class="stack"></div>
`;

export class PxToastRegion extends BaseElement {
  #stack;

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#stack = root.querySelector('.stack');
  }

  show({ title = 'Notice', description = '', tone = 'info', duration = 3800 } = {}) {
    if (!this.#stack) return null;
    const el = document.createElement('div');
    el.className = 'toast';
    el.dataset.tone = tone;

    const text = document.createElement('div');
    const titleEl = document.createElement('p');
    titleEl.className = 'title';
    titleEl.textContent = title;
    text.appendChild(titleEl);

    if (description) {
      const descEl = document.createElement('p');
      descEl.className = 'desc';
      descEl.textContent = description;
      text.appendChild(descEl);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.textContent = CLOSE_GLYPH;

    const dismiss = () => {
      if (el.dataset.closing) return;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced) { el.remove(); return; }
      el.dataset.closing = 'true';
      setTimeout(() => el.remove(), 140);
    };
    closeBtn.addEventListener('click', dismiss);

    el.append(text, closeBtn);
    this.#stack.appendChild(el);

    if (duration > 0) setTimeout(dismiss, duration);
    return el;
  }
}

export function definePxToast(tagName = 'px-toast-region') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxToastRegion);
  }
}

export function pxToast(options) {
  if (typeof document === 'undefined') return null;
  let region = document.querySelector('px-toast-region');
  if (!region) {
    region = document.createElement('px-toast-region');
    document.body.appendChild(region);
  }
  return region.show(options);
}

definePxToast();
