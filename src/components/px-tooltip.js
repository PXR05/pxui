const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-tip-bg: var(--px-primary, #14232e);
      --_px-tip-fg: var(--px-primary-fg, #f6f9fb);
      --_px-font-meta: var(--px-font-meta, 'Space Mono', ui-monospace, monospace);
      display: inline-block;
      position: relative;
    }

    .tip {
      position: absolute;
      z-index: 60;
      padding: 4px 8px;
      background-color: var(--_px-tip-bg);
      color: var(--_px-tip-fg);
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      line-height: 1.3;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity 120ms ease-out, transform 120ms ease-out;
      bottom: calc(100% + 8px);
      left: 50%;
      transform: translate(-50%, 4px);
    }

    :host([placement="bottom"]) .tip {
      bottom: auto;
      top: calc(100% + 6px);
      transform: translate(-50%, -4px);
    }

    :host([placement="left"]) .tip {
      bottom: auto;
      left: auto;
      right: calc(100% + 6px);
      top: 50%;
      transform: translate(4px, -50%);
    }

    :host([placement="right"]) .tip {
      bottom: auto;
      left: calc(100% + 6px);
      top: 50%;
      transform: translate(-4px, -50%);
    }

    :host(:hover:not([data-dismissed])) .tip,
    :host(:focus-within:not([data-dismissed])) .tip {
      opacity: 1;
      transform: translate(-50%, 0);
    }

    :host([placement="left"]:hover:not([data-dismissed])) .tip,
    :host([placement="left"]:focus-within:not([data-dismissed])) .tip,
    :host([placement="right"]:hover:not([data-dismissed])) .tip,
    :host([placement="right"]:focus-within:not([data-dismissed])) .tip {
      transform: translate(0, -50%);
    }

    @media (prefers-reduced-motion: reduce) {
      .tip { transition: none; }
    }
  </style>
  <slot></slot>
  <span class="tip" role="tooltip" part="tooltip"></span>
`;

export class PxTooltip extends BaseElement {
  static observedAttributes = ['text'];
  #tip;

  #onKeyDown = (e) => {
    if (e.key === 'Escape') this.setAttribute('data-dismissed', '');
  };
  #onReset = () => { this.removeAttribute('data-dismissed'); };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#tip = root.querySelector('.tip');
  }

  connectedCallback() {
    this.#sync();
    this.addEventListener('keydown', this.#onKeyDown);
    this.addEventListener('pointerleave', this.#onReset);
    this.addEventListener('focusout', this.#onReset);
  }

  disconnectedCallback() {
    this.removeEventListener('keydown', this.#onKeyDown);
    this.removeEventListener('pointerleave', this.#onReset);
    this.removeEventListener('focusout', this.#onReset);
  }

  attributeChangedCallback() { this.#sync(); }

  #sync() {
    if (this.#tip) this.#tip.textContent = this.getAttribute('text') || '';
  }
}

export function definePxTooltip(tagName = 'px-tooltip') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxTooltip);
  }
}

definePxTooltip();
