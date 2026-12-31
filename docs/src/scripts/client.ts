import "@pxui/index.js";
import { pxToast, sound } from "@pxui/index.js";

const root = document.documentElement;
const cfgSoundSwitch = document.getElementById("cfg-sound-switch") as
  | (HTMLElement & { checked?: boolean })
  | null;
const cmdTrigger = document.getElementById("cmd-trigger");
const globalCmd = document.getElementById("global-command") as
  | (HTMLElement & { showModal?: () => void })
  | null;

function getSystemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getCurrentMode(): "light" | "dark" {
  const attr = root.dataset.pxMode;
  if (attr === "light" || attr === "dark") return attr;
  return getSystemDark() ? "dark" : "light";
}

function syncThemeUI() {
  const active = root.dataset.pxTheme || "slate";
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cfg-theme]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.cfgTheme === active));
  }
  const mode = getCurrentMode();
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cfg-mode]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.cfgMode === mode));
  }
  const borderVal = root.dataset.pxBorder || "1";
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cfg-border]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.cfgBorder === borderVal));
  }
  const sfxOn = root.dataset.pxSound === "on";
  if (cfgSoundSwitch && Boolean(cfgSoundSwitch.checked) !== sfxOn) {
    cfgSoundSwitch.checked = sfxOn;
  }
}

function setTheme(theme: string) {
  root.dataset.pxTheme = theme;
  try {
    localStorage.setItem("pxui-theme", theme);
  } catch {}
  syncThemeUI();
  document.dispatchEvent(new CustomEvent("px-theme-change", { detail: { theme } }));
}

function setMode(next: "light" | "dark") {
  root.dataset.pxMode = next;
  try {
    localStorage.setItem("pxui-mode", next);
  } catch {}
  syncThemeUI();
}

function toggleMode() {
  setMode(getCurrentMode() === "dark" ? "light" : "dark");
}

function setSound(next: boolean) {
  sound.setSoundEnabled(next);
  try {
    localStorage.setItem("pxui-sound", next ? "on" : "off");
  } catch {}
  if (next) sound.playToggle(true);
  syncThemeUI();
  document.dispatchEvent(new CustomEvent("px-sound-change", { detail: { enabled: next } }));
}

function toggleSound() {
  setSound(root.dataset.pxSound !== "on");
}

function setBorder(next: string) {
  root.dataset.pxBorder = next;
  try {
    localStorage.setItem("pxui-border", next);
  } catch {}
  syncThemeUI();
  document.dispatchEvent(new CustomEvent("px-border-change", { detail: { border: Number(next) } }));
}

function toggleBorder() {
  setBorder((root.dataset.pxBorder || "1") === "1" ? "2" : "1");
}

for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cfg-theme]")) {
  btn.addEventListener("click", () => setTheme(btn.dataset.cfgTheme || "slate"));
}

for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cfg-mode]")) {
  btn.addEventListener("click", () => setMode(btn.dataset.cfgMode === "light" ? "light" : "dark"));
}

for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cfg-border]")) {
  btn.addEventListener("click", () => setBorder(btn.dataset.cfgBorder || "1"));
}

cfgSoundSwitch?.addEventListener("px-change", (e) => {
  const checked = Boolean((e as CustomEvent<{ checked: boolean }>).detail?.checked);
  setSound(checked);
});

document.addEventListener("px-theme-change", syncThemeUI);
document.addEventListener("px-sound-change", syncThemeUI);
document.addEventListener("px-border-change", syncThemeUI);

cmdTrigger?.addEventListener("click", () => globalCmd?.showModal?.());

globalCmd?.addEventListener("px-select", (e) => {
  const ev = e as CustomEvent<{ value: string; label: string }>;
  const val = ev.detail.value || "";
  if (val.startsWith("theme:")) {
    setTheme(val.slice(6));
    pxToast({ title: "Substrate switched", description: ev.detail.label });
  } else if (val === "action:mode") {
    toggleMode();
  } else if (val === "action:border") {
    toggleBorder();
  } else if (val === "action:sound") {
    toggleSound();
  } else if (val.startsWith("nav:")) {
    window.location.href = val.slice(4);
  }
});

window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", syncThemeUI);
syncThemeUI();

