const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const TEMPLATE_HTML = `
  <style>
    :host {
      --_px-surface: var(--px-surface, #11151c);
      --_px-surface-2: var(--px-surface-2, #1a202b);
      --_px-input: var(--px-surface-input, #0d1016);
      --_px-fg: var(--px-fg, #e6ecf5);
      --_px-muted: var(--px-fg-muted, #8795a8);
      --_px-border: var(--px-border, #293242);
      --_px-accent: var(--px-accent, #38bdf8);
      --_px-accent-fg: var(--px-accent-fg, #080b10);
      --_px-backdrop: var(--px-backdrop, rgba(4, 6, 10, 0.78));
      --_px-font-meta: var(--px-font-meta, 'Departure Mono', ui-monospace, monospace);
      --_px-font-body: var(--px-font-body, 'Space Grotesk', system-ui, sans-serif);
      display: contents;
    }

    dialog:modal {
      padding: 0;
      margin: 12vh auto auto;
      width: min(560px, calc(100vw - 24px));
      max-height: 70dvh;
      background-color: var(--_px-surface);
      color: var(--_px-fg);
      border: 2px solid var(--_px-border);
      font-family: var(--_px-font-body);
      overflow: hidden;
    }

    dialog[open] {
      display: flex;
      flex-direction: column;
      animation: cmd-in var(--px-motion-md, 140ms) steps(4, end);
    }

    dialog::backdrop {
      background-color: var(--_px-backdrop);
      background-image: repeating-conic-gradient(var(--px-dither-color, rgba(56, 189, 248, 0.16)) 0% 25%, transparent 0% 50%);
      background-size: 4px 4px;
    }

    @keyframes cmd-in {
      from { opacity: 0; transform: translateY(-6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .search-row {
      display: flex;
      align-items: center;
      border-bottom: 1px solid var(--_px-border);
      background-color: var(--_px-input);
    }

    .prompt {
      padding: 0 10px 0 12px;
      font-family: var(--_px-font-meta);
      font-size: 12px;
      color: var(--_px-accent);
      user-select: none;
    }

    input {
      flex: 1;
      height: 40px;
      border: 0;
      background: transparent;
      color: var(--_px-fg);
      font-family: var(--_px-font-body);
      font-size: 14px;
      outline: none;
      padding-inline-end: 12px;
    }

    input::placeholder {
      color: var(--_px-muted);
    }

    .list {
      overflow-y: auto;
      max-height: 320px;
      display: flex;
      flex-direction: column;
    }

    .item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      width: 100%;
      min-height: 36px;
      padding: 0 12px;
      border: 0;
      border-bottom: 1px solid var(--_px-border);
      background: transparent;
      color: var(--_px-fg);
      font-family: var(--_px-font-meta);
      font-size: 12px;
      text-align: left;
      cursor: pointer;
    }

    .item:last-child {
      border-bottom: 0;
    }

    .item[data-active="true"],
    .item:hover {
      background-color: var(--_px-accent);
      color: var(--_px-accent-fg);
    }

    .item-meta {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .group {
      font-size: 11px;
      opacity: 0.72;
    }

    .kbd {
      padding: 2px 6px;
      font-size: 11px;
      background-color: var(--_px-surface-2);
      color: var(--_px-fg);
      border: 1px solid var(--_px-border);
    }

    .empty {
      padding: 20px 12px;
      text-align: center;
      font-family: var(--_px-font-meta);
      font-size: 12px;
      color: var(--_px-muted);
    }

    .foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 12px;
      background-color: var(--_px-surface-2);
      border-top: 1px solid var(--_px-border);
      font-family: var(--_px-font-meta);
      font-size: 11px;
      color: var(--_px-muted);
    }

    slot { display: none; }
  </style>
  <dialog part="dialog" aria-label="Command palette">
    <div class="search-row">
      <span class="prompt" aria-hidden="true">&gt;</span>
      <input type="text" part="input" autocomplete="off" spellcheck="false" />
    </div>
    <div class="list" part="list" role="listbox"></div>
    <div class="foot">
      <span>↑↓ move · ↵ run</span>
      <span>esc close</span>
    </div>
    <slot></slot>
  </dialog>
`;

