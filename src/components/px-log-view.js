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
      --_px-info: var(--px-info, #38bdf8);
      --_px-warn: var(--px-warning, #f59e0b);
      --_px-err: var(--px-danger, #f87171);
      --_px-font-meta: var(--px-font-meta, 'Departure Mono', ui-monospace, monospace);
      --_px-font-mono: var(--px-font-mono, 'IBM Plex Mono', ui-monospace, monospace);
      display: flex;
      flex-direction: column;
      background-color: var(--_px-surface);
      color: var(--_px-fg);
      border: 1px solid var(--_px-border);
      min-height: 180px;
      height: 100%;
      box-sizing: border-box;
    }

    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: stretch;
      border-bottom: 1px solid var(--_px-border);
      background-color: var(--_px-surface-2);
    }

    .filters {
      display: inline-flex;
      align-items: stretch;
    }

    .filters button {
      border: 0;
      border-inline-end: 1px solid var(--_px-border);
      background: transparent;
      color: var(--_px-muted);
      font-family: var(--_px-font-meta);
      font-size: var(--px-text-xs, 12px);
      line-height: 1;
      padding: 0 12px;
      height: var(--px-h-sm, 32px);
      cursor: pointer;
    }

    .filters button[aria-pressed="true"] {
      background-color: var(--_px-accent);
      color: var(--_px-accent-fg);
      font-weight: 700;
    }

    .search {
      flex: 1;
      min-width: 120px;
      border: 0;
      background-color: var(--_px-input);
      color: var(--_px-fg);
      font-family: var(--_px-font-mono);
      font-size: var(--px-text-xs, 12px);
      padding: 0 12px;
      height: var(--px-h-sm, 32px);
      outline: none;
    }

    .rows {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      font-family: var(--_px-font-mono);
      font-size: var(--px-text-xs, 12px);
      font-variant-numeric: tabular-nums;
    }

    .row {
      display: grid;
      grid-template-columns: 76px 48px 68px 1fr;
      gap: 8px;
      padding: 6px 12px;
      border-bottom: 1px solid color-mix(in srgb, var(--_px-border) 55%, transparent);
      align-items: baseline;
    }

    .row:last-child { border-bottom: 0; }
    .time { color: var(--_px-muted); }
    .lvl { font-family: var(--_px-font-meta); font-size: 11px; font-weight: 700; }
    .lvl[data-level="info"] { color: var(--_px-info); }
    .lvl[data-level="warn"] { color: var(--_px-warn); }
    .lvl[data-level="err"] { color: var(--_px-err); }
    .tag { color: var(--_px-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .msg { color: var(--_px-fg); word-break: break-word; }

    .empty {
      padding: 20px 12px;
      text-align: center;
      font-family: var(--_px-font-meta);
      font-size: 12px;
      color: var(--_px-muted);
    }

    @media (max-width: 560px) {
      .row { grid-template-columns: 58px 42px 1fr; }
      .tag { display: none; }
    }
  </style>
  <div class="toolbar" part="toolbar">
    <div class="filters" role="group" aria-label="Log level filter">
      <button type="button" data-lvl="all" aria-pressed="true">all</button>
      <button type="button" data-lvl="info" aria-pressed="false">info</button>
      <button type="button" data-lvl="warn" aria-pressed="false">warn</button>
      <button type="button" data-lvl="err" aria-pressed="false">err</button>
    </div>
    <input type="search" class="search" placeholder="Filter events..." aria-label="Filter log events" />
  </div>
  <div class="rows" part="rows" role="log" aria-live="polite"></div>
`;

export class PxLogView extends BaseElement {
  #rows;
  #search;
  #filterBtns;
  #level = 'all';
  #entries = [];

  constructor() {
    super();
    if (typeof this.attachShadow !== 'function') return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = TEMPLATE_HTML;
    this.#rows = root.querySelector('.rows');
    this.#search = root.querySelector('.search');
    this.#filterBtns = Array.from(root.querySelectorAll('.filters button'));

    this.#filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.#level = btn.dataset.lvl || 'all';
        this.#filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.#render();
      });
    });

    this.#search.addEventListener('input', () => this.#render());
  }

  connectedCallback() {
    const initial = Array.from(this.querySelectorAll('template, [data-log]'));
    if (initial.length && this.#entries.length === 0) {
      for (const el of initial) {
        if (el.hasAttribute('data-log')) {
          this.#entries.push({
            time: el.getAttribute('data-time') || '00:00:00',
            level: el.getAttribute('data-level') || 'info',
            tag: el.getAttribute('data-tag') || 'sys',
            message: el.textContent.trim()
          });
        }
      }
      this.#render();
    }
  }

  push({ time, level = 'info', tag = 'sys', message = '' } = {}) {
    const now = time || new Date().toTimeString().slice(0, 8);
    this.#entries.push({ time: now, level, tag, message });
    if (this.#entries.length > 200) this.#entries.shift();
    this.#render();
    if (this.#rows) this.#rows.scrollTop = this.#rows.scrollHeight;
  }

  clear() {
    this.#entries = [];
    this.#render();
  }

  #render() {
    if (!this.#rows) return;
    const q = (this.#search?.value || '').trim().toLowerCase();
    const visible = this.#entries.filter((e) => {
      if (this.#level !== 'all' && e.level !== this.#level) return false;
      if (q && !`${e.time} ${e.level} ${e.tag} ${e.message}`.toLowerCase().includes(q)) return false;
      return true;
    });

    this.#rows.innerHTML = '';
    if (visible.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'No log entries.';
      this.#rows.appendChild(empty);
      return;
    }

    for (const e of visible) {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = `<span class="time"></span><span class="lvl"></span><span class="tag"></span><span class="msg"></span>`;
      row.querySelector('.time').textContent = e.time;
      const lvl = row.querySelector('.lvl');
      lvl.textContent = e.level;
      lvl.dataset.level = e.level;
      row.querySelector('.tag').textContent = e.tag;
      row.querySelector('.msg').textContent = e.message;
      this.#rows.appendChild(row);
    }
  }
}

export function definePxLogView(tagName = 'px-log-view') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, PxLogView);
  }
}

definePxLogView();
