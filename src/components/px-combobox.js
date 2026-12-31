const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

const CLOSE_SVG = '<svg class="icon" width="9" height="9" viewBox="0 0 9 9" fill="currentColor" aria-hidden="true"><path d="M1 1h1v1H1V1zm6 0h1v1H7V1zM2 2h1v1H2V2zm4 0h1v1H6V2zM3 3h1v1H3V3zm2 0h1v1H5V3zM4 4h1v1H4V4zM3 5h1v1H3V5zm2 0h1v1H5V5zM2 6h1v1H2V6zm4 0h1v1H6V6zM1 7h1v1H1V7zm6 0h1v1H7V7z"/></svg>';
const CHEVRON_SVG = '<svg class="icon" width="12" height="12" viewBox="0 0 11 11" fill="currentColor" aria-hidden="true"><path d="M1 3h2v1H1V3zm7 0h2v1H8V3zM2 4h2v1H2V4zm5 0h2v1H7V4zM3 5h2v1H3V5zm3 0h2v1H6V5zM4 6h3v1H4V6zm1 1h1v1H5V7z"/></svg>';

const TEMPLATE_HTML = `
  <style>
    *, *::before, *::after { box-sizing: border-box; }

    :host {
      --_px-input: var(--px-surface-input, #eef4f7);
      --_px-surface: var(--px-surface, #ffffff);
      --_px-slot: var(--px-surface-2, #e9f0f4);
      --_px-focus-bg: var(--px-surface, #ffffff);
      --_px-ink: var(--px-fg, #14232e);
      --_px-muted: var(--px-fg-muted, #445d6e);
      --_px-border: var(--px-border, #d0dde5);
      --_px-rune: var(--px-accent, #4ca7d8);
      --_px-rune-ink: var(--px-accent-fg, #0e1e29);
      --_px-font-body: var(--px-font-body, 'Space Grotesk', system-ui, sans-serif);
      --_px-font-meta: var(--px-font-meta, 'Space Mono', ui-monospace, monospace);
      display: block;
      position: relative;
      font-family: var(--_px-font-body);
    }

    :host([disabled]) {
      opacity: 0.55;
      pointer-events: none;
    }

    .wrap {
      position: relative;
    }

    .control {
      display: flex;
      align-items: center;
      min-height: var(--px-h-md, 36px);
      height: var(--px-h-md, 36px);
      background-color: var(--_px-input);
      border: var(--px-bw, 1px) solid var(--_px-border);
      transition: background-color 140ms ease, border-color 140ms ease;
    }

    .control:focus-within {
      background-color: var(--_px-focus-bg);
      outline: 2px solid var(--_px-rune);
      outline-offset: 0;
    }

    input {
      font: inherit;
      font-size: var(--px-text-md, 14px);
      line-height: 1.25;
      color: var(--_px-ink);
      background: transparent;
      border: 0;
      padding: 0 12px;
      height: 100%;
      flex: 1;
      min-width: 0;
      outline: none;
      text-overflow: ellipsis;
    }

    input::placeholder {
      color: var(--_px-muted);
      opacity: 0.8;
    }

    input::-webkit-search-decoration,
    input::-webkit-search-cancel-button,
    input::-webkit-search-results-button,
    input::-webkit-search-results-decoration,
    input::-ms-clear {
      -webkit-appearance: none;
      appearance: none;
      display: none;
    }

    .actions {
      display: inline-flex;
      align-items: center;
      flex: none;
    }

    .action {
      font: inherit;
      color: var(--_px-muted);
      background: transparent;
      border: 0;
      width: 34px;
      height: 100%;
      padding: 0;
      cursor: pointer;
      display: grid;
      place-items: center;
      flex: none;
      transition: background-color 120ms ease, color 120ms ease;
    }

    .action:hover {
      color: var(--_px-ink);
      background-color: var(--_px-slot);
    }

    .action .icon {
      display: block;
    }

    .toggle .icon {
      transition: transform 140ms ease;
    }

    .wrap[data-open="true"] .toggle .icon {
      transform: rotate(180deg);
    }

    .clear[hidden] {
      display: none;
    }

    .listbox {
      position: absolute;
      inset: calc(100% + 4px) 0 auto 0;
      z-index: 40;
      margin: 0;
      padding: 0;
      list-style: none;
      max-height: 220px;
      overflow-y: auto;
      background-color: var(--_px-surface);
      border: var(--px-bw, 1px) solid var(--_px-border);
    }

    .listbox[hidden] {
      display: none;
    }

    .listbox:not([hidden]) {
      animation: px-pop-in 120ms ease-out;
    }

    @keyframes px-pop-in {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (prefers-reduced-motion: reduce) {
      .listbox:not([hidden]) { animation: none; }
      .toggle .icon { transition: none; }
    }

    .option {
      padding: 8px 12px;
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      color: var(--_px-ink);
      border-bottom: 1px solid var(--_px-border);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .option:last-child { border-bottom: 0; }

    .option[data-active="true"],
    .option:hover {
      background-color: var(--_px-rune);
      color: var(--_px-rune-ink);
      font-weight: 700;
    }

    .option[aria-selected="true"]::after {
      content: "";
      width: 8px;
      height: 8px;
      background-color: currentColor;
      flex: none;
    }

    .listbox[aria-multiselectable="true"] .option {
      justify-content: flex-start;
      gap: 10px;
    }

    .listbox[aria-multiselectable="true"] .option[aria-selected="true"]::after {
      content: none;
    }

    .check {
      width: 12px;
      height: 12px;
      border: 1px solid currentColor;
      display: inline-grid;
      place-items: center;
      flex: none;
    }

    .option[aria-selected="true"] .check::after {
      content: "";
      width: 6px;
      height: 6px;
      background-color: currentColor;
    }

    .empty {
      padding: 8px 10px;
      font-family: var(--_px-font-meta);
      font-size: 0.75rem;
      color: var(--_px-muted);
    }
  </style>
  <div class="wrap" part="control" data-open="false">
    <div class="control">
      <input
        type="text"
        part="input"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        aria-expanded="false"
        aria-controls="px-cb-list"
      />
      <div class="actions">
        <button type="button" class="action clear" part="clear" aria-label="Clear selection" hidden>${CLOSE_SVG}</button>
        <button type="button" class="action toggle" part="toggle" aria-label="Toggle options" tabindex="-1">${CHEVRON_SVG}</button>
      </div>
    </div>
    <ul class="listbox" part="listbox" id="px-cb-list" role="listbox" hidden></ul>
  </div>
`;

