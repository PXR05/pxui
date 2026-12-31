import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('package.json has zero dependencies and all exports exist without px-icon', async () => {
  const pkg = JSON.parse(await fs.readFile(path.join(rootDir, 'package.json'), 'utf8'));
  assert.equal(pkg.name, '@polyzero/ui');
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.exports['./components/icon'], undefined);

  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const fileRel = typeof target === 'string' ? target : target.import;
    const stat = await fs.stat(path.join(rootDir, fileRel));
    assert.ok(stat.isFile(), `Export ${subpath} -> ${fileRel} must exist`);
  }
});

test('all 18 Web Components/helpers and pixelGrid are SSR-safe in Node', async () => {
  const entry = await import('../src/index.js');
  assert.equal(entry.PxIcon, undefined);
  assert.equal(entry.ICONS, undefined);

  for (const name of [
    'PxDialog', 'PxAlertDialog', 'PxDrawer',
    'PxTabs', 'PxAccordion', 'PxCollapsible',
    'PxCombobox', 'PxSelect', 'PxNumberField', 'PxSwitch',
    'PxToggle', 'PxToggleGroup', 'PxToolbar',
    'PxDropdown', 'PxContextMenu', 'PxPopover', 'PxTooltip',
    'PxToastRegion', 'pxToast',
    'PxSplit', 'PxCommand', 'PxKnob', 'PxMeterBar', 'PxLogView',
    'PxFader', 'PxXyPad', 'PxSparkline', 'PxLedMatrix',
    'defineAll', 'installGridNav'
  ]) {
    assert.equal(typeof entry[name], 'function', `${name} must be exported as function`);
  }
  assert.equal(typeof entry.sound.playTick, 'function');
  assert.equal(typeof entry.pixelGrid.buildBezelFrame, 'function');
  assert.ok(entry.pixelGrid.buildBezelFrame({ w: 32, h: 16 }).length > 0);
  assert.ok(entry.pixelGrid.CLOUD_TOP_RECTS.length > 0);
  assert.ok(entry.pixelGrid.STONE_TOP_RECTS.length > 0);
  assert.ok(entry.pixelGrid.WOOD_TOP_RECTS.length > 0);
  assert.ok(entry.pixelGrid.WOOD_BOT_RECTS.length > 0);
});

test('tokens.css defines base, cloud (light/dark), stone (moss), and wood', async () => {
  const tokensCss = await fs.readFile(path.join(rootDir, 'src/styles/tokens.css'), 'utf8');
  for (const needle of [
    'data-px-theme="base"',
    'data-px-theme="cloud"',
    'data-px-theme="stone"',
    'data-px-theme="wood"',
    'data-px-theme="slate"',
    'data-px-theme="paper"',
    'data-px-theme="lcd"',
    'data-px-theme="phosphor"',
    '#5a8257',
    '#8aad53',
    'data-px-mode="light"',
    'data-px-mode="dark"',
    'light-dark(',
    'Departure Mono'
  ]) {
    assert.ok(tokensCss.includes(needle), `tokens.css missing ${needle}`);
  }
});

test('alert-dialog and drawer have enter/exit animation handling', async () => {
  const ad = await fs.readFile(path.join(rootDir, 'src/components/px-alert-dialog.js'), 'utf8');
  const dr = await fs.readFile(path.join(rootDir, 'src/components/px-drawer.js'), 'utf8');
  assert.match(ad, /data-closing/);
  assert.match(dr, /data-closing/);
});

test('Astro build generated showcase landing, components index, and individual pages', async () => {
  const landing = await fs.readFile(path.join(rootDir, 'docs/dist/index.html'), 'utf8');
  assert.match(landing, /showcase-grid/);
  assert.match(landing, /id="site-config-drawer"/);
  assert.match(landing, /id="config-trigger"/);
  assert.match(landing, /id="mobile-nav-drawer"/);
  const systemPage = await fs.readFile(path.join(rootDir, 'docs/dist/system/index.html'), 'utf8');
  assert.match(systemPage, /Design system/);
  assert.match(systemPage, /Departure Mono/);
  const compIndex = await fs.readFile(path.join(rootDir, 'docs/dist/components/index.html'), 'utf8');
  assert.match(compIndex, /Components/);
  assert.match(compIndex, /pxui-sidebar-scroll/);
  assert.ok(!compIndex.includes('<px-icon'));
  for (const slug of ['button', 'dialog', 'alert-dialog', 'drawer', 'meter', 'themes']) {
    const page = await fs.readFile(path.join(rootDir, `docs/dist/components/${slug}/index.html`), 'utf8');
    assert.match(page, /data-copy-code/, `${slug} page must have copy button`);
  }
});
