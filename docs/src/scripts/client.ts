import "@pxui/index.js";
import { pxToast } from "@pxui/index.js";

const root = document.documentElement;
const themeDropdown = document.getElementById("theme-dropdown");
const themeCurrent = document.getElementById("theme-current");
const modeBtn = document.getElementById("mode-toggle");
const modeLabel = document.getElementById("mode-label");

const THEME_LABELS: Record<string, string> = {
  base: "Base",
  cloud: "Cloud",
  stone: "Stone",
  wood: "Wood",
};

function getSystemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getCurrentMode(): "light" | "dark" {
  const attr = root.dataset.pxMode;
  if (attr === "light" || attr === "dark") return attr;
  return getSystemDark() ? "dark" : "light";
}

function syncThemeUI() {
  const active = root.dataset.pxTheme || "cloud";
  if (themeCurrent) {
    themeCurrent.textContent = THEME_LABELS[active] || "Cloud";
  }
  const isDark = getCurrentMode() === "dark";
  if (modeLabel) {
    modeLabel.textContent = isDark ? "Dark" : "Light";
  }
}

themeDropdown?.addEventListener("px-select", (e) => {
  const ev = e as CustomEvent<{ value: string }>;
  const theme = ev.detail.value || "cloud";
  root.dataset.pxTheme = theme;
  try {
    localStorage.setItem("pxui-theme", theme);
  } catch {}
  syncThemeUI();
});

modeBtn?.addEventListener("click", () => {
  const next = getCurrentMode() === "dark" ? "light" : "dark";
  root.dataset.pxMode = next;
  try {
    localStorage.setItem("pxui-mode", next);
  } catch {}
  syncThemeUI();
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
