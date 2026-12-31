import {
  CAP_W, CLOUD_BOT_H, CLOUD_BOT_RECTS, CLOUD_SIDE_H, CLOUD_SIDE_L_RECTS, CLOUD_SIDE_R_RECTS,
  CLOUD_SIDE_W, CLOUD_TOP_H, CLOUD_TOP_RECTS, renderPixelSvg,
  STONE_BOT_H, STONE_BOT_RECTS, STONE_BOT_RUNES, STONE_TOP_H, STONE_TOP_RECTS, STONE_TOP_RUNES,
  WOOD_BOT_H, WOOD_BOT_RECTS, WOOD_TOP_H, WOOD_TOP_RECTS
} from '../utils/pixel-grid.js';

const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const CLOSE_GLYPH = '×';
const CLOUD_TOP_SVG = renderPixelSvg({ w: CAP_W, h: CLOUD_TOP_H, rects: CLOUD_TOP_RECTS, className: 'cap-svg' });
const CLOUD_BOT_SVG = renderPixelSvg({ w: CAP_W, h: CLOUD_BOT_H, rects: CLOUD_BOT_RECTS, className: 'cap-svg' });
const CLOUD_SIDE_L_SVG = renderPixelSvg({ w: CLOUD_SIDE_W, h: CLOUD_SIDE_H, rects: CLOUD_SIDE_L_RECTS, stretch: true, className: 'side-svg' });
const CLOUD_SIDE_R_SVG = renderPixelSvg({ w: CLOUD_SIDE_W, h: CLOUD_SIDE_H, rects: CLOUD_SIDE_R_RECTS, stretch: true, className: 'side-svg' });
const STONE_TOP_SVG = renderPixelSvg({ w: CAP_W, h: STONE_TOP_H, rects: STONE_TOP_RECTS, runes: STONE_TOP_RUNES, className: 'cap-svg' });
const STONE_BOT_SVG = renderPixelSvg({ w: CAP_W, h: STONE_BOT_H, rects: STONE_BOT_RECTS, runes: STONE_BOT_RUNES, className: 'cap-svg' });
const WOOD_TOP_SVG = renderPixelSvg({ w: CAP_W, h: WOOD_TOP_H, rects: WOOD_TOP_RECTS, className: 'cap-svg' });
const WOOD_BOT_SVG = renderPixelSvg({ w: CAP_W, h: WOOD_BOT_H, rects: WOOD_BOT_RECTS, className: 'cap-svg' });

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
      overscroll-behavior: contain;
      background-color: transparent;
      color: var(--_px-fg);
      border: none;
      padding: 0;
      margin: auto;
      max-width: min(var(--_dialog-w, 38rem), calc(100vw - 2rem));
      max-height: calc(100dvh - 2rem);
      width: 100%;
      overflow: hidden;
      font-family: var(--_px-font-body);
    }

    :host([size="sm"]) dialog:modal { --_dialog-w: 26rem; }
    :host([size="lg"]) dialog:modal { --_dialog-w: 50rem; }

    @media (max-width: 639px) {
      dialog:modal {
        max-width: 100vw;
        max-height: 100dvh;
        width: 100vw;
        height: 100dvh;
        margin: 0;
      }
    }

    dialog[open] { display: flex; flex-direction: column; animation: dialog-in var(--px-motion-md, 140ms) steps(4, end); }
    dialog[data-closing] { animation: dialog-out var(--px-motion-md, 140ms) steps(4, end) forwards; }
    dialog::backdrop {
      background-color: var(--_px-backdrop);
      background-image: repeating-conic-gradient(var(--px-dither-color, rgba(0, 0, 0, 0.16)) 0% 25%, transparent 0% 50%);
      background-size: 4px 4px;
      overflow: hidden;
      overscroll-behavior: contain;
    }
    dialog[open]::backdrop { animation: backdrop-in var(--px-motion-md, 140ms) steps(3, end); }
    dialog[data-closing]::backdrop { animation: backdrop-out var(--px-motion-md, 140ms) steps(3, end) forwards; }

    @keyframes dialog-in {
      0% { opacity: 0; transform: translateY(8px); -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 4 4' shape-rendering='crispEdges'%3E%3Cpath d='M0,0h1v1H0zM2,0h1v1H2zM0,2h1v1H0zM2,2h1v1H2z' fill='%23000'/%3E%3C/svg%3E"); mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 4 4' shape-rendering='crispEdges'%3E%3Cpath d='M0,0h1v1H0zM2,0h1v1H2zM0,2h1v1H0zM2,2h1v1H2z' fill='%23000'/%3E%3C/svg%3E"); }
      50% { opacity: 0.75; transform: translateY(4px); -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 4 4' shape-rendering='crispEdges'%3E%3Cpath d='M0,0h1v1H0zM2,0h1v1H2zM1,1h1v1H1zM3,1h1v1H3zM0,2h1v1H0zM2,2h1v1H2zM1,3h1v1H1zM3,3h1v1H3z' fill='%23000'/%3E%3C/svg%3E"); mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 4 4' shape-rendering='crispEdges'%3E%3Cpath d='M0,0h1v1H0zM2,0h1v1H2zM1,1h1v1H1zM3,1h1v1H3zM0,2h1v1H0zM2,2h1v1H2zM1,3h1v1H1zM3,3h1v1H3z' fill='%23000'/%3E%3C/svg%3E"); }
      100% { opacity: 1; transform: translateY(0); -webkit-mask-image: none; mask-image: none; }
    }
    @keyframes dialog-out { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(8px); } }
    @keyframes backdrop-in { from { opacity: 0; } to { opacity: 1; } }
    @keyframes backdrop-out { from { opacity: 1; } to { opacity: 0; } }
    @keyframes rune-glow { 0%, 100% { opacity: 0.7; } 50% { opacity: 1; } }

    .rune-glow { animation: rune-glow 3.8s ease-in-out infinite; }
    .cap-wrap { display: none; flex-shrink: 0; }
    .cap-svg { display: block; width: 100%; }
    .cap-top .cap-svg { margin-bottom: -1px; }
    .cap-bot .cap-svg { margin-top: -1px; }
    .mid { flex: 1; min-height: 0; display: flex; flex-direction: column; }
    .side-svg { display: none; width: 100%; height: 100%; }

    .face {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background-color: var(--_px-surface);
      color: var(--_px-fg);
      border: var(--px-bw, 1px) solid var(--_px-border);
    }

    :host([frame="cloud"]) .face {
      border: 0;
      background-color: var(--px-cloud-light, #f4fcf9);
      color: #0e1b24;
      --px-fg: #0e1b24;
      --px-surface-2: #d5edf3;
      --px-border: #b3d5e7;
    }

    :host([frame="stone"]) .face {
      border: 0;
      background-color: var(--px-stone-face, #d5dee3);
      color: #1f2930;
      --px-fg: #1f2930;
      --px-surface-2: #bec9d0;
      --px-border: #95a3ad;
    }

    :host([frame="wood"]) .face {
      border: 0;
      background-color: var(--px-wood-face, #f5f0e2);
      color: #2b1d12;
      --px-fg: #2b1d12;
      --px-surface-2: #ded3b8;
      --px-border: #baa47e;
    }

    @media (min-width: 640px) {
      :host([frame="cloud"]) .cap-wrap,
      :host([frame="stone"]) .cap-wrap,
      :host([frame="wood"]) .cap-wrap { display: block; }

      :host([frame="cloud"]) .cap-wrap { padding-inline: 1.25rem; }
      :host([frame="cloud"]) .mid {
        display: grid;
        grid-template-columns: 1.25rem 1fr 1.25rem;
        grid-template-rows: minmax(0, 1fr);
      }
      :host([frame="cloud"]) .side-svg { display: block; }
      .side-l { margin-right: -1px; }
      .side-r { margin-left: -1px; }

      :host([frame="stone"]) .face {
        background: linear-gradient(
          to right,
          var(--px-stone-light, #b8c2c8) 0%,
          var(--px-stone-light, #b8c2c8) 0.8333%,
          var(--px-stone-mid, #88949c) 0.8333%,
          var(--px-stone-mid, #88949c) 1.6667%,
          var(--px-stone-face, #d5dee3) 1.6667%,
          var(--px-stone-face, #d5dee3) 98.3333%,
          var(--px-stone-dark, #58646e) 98.3333%,
          var(--px-stone-dark, #58646e) 99.1667%,
          var(--px-stone-deep, #333d46) 99.1667%,
          var(--px-stone-deep, #333d46) 100%
        );
      }

      :host([frame="wood"]) .face {
        background: linear-gradient(
          to right,
          var(--px-wood-light, #a87b4f) 0%,
          var(--px-wood-light, #a87b4f) 0.8333%,
          var(--px-wood-mid, #7d5634) 0.8333%,
          var(--px-wood-mid, #7d5634) 1.6667%,
          var(--px-wood-face, #f5f0e2) 1.6667%,
          var(--px-wood-face, #f5f0e2) 98.3333%,
          var(--px-wood-dark, #573922) 98.3333%,
          var(--px-wood-dark, #573922) 99.1667%,
          var(--px-wood-deep, #382315) 99.1667%,
          var(--px-wood-deep, #382315) 100%
        );
      }
    }

    .header {
      flex-shrink: 0;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      padding: 1.25rem 1.5rem 0.9rem;
    }

    .body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 0.4rem 1.5rem 1rem;
      overscroll-behavior: contain;
    }

    .footer {
      flex-shrink: 0;
      padding: 0.9rem 1.5rem 1.25rem;
      background-color: color-mix(in srgb, var(--_px-surface-2) 55%, transparent);
    }
    :host([frame="cloud"]) .footer,
    :host([frame="stone"]) .footer,
    :host([frame="wood"]) .footer { background-color: transparent; }
    .footer:not(.has-content) { display: none; }

    .title {
      font-family: var(--_px-font-display);
      font-size: clamp(1.15rem, 2.2vw, 1.5rem);
      line-height: 1.25;
      min-width: 0;
    }

    .close {
      font: inherit;
      color: inherit;
      background-color: var(--_px-surface-2);
      border: 0;
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex: none;
      transition: background-color 120ms ease;
    }
    .close:hover { background-color: color-mix(in srgb, var(--_px-surface-2) 80%, var(--_px-fg)); }
    .close:focus-visible { outline: 2px solid var(--_px-focus); outline-offset: 2px; }
    :host([frame="cloud"]) .close { background-color: color-mix(in srgb, var(--px-cloud-shadow, #b3d5e7) 55%, transparent); color: #0e1b24; }
    :host([frame="cloud"]) .close:hover { background-color: var(--px-cloud-shadow, #b3d5e7); }
    :host([frame="stone"]) .close { background-color: color-mix(in srgb, var(--px-stone-mid, #88949c) 28%, transparent); color: #1f2930; }
    :host([frame="wood"]) .close { background-color: color-mix(in srgb, var(--px-wood-mid, #7d5634) 22%, transparent); color: #2b1d12; }
    :host([frame="wood"]) .close:hover { background-color: color-mix(in srgb, var(--px-wood-mid, #7d5634) 34%, transparent); }

    @media (prefers-reduced-motion: reduce) {
      dialog[open], dialog[open]::backdrop, dialog[data-closing], dialog[data-closing]::backdrop, .rune-glow { animation: none; }
    }
  </style>
  <dialog part="dialog">
    <div class="cap-wrap cap-top"></div>
    <div class="mid">
      <div class="side-l"></div>
      <div class="face" part="face">
        <div class="header" part="header">
          <div class="title" part="title"><slot name="title">Dialog</slot></div>
          <button type="button" class="close" part="close" aria-label="Close">${CLOSE_GLYPH}</button>
        </div>
        <div class="body" part="body"><slot></slot></div>
        <div class="footer" part="footer"><slot name="footer"></slot></div>
      </div>
      <div class="side-r"></div>
    </div>
    <div class="cap-wrap cap-bot"></div>
  </dialog>
`;

export class PxDialog extends BaseElement {
  static observedAttributes = ['open', 'label', 'closedby', 'frame'];

  #dialog;
  #capTop;
  #capBot;
  #sideL;
  #sideR;
  #closeBtn;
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
    this.#capTop = root.querySelector('.cap-top');
    this.#capBot = root.querySelector('.cap-bot');
    this.#sideL = root.querySelector('.side-l');
    this.#sideR = root.querySelector('.side-r');
    this.#closeBtn = root.querySelector('.close');
    this.#footer = root.querySelector('.footer');
    this.#footerSlot = root.querySelector('slot[name="footer"]');

    this.#closeBtn.addEventListener('click', () => this.close(''));
    this.#footerSlot.addEventListener('slotchange', () => this.#syncFooterVisibility());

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
    this.#renderChrome();
    this.#syncClosedBy();
    this.#syncLabel();
    this.#syncFooterVisibility();
    if (this.hasAttribute('open') && !this.#dialog.open) this.#dialog.showModal();
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (!this.#dialog) return;
    if (name === 'frame') this.#renderChrome();
    else if (name === 'closedby') this.#syncClosedBy();
    else if (name === 'label') this.#syncLabel();
    else if (name === 'open') {
      if (newValue !== null && !this.#dialog.open) this.showModal();
      else if (newValue === null && this.#dialog.open) this.close('');
    }
  }

  get open() { return Boolean(this.#dialog?.open); }
  set open(val) { if (val) this.showModal(); else this.close(''); }
  get frame() { return this.getAttribute('frame') || 'none'; }
  set frame(val) { this.setAttribute('frame', val); }
  get closedby() { return this.getAttribute('closedby') || 'any'; }
  set closedby(val) { this.setAttribute('closedby', val); }

  showModal() {
    if (!this.#dialog || this.#dialog.open) return;
    clearTimeout(this.#closeTimer);
    this.#closing = false;
    this.#dialog.removeAttribute('data-closing');
    this.#renderChrome();
    this.#syncClosedBy();
    this.#syncLabel();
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

  #renderChrome() {
    if (!this.#capTop) return;
    if (this.frame === 'stone') {
      this.#capTop.innerHTML = STONE_TOP_SVG;
      this.#capBot.innerHTML = STONE_BOT_SVG;
      this.#sideL.innerHTML = '';
      this.#sideR.innerHTML = '';
    } else if (this.frame === 'cloud') {
      this.#capTop.innerHTML = CLOUD_TOP_SVG;
      this.#capBot.innerHTML = CLOUD_BOT_SVG;
      this.#sideL.innerHTML = CLOUD_SIDE_L_SVG;
      this.#sideR.innerHTML = CLOUD_SIDE_R_SVG;
    } else if (this.frame === 'wood') {
      this.#capTop.innerHTML = WOOD_TOP_SVG;
      this.#capBot.innerHTML = WOOD_BOT_SVG;
      this.#sideL.innerHTML = '';
      this.#sideR.innerHTML = '';
    } else {
      this.#capTop.innerHTML = '';
      this.#capBot.innerHTML = '';
      this.#sideL.innerHTML = '';
      this.#sideR.innerHTML = '';
    }
  }

  #syncClosedBy() { this.#dialog.setAttribute('closedby', this.closedby); }
  #syncLabel() {
    const label = this.getAttribute('label');
    if (label) this.#dialog.setAttribute('aria-label', label);
    else this.#dialog.removeAttribute('aria-label');
  }
  #syncFooterVisibility() {
    const nodes = this.#footerSlot.assignedNodes({ flatten: true });
    this.#footer.classList.toggle('has-content', nodes.some((n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim().length > 0)));
  }
  #isOutside(e) {
    const r = this.#dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }
}

export function definePxDialog(tagName = 'px-dialog') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxDialog);
  }
}

definePxDialog();
