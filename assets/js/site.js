// ibrafdj.com shell: theme toggle, phone menu sheet, copy-email buttons.
// Bundled with Hugo's js.Build (see partials/site-footer.html). No framework.

const root = document.documentElement;
const THEME_KEY = "ibrafdj-theme";
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

/* ---------- theme ----------
   The saved choice wins, then the system setting. The inline script in <head>
   applies a saved choice before first paint; this file only handles the toggle. */
function isDark() {
  const set = root.getAttribute("data-theme");
  return set ? set === "dark" : darkQuery.matches;
}

function syncThemeUi() {
  const label = isDark() ? "Switch to light mode" : "Switch to dark mode";
  document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
    b.setAttribute("aria-label", label);
    b.title = label;
  });
  // keep the browser chrome in step with the header band
  const bar = getComputedStyle(root).getPropertyValue("--ibra-ground-sky").trim();
  if (bar) document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", bar));
}

document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
  b.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* private mode: choice lasts this page only */ }
    syncThemeUi();
  });
});
darkQuery.addEventListener("change", syncThemeUi);
syncThemeUi();

/* ---------- phone menu sheet ---------- */
const menuBtn = document.querySelector("[data-menu-button]");
const sheet = menuBtn && document.getElementById(menuBtn.getAttribute("aria-controls"));
const scrim = document.querySelector("[data-menu-scrim]");

function setMenu(open, { returnFocus = false } = {}) {
  if (!menuBtn || !sheet) return;
  sheet.hidden = !open;
  if (scrim) scrim.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  if (open) {
    const first = sheet.querySelector("a");
    if (first) first.focus();
  } else if (returnFocus) {
    menuBtn.focus();
  }
}

if (menuBtn && sheet) {
  menuBtn.addEventListener("click", () => setMenu(sheet.hidden));
  if (scrim) scrim.addEventListener("click", () => setMenu(false, { returnFocus: true }));
  sheet.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !sheet.hidden) setMenu(false, { returnFocus: true });
  });
  // keep Tab inside the open sheet and its button
  sheet.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const items = Array.from(sheet.querySelectorAll("a, button"));
    const last = items[items.length - 1];
    if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); menuBtn.focus(); }
  });
  menuBtn.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && e.shiftKey && !sheet.hidden) {
      const items = sheet.querySelectorAll("a, button");
      if (items.length) { e.preventDefault(); items[items.length - 1].focus(); }
    }
  });
  // the sheet only exists below 761 px; close it if the window grows past that
  window.matchMedia("(min-width: 761px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });
}

/* ---------- copy email ----------
   <a href="mailto:…" data-copy-email="address">: copies the address and announces it.
   Without clipboard access the address is shown in the toast so it can be selected. */
const toast = document.querySelector("[data-toast]");
let toastTimer;
function say(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

document.querySelectorAll("[data-copy-email]").forEach((el) => {
  el.addEventListener("click", (e) => {
    const address = el.getAttribute("data-copy-email");
    if (!address || !navigator.clipboard) return; // fall back to the mailto: link
    e.preventDefault();
    navigator.clipboard.writeText(address).then(
      () => say(`Copied ${address}`),
      () => say(address)
    );
  });
});