export class PxCommand extends BaseElement {
  static observedAttributes = ['placeholder', 'hotkey'];

  #dialog;
  #input;
  #list;
  #items = [];
  #filtered = [];
  #activeIndex = 0;

  #onGlobalKeyDown = (e) => {
    if (!this.hasAttribute('hotkey')) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (this.open) this.close();
      else this.showModal();
    }
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#dialog = root.querySelector('dialog');
    this.#input = root.querySelector('input');
    this.#list = root.querySelector('.list');

    root.querySelector('slot').addEventListener('slotchange', () => this.#collectItems());

    this.#input.addEventListener('input', () => {
      this.#activeIndex = 0;
      this.#render();
    });

    this.#input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (this.#filtered.length) {
          this.#activeIndex = (this.#activeIndex + 1) % this.#filtered.length;
          this.#render();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (this.#filtered.length) {
          this.#activeIndex = (this.#activeIndex - 1 + this.#filtered.length) % this.#filtered.length;
          this.#render();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = this.#filtered[this.#activeIndex];
        if (item) this.#select(item);
      }
    });

    this.#dialog.addEventListener('click', (e) => {
      if (e.target === this.#dialog) this.close();
    });

    this.#dialog.addEventListener('close', () => {
      this.dispatchEvent(new CustomEvent('px-close', { bubbles: true, composed: true }));
    });
  }

  connectedCallback() {
    this.#input.placeholder = this.getAttribute('placeholder') || 'Type a command...';
    this.#collectItems();
    window.addEventListener('keydown', this.#onGlobalKeyDown);
  }

  disconnectedCallback() {
    window.removeEventListener('keydown', this.#onGlobalKeyDown);
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (name === 'placeholder' && this.#input) {
      this.#input.placeholder = newVal || 'Type a command...';
    }
  }

  get open() { return Boolean(this.#dialog?.open); }

  showModal() {
    if (!this.#dialog || this.#dialog.open) return;
    this.#collectItems();
    this.#input.value = '';
    this.#activeIndex = 0;
    this.#render();
    this.#dialog.showModal();
    this.#input.focus();
    this.dispatchEvent(new CustomEvent('px-open', { bubbles: true, composed: true }));
  }

  close() {
    if (this.#dialog?.open) this.#dialog.close();
  }

  #collectItems() {
    this.#items = Array.from(this.querySelectorAll('[data-value], button, option')).map((el) => ({
      value: el.getAttribute('data-value') || el.getAttribute('value') || el.textContent.trim(),
      label: el.textContent.trim(),
      group: el.getAttribute('data-group') || '',
      shortcut: el.getAttribute('data-shortcut') || ''
    }));
    this.#render();
  }

  #render() {
    if (!this.#list) return;
    const q = (this.#input?.value || '').trim().toLowerCase();
    this.#filtered = q
      ? this.#items.filter((i) => `${i.label} ${i.group} ${i.value}`.toLowerCase().includes(q))
      : this.#items;

    this.#list.innerHTML = '';
    if (this.#filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'No matching commands.';
      this.#list.appendChild(empty);
      return;
    }

    this.#filtered.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'item';
      btn.setAttribute('role', 'option');
      if (idx === this.#activeIndex) btn.dataset.active = 'true';

      const label = document.createElement('span');
      label.textContent = item.label;

      const meta = document.createElement('span');
      meta.className = 'item-meta';
      if (item.group) {
        const g = document.createElement('span');
        g.className = 'group';
        g.textContent = item.group;
        meta.appendChild(g);
      }
      if (item.shortcut) {
        const k = document.createElement('span');
        k.className = 'kbd';
        k.textContent = item.shortcut;
        meta.appendChild(k);
      }

      btn.append(label, meta);
      btn.addEventListener('click', () => this.#select(item));
      this.#list.appendChild(btn);
    });
  }

  #select(item) {
    this.close();
    this.dispatchEvent(
      new CustomEvent('px-select', {
        bubbles: true,
        composed: true,
        detail: { value: item.value, label: item.label, group: item.group }
      })
    );
  }
}

export function definePxCommand(tagName = 'px-command') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxCommand);
  }
}

definePxCommand();
