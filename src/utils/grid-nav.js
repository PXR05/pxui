import { playStep } from './sound.js';

let gridNavInstalled = false;

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  'px-switch:not([disabled])',
  'px-toggle:not([disabled])',
  'px-knob:not([disabled])',
  'px-number-field:not([disabled])'
].join(',');

function isTypingTarget(el) {
  if (!(el instanceof Element)) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function getItems(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.closest('[hidden]')) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

function findSpatialNeighbor(current, items, dir) {
  const cur = current.getBoundingClientRect();
  const cx = cur.left + cur.width / 2;
  const cy = cur.top + cur.height / 2;
  let best = null;
  let bestScore = Infinity;

  for (const el of items) {
    if (el === current) continue;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const dx = x - cx;
    const dy = y - cy;

    if (dir === 'right' && dx <= 4) continue;
    if (dir === 'left' && dx >= -4) continue;
    if (dir === 'down' && dy <= 4) continue;
    if (dir === 'up' && dy >= -4) continue;

    const primary = dir === 'left' || dir === 'right' ? Math.abs(dx) : Math.abs(dy);
    const secondary = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
    const score = primary + secondary * 2.4;

    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}

export function installGridNav() {
  if (typeof document === 'undefined' || gridNavInstalled) return;
  gridNavInstalled = true;

  document.addEventListener('keydown', (e) => {
    const active = document.activeElement;
    if (!(active instanceof Element)) return;
    const container = active.closest('[data-px-nav="grid"]');
    if (!container) return;

    const key = e.key;
    const vim = !isTypingTarget(active);
    let dir = null;
    if (key === 'ArrowRight' || (vim && key === 'l')) dir = 'right';
    else if (key === 'ArrowLeft' || (vim && key === 'h')) dir = 'left';
    else if (key === 'ArrowDown' || (vim && key === 'j')) dir = 'down';
    else if (key === 'ArrowUp' || (vim && key === 'k')) dir = 'up';
    if (!dir) return;

    const items = getItems(container);
    if (items.length < 2) return;
    const next = findSpatialNeighbor(active, items, dir);
    if (!next) return;

    e.preventDefault();
    for (const item of items) item.removeAttribute('data-px-nav-active');
    next.setAttribute('data-px-nav-active', 'true');
    next.focus();
    playStep(dir === 'right' || dir === 'down' ? 1 : -1);
    container.dispatchEvent(
      new CustomEvent('px-nav-move', {
        bubbles: true,
        composed: true,
        detail: { target: next, direction: dir, index: items.indexOf(next), total: items.length }
      })
    );
  });
}