export class PxCombobox extends BaseElement {
  static formAssociated = true;
  static observedAttributes = ['name', 'value', 'placeholder', 'label', 'disabled', 'required', 'allow-custom', 'empty-text', 'multiple'];

  #internals;
  #wrap;
  #input;
  #listbox;
  #clearBtn;
  #toggleBtn;
  #options = [];
  #filtered = [];
  #activeIndex = -1;
  #value = '';
  #selected = [];
  #isOpen = false;
  #observer;
  #resizeObserver;
  #measureCtx = null;

  #onOutsideClick = (e) => {
    if (!this.#isOpen) return;
    if (!e.composedPath().includes(this)) this.#closeList();
  };

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;

    this.#internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
    root.innerHTML = TEMPLATE_HTML;

    this.#wrap = root.querySelector('.wrap');
    this.#input = root.querySelector('input');
    this.#listbox = root.querySelector('.listbox');
    this.#clearBtn = root.querySelector('.clear');
    this.#toggleBtn = root.querySelector('.toggle');

    this.#input.addEventListener('input', () => {
      this.#filter(this.#input.value);
      this.#openList();
      if (!this.multiple && this.hasAttribute('allow-custom')) {
        this.#setValue(this.#input.value, { emit: true, updateInput: false });
      }
      this.#syncClearButton();
    });

    this.#input.addEventListener('focus', () => {
      if (this.multiple) {
        this.#input.value = '';
      }
      this.#filter('');
      this.#openList();
    });

    this.#input.addEventListener('keydown', (e) => this.#handleKeyDown(e));

    this.#clearBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.#clearBtn.addEventListener('click', () => {
      if (this.multiple) {
        this.#setSelected([], { emit: true });
        this.#input.value = '';
      } else {
        this.#setValue('', { emit: true, updateInput: true });
      }
      this.#filter('');
      this.#input.focus();
      this.#openList();
    });

    this.#toggleBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.#toggleBtn.addEventListener('click', () => {
      if (this.#isOpen) {
        this.#closeList();
      } else {
        if (this.multiple) {
          this.#input.value = '';
        }
        this.#filter('');
        this.#openList();
        this.#input.focus();
      }
    });

    this.#listbox.addEventListener('mousedown', (e) => e.preventDefault());

    this.#listbox.addEventListener('click', (e) => {
      const li = e.target.closest?.('[role="option"]');
      if (!li) return;
      const opt = this.#filtered[Number(li.dataset.index)];
      if (!opt || opt.disabled) return;
      if (this.multiple) {
        this.#toggleValue(opt.value, { emit: true });
        this.#input.value = '';
        this.#filter('');
        this.#input.focus();
      } else {
        this.#setValue(opt.value, { emit: true, updateInput: true });
        this.#closeList();
        this.#input.focus();
      }
    });
  }

  connectedCallback() {
    this.#readOptions();
    this.#syncAttrs();
    this.#syncInputText();
    this.#syncFormState();
    this.#syncClearButton();

    if (typeof MutationObserver !== 'undefined') {
      this.#observer = new MutationObserver(() => {
        this.#readOptions();
        if (this.#isOpen) this.#filter(this.#input.value);
        else this.#syncInputText();
      });
      this.#observer.observe(this, { childList: true, subtree: true, characterData: true, attributes: true });
    }

    if (typeof ResizeObserver !== 'undefined') {
      this.#resizeObserver = new ResizeObserver(() => {
        if (this.multiple) this.#syncInputText();
      });
      this.#resizeObserver.observe(this.#input);
    }

    document.fonts?.ready?.then(() => {
      if (this.isConnected && this.multiple) this.#syncInputText();
    });

    document.addEventListener('pointerdown', this.#onOutsideClick);
  }

  disconnectedCallback() {
    this.#observer?.disconnect();
    this.#resizeObserver?.disconnect();
    document.removeEventListener('pointerdown', this.#onOutsideClick);
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (!this.#input) return;
    if (name === 'value') {
      if (this.multiple) {
        this.#setSelected(this.#parseList(newValue ?? ''), { emit: false });
      } else {
        this.#setValue(newValue ?? '', { emit: false, updateInput: true });
      }
    } else if (name === 'multiple') {
      this.#syncAttrs();
      if (this.multiple) {
        const seed = this.#selected.length > 0 ? this.#selected : this.#parseList(this.#value);
        this.#setSelected(seed, { emit: false });
      } else {
        const first = this.#selected[0] ?? this.#value;
        this.#selected = [];
        this.#setValue(first, { emit: false, updateInput: true });
      }
      this.#syncInputText();
      this.#syncFormState();
    } else {
      this.#syncAttrs();
      this.#syncFormState();
    }
  }

  formResetCallback() {
    const initial = this.getAttribute('value') ?? '';
    if (this.multiple) {
      this.#setSelected(this.#parseList(initial), { emit: false });
      this.#syncInputText();
    } else {
      this.#setValue(initial, { emit: false, updateInput: true });
    }
  }

  formDisabledCallback(disabled) {
    if (this.#input) this.#input.disabled = disabled;
    if (this.#toggleBtn) this.#toggleBtn.disabled = disabled;
    if (this.#clearBtn) this.#clearBtn.disabled = disabled;
  }

  get multiple() { return this.hasAttribute('multiple'); }
  set multiple(val) { this.toggleAttribute('multiple', Boolean(val)); }

  get value() { return this.multiple ? this.#selected.join(',') : this.#value; }
  set value(val) {
    const str = String(val ?? '');
    if (this.multiple) {
      this.#setSelected(this.#parseList(str), { emit: false });
    } else {
      this.#setValue(str, { emit: false, updateInput: true });
    }
  }

  get values() {
    return this.multiple ? [...this.#selected] : (this.#value ? [this.#value] : []);
  }
  set values(arr) {
    const list = Array.isArray(arr) ? arr.map((v) => String(v).trim()).filter(Boolean) : [];
    const unique = [...new Set(list)];
    if (this.multiple) {
      this.#setSelected(unique, { emit: false });
    } else {
      this.#setValue(unique[0] ?? '', { emit: false, updateInput: true });
    }
  }

  get form() { return this.#internals?.form ?? null; }

  #parseList(str) {
    return [...new Set(String(str).split(',').map((s) => s.trim()).filter(Boolean))];
  }

  #isSelected(val) {
    return this.multiple ? this.#selected.includes(val) : this.#value === val;
  }

  #measureText(text) {
    if (typeof document === 'undefined' || !this.#input) return 0;
    if (!this.#measureCtx) {
      this.#measureCtx = document.createElement('canvas').getContext('2d');
    }
    if (!this.#measureCtx) return 0;
    const cs = getComputedStyle(this.#input);
    this.#measureCtx.font = cs.font || `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}` || '14px monospace';
    return this.#measureCtx.measureText(text).width;
  }

  #formatSelectionSummary() {
    if (this.#selected.length === 0) return '';
    const labels = this.#selected.map((val) => {
      const opt = this.#options.find((o) => o.value === val);
      return opt ? opt.label : val;
    });
    const availWidth = Math.max(0, (this.#input?.clientWidth ?? 0) - 24);
    if (availWidth <= 0) {
      return labels.length <= 2
        ? labels.join(', ')
        : `${labels.slice(0, 2).join(', ')} (+${labels.length - 2})`;
    }
    const full = labels.join(', ');
    if (this.#measureText(full) <= availWidth) return full;
    for (let k = labels.length - 1; k >= 1; k--) {
      const candidate = `${labels.slice(0, k).join(', ')} (+${labels.length - k})`;
      if (this.#measureText(candidate) <= availWidth) return candidate;
    }
    return labels.length > 1 ? `${labels[0]} (+${labels.length - 1})` : labels[0];
  }

  #readOptions() {
    const optionEls = Array.from(this.querySelectorAll('option'));
    this.#options = optionEls.map((el) => ({
      value: el.hasAttribute('value') ? el.getAttribute('value') : el.textContent.trim(),
      label: el.textContent.trim(),
      disabled: el.disabled,
      selected: el.hasAttribute('selected')
    }));
    this.#filtered = this.#options.slice();

    if (this.multiple) {
      if (this.#selected.length === 0) {
        if (this.hasAttribute('value')) {
          this.#selected = this.#parseList(this.getAttribute('value') ?? '');
        } else {
          const fromOpts = this.#options.filter((o) => o.selected).map((o) => o.value);
          if (fromOpts.length > 0) this.#selected = [...new Set(fromOpts)];
        }
        this.#value = this.#selected.join(',');
      }
    } else if (this.hasAttribute('value') && this.#value === '') {
      this.#value = this.getAttribute('value') ?? '';
    }
  }

  #syncAttrs() {
    const disabled = this.hasAttribute('disabled');
    this.#input.disabled = disabled;
    this.#toggleBtn.disabled = disabled;
    this.#clearBtn.disabled = disabled;
    const label = this.getAttribute('label');
    if (label) this.#input.setAttribute('aria-label', label);
    else this.#input.removeAttribute('aria-label');

    if (this.multiple) {
      this.#listbox.setAttribute('aria-multiselectable', 'true');
    } else {
      this.#listbox.removeAttribute('aria-multiselectable');
    }

    this.#syncPlaceholder();
  }

  #syncPlaceholder() {
    const placeholder = this.getAttribute('placeholder') ?? '';
    if (this.multiple && this.#isOpen && this.#selected.length > 0) {
      this.#input.placeholder = this.#formatSelectionSummary();
    } else {
      this.#input.placeholder = placeholder;
    }
  }

  #syncInputText() {
    if (this.multiple) {
      if (!this.#isOpen) {
        this.#input.value = this.#formatSelectionSummary();
      }
      this.#syncPlaceholder();
      this.#syncClearButton();
      return;
    }
    const match = this.#options.find((o) => o.value === this.#value);
    this.#input.value = match ? match.label : this.#value;
    this.#syncClearButton();
  }

  #syncClearButton() {
    const hasContent = this.multiple
      ? (this.#selected.length > 0 || Boolean(this.#input.value))
      : Boolean(this.#input.value || this.#value);
    this.#clearBtn.hidden = !hasContent;
  }

  #syncFormState() {
    if (!this.#internals) return;
    if (this.multiple) {
      const name = this.getAttribute('name');
      if (this.#selected.length > 0 && name) {
        const fd = new FormData();
        for (const v of this.#selected) fd.append(name, v);
        this.#internals.setFormValue(fd);
      } else {
        this.#internals.setFormValue(null);
      }
      if (this.hasAttribute('required') && this.#selected.length === 0) {
        this.#internals.setValidity({ valueMissing: true }, 'Please select at least one option.', this.#input);
      } else {
        this.#internals.setValidity({});
      }
    } else {
      this.#internals.setFormValue(this.#value);
      if (this.hasAttribute('required') && !this.#value) {
        this.#internals.setValidity({ valueMissing: true }, 'Please select an option.', this.#input);
      } else {
        this.#internals.setValidity({});
      }
    }
  }

  #emitChange() {
    const values = this.multiple ? [...this.#selected] : (this.#value ? [this.#value] : []);
    this.dispatchEvent(new CustomEvent('px-change', {
      bubbles: true,
      composed: true,
      detail: { value: this.value, values }
    }));
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  #setValue(val, { emit = false, updateInput = true } = {}) {
    const changed = this.#value !== val;
    this.#value = val;
    if (updateInput) this.#syncInputText();
    this.#syncFormState();
    this.#syncClearButton();
    if (emit && changed) this.#emitChange();
  }

  #setSelected(nextValues, { emit = false } = {}) {
    const unique = [...new Set(nextValues)];
    const changed = unique.length !== this.#selected.length || unique.some((v, i) => v !== this.#selected[i]);
    this.#selected = unique;
    this.#value = unique.join(',');
    this.#syncInputText();
    this.#syncFormState();
    this.#syncClearButton();
    if (this.#isOpen) this.#renderList();
    if (emit && changed) this.#emitChange();
  }

  #toggleValue(val, { emit = false } = {}) {
    if (this.#selected.includes(val)) {
      this.#setSelected(this.#selected.filter((v) => v !== val), { emit });
    } else {
      this.#setSelected([...this.#selected, val], { emit });
    }
  }

  #filter(query) {
    const q = query.trim().toLowerCase();
    this.#filtered = q
      ? this.#options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q))
      : this.#options.slice();
    this.#activeIndex = this.multiple
      ? (this.#filtered.length > 0 ? 0 : -1)
      : this.#filtered.findIndex((o) => o.value === this.#value);
    this.#renderList();
  }

  #renderList() {
    this.#listbox.textContent = '';
    if (this.#filtered.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty';
      empty.textContent = this.getAttribute('empty-text') || 'No matching options';
      this.#listbox.appendChild(empty);
      this.#input.removeAttribute('aria-activedescendant');
      return;
    }

    this.#filtered.forEach((opt, i) => {
      const li = document.createElement('li');
      li.className = 'option';
      li.id = `px-cb-opt-${i}`;
      li.setAttribute('role', 'option');
      li.dataset.index = String(i);
      li.setAttribute('aria-selected', String(this.#isSelected(opt.value)));
      li.dataset.active = String(i === this.#activeIndex);

      if (this.multiple) {
        const check = document.createElement('span');
        check.className = 'check';
        check.setAttribute('aria-hidden', 'true');
        li.appendChild(check);
        const text = document.createElement('span');
        text.textContent = opt.label;
        li.appendChild(text);
      } else {
        li.textContent = opt.label;
      }

      this.#listbox.appendChild(li);
      if (i === this.#activeIndex) this.#input.setAttribute('aria-activedescendant', li.id);
    });

    if (this.#activeIndex < 0) this.#input.removeAttribute('aria-activedescendant');
  }

  #openList() {
    this.#isOpen = true;
    this.#wrap.dataset.open = 'true';
    this.#listbox.hidden = false;
    this.#input.setAttribute('aria-expanded', 'true');
    this.#syncPlaceholder();
  }

  #closeList() {
    this.#isOpen = false;
    this.#wrap.dataset.open = 'false';
    this.#listbox.hidden = true;
    this.#input.setAttribute('aria-expanded', 'false');
    this.#input.removeAttribute('aria-activedescendant');
    this.#syncInputText();
  }

  #handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!this.#isOpen) { this.#filter(this.#input.value); this.#openList(); return; }
      if (this.#filtered.length > 0) {
        this.#activeIndex = (this.#activeIndex + 1) % this.#filtered.length;
        this.#renderList();
        this.#listbox.querySelector(`[data-index="${this.#activeIndex}"]`)?.scrollIntoView({ block: 'nearest' });
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!this.#isOpen) { this.#filter(this.#input.value); this.#openList(); return; }
      if (this.#filtered.length > 0) {
        this.#activeIndex = (this.#activeIndex - 1 + this.#filtered.length) % this.#filtered.length;
        this.#renderList();
        this.#listbox.querySelector(`[data-index="${this.#activeIndex}"]`)?.scrollIntoView({ block: 'nearest' });
      }
    } else if (e.key === 'Enter' && this.#isOpen) {
      if (this.multiple) {
        if (this.#activeIndex >= 0 && this.#filtered[this.#activeIndex] && !this.#filtered[this.#activeIndex].disabled) {
          e.preventDefault();
          this.#toggleValue(this.#filtered[this.#activeIndex].value, { emit: true });
          this.#input.value = '';
          this.#filter('');
        } else if (this.hasAttribute('allow-custom') && this.#input.value.trim()) {
          e.preventDefault();
          const custom = this.#input.value.trim();
          if (!this.#selected.includes(custom)) {
            this.#setSelected([...this.#selected, custom], { emit: true });
          }
          this.#input.value = '';
          this.#filter('');
        }
      } else if (this.#activeIndex >= 0 && this.#filtered[this.#activeIndex]) {
        e.preventDefault();
        this.#setValue(this.#filtered[this.#activeIndex].value, { emit: true, updateInput: true });
        this.#closeList();
      }
    } else if (e.key === 'Escape' && this.#isOpen) {
      e.preventDefault();
      e.stopPropagation();
      this.#closeList();
    } else if (e.key === 'Home' && this.#isOpen && this.#filtered.length > 0) {
      e.preventDefault();
      this.#activeIndex = 0;
      this.#renderList();
    } else if (e.key === 'End' && this.#isOpen && this.#filtered.length > 0) {
      e.preventDefault();
      this.#activeIndex = this.#filtered.length - 1;
      this.#renderList();
    }
  }
}

export function definePxCombobox(tagName = 'px-combobox') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxCombobox);
  }
}

definePxCombobox();