for (const btn of document.querySelectorAll<HTMLButtonElement>(
  "[data-toggle-code]",
)) {
  btn.addEventListener("click", () => {
    const block = btn.closest(".code-block");
    const wrap = block?.querySelector<HTMLElement>(".code-block-wrap");
    if (!wrap) return;
    const willOpen = wrap.hidden;
    wrap.hidden = !willOpen;
    btn.setAttribute("aria-expanded", String(willOpen));
    btn.textContent = willOpen ? "Hide Code" : "View Code";
  });
}

for (const btn of document.querySelectorAll<HTMLButtonElement>(
  "[data-copy-code]",
)) {
  btn.addEventListener("click", async () => {
    const block = btn.closest(".code-block");
    const code = block?.querySelector("code")?.textContent || "";
    try {
      await navigator.clipboard.writeText(code);
    } catch {}
    pxToast({
      title: "Copied code",
      description: "Example snippet copied to clipboard.",
      tone: "success",
    });
  });
}

for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-open]")) {
  btn.addEventListener("click", () => {
    const id = btn.dataset.open;
    if (!id) return;
    const el = document.getElementById(id) as
      (HTMLElement & { showModal?: () => void }) | null;
    el?.showModal?.();
  });
}

for (const btn of document.querySelectorAll<HTMLButtonElement>(
  "[data-close-parent]",
)) {
  btn.addEventListener("click", () => {
    const parent = btn.closest("px-dialog, px-alert-dialog, px-drawer") as
      (HTMLElement & { close?: (v?: string) => void }) | null;
    parent?.close?.("ok");
  });
}

for (const btn of document.querySelectorAll<HTMLButtonElement>(
  "[data-toast-tone]",
)) {
  btn.addEventListener("click", () => {
    const tone = (btn.dataset.toastTone || "info") as
      "info" | "success" | "warning" | "danger";
    pxToast({
      title: `${tone.charAt(0).toUpperCase() + tone.slice(1)} notification`,
      description: "Dismissible live-region toast.",
      tone,
    });
  });
}

for (const el of document.querySelectorAll("px-dropdown, px-context-menu")) {
  el.addEventListener("px-select", (e) => {
    const ev = e as CustomEvent<{ value: string }>;
    pxToast({ title: "Selected", description: ev.detail.value });
  });
}

const dirSearch = document.getElementById(
  "dir-search",
) as HTMLInputElement | null;
const dirEmpty = document.getElementById("dir-empty");
function applyDirSearch() {
  if (!dirSearch) return;
  const q = dirSearch.value.trim().toLowerCase();
  let totalVisible = 0;

  for (const section of document.querySelectorAll<HTMLElement>(
    "[data-doc-section]",
  )) {
    let visibleInSection = 0;
    for (const card of section.querySelectorAll<HTMLElement>(
      "[data-doc-card]",
    )) {
      const hidden = Boolean(q && !(card.dataset.docCard || "").includes(q));
      card.hidden = hidden;
      if (!hidden) visibleInSection++;
    }
    section.hidden = visibleInSection === 0;
    totalVisible += visibleInSection;
  }

  if (dirEmpty) {
    dirEmpty.hidden = totalVisible > 0;
  }
}
dirSearch?.addEventListener("input", applyDirSearch);
dirSearch?.addEventListener("search", applyDirSearch);
if (dirSearch?.value) applyDirSearch();

document.getElementById("replay-dither")?.addEventListener("click", () => {
  document
    .querySelectorAll<HTMLElement>("[data-dither-box]")
    .forEach((box, i) => {
      box.classList.remove("px-dither-in");
      void box.offsetWidth;
      box.style.animationDelay = `${i * 70}ms`;
      box.classList.add("px-dither-in");
    });
});

const mobileTocs = Array.from(
  document.querySelectorAll<HTMLDetailsElement>("[data-mobile-toc]"),
);
for (const toc of mobileTocs) {
  toc.addEventListener("click", (e) => {
    if ((e.target as HTMLElement | null)?.closest("a")) {
      toc.open = false;
    }
  });
}
if (mobileTocs.length > 0) {
  document.addEventListener("pointerdown", (e) => {
    const target = e.target as Node | null;
    for (const toc of mobileTocs) {
      if (toc.open && target && !toc.contains(target)) {
        toc.open = false;
      }
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      for (const toc of mobileTocs) {
        if (toc.open) toc.open = false;
      }
    }
  });
}
