type Confirmable = HTMLElement & { dataset: { confirm?: string } };

function isConfirmable(el: Element | null): el is Confirmable {
  return Boolean(el && (el as Confirmable).dataset);
}

document.addEventListener("click", (e) => {
  const target = e.target as Element | null;
  const btn = target ? target.closest("[data-confirm]") : null;
  if (!isConfirmable(btn)) return;

  const msg = btn.dataset.confirm || "Are you sure?";
  if (!window.confirm(msg)) e.preventDefault();
});

function setTempButtonLabel(btn: HTMLButtonElement, next: string, ms: number) {
  const prev = btn.textContent ?? "";
  btn.textContent = next;
  window.setTimeout(() => {
    btn.textContent = prev;
  }, ms);
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  ta.style.top = "0";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  document.execCommand("copy");
  ta.remove();
}

type Theme = "light" | "dark";

function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  // Bootstrap 5.3 color mode support
  document.documentElement.setAttribute("data-bs-theme", theme);
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // ignore
  }
}

function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // ignore
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.documentElement.getAttribute("data-theme")) {
    setTheme(getInitialTheme());
  }
});

document.addEventListener("click", (e) => {
  const target = e.target as Element | null;
  const btn = target ? target.closest("[data-theme-toggle]") : null;
  if (!btn) return;

  const curr = (document.documentElement.getAttribute("data-theme") as Theme | null) ?? "light";
  setTheme(curr === "light" ? "dark" : "light");
});

document.addEventListener("click", (e) => {
  const target = e.target as Element | null;
  const btn = target ? target.closest("[data-copy],[data-copy-from]") : null;
  if (!(btn instanceof HTMLButtonElement)) return;

  const from = btn.getAttribute("data-copy-from");
  if (from) {
    const el = document.querySelector<HTMLElement>(from);
    const text = el?.textContent ?? "";
    if (!text.trim()) return;
    copyText(text)
      .then(() => setTempButtonLabel(btn, "Copied", 900))
      .catch(() => setTempButtonLabel(btn, "Failed", 900));
    return;
  }

  const text = btn.getAttribute("data-copy") ?? "";
  if (!text) return;
  copyText(text)
    .then(() => setTempButtonLabel(btn, "Copied", 900))
    .catch(() => setTempButtonLabel(btn, "Failed", 900));
});

function updateIconGridFilter(q: string) {
  const query = q.trim().toLowerCase();
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-icon-item]"));
  let visible = 0;
  for (const el of items) {
    const name = (el.getAttribute("data-icon-name") ?? "").toLowerCase();
    const show = !query || name.includes(query);
    el.style.display = show ? "" : "none";
    if (show) visible += 1;
  }

  const countEl = document.querySelector<HTMLElement>("[data-icon-count]");
  if (countEl) countEl.textContent = String(visible);
}

function updateComponentGridFilter(q: string) {
  const query = q.trim().toLowerCase();
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-component-item]"));
  let visible = 0;
  for (const el of items) {
    const name = (el.getAttribute("data-component-name") ?? "").toLowerCase();
    const show = !query || name.includes(query);
    el.style.display = show ? "" : "none";
    if (show) visible += 1;
  }

  const countEl = document.querySelector<HTMLElement>("[data-component-count]");
  if (countEl) countEl.textContent = String(visible);
}

document.addEventListener("input", (e) => {
  const target = e.target as Element | null;
  if (!(target instanceof HTMLInputElement)) return;
  if (!target.matches("[data-icon-search]")) return;
  updateIconGridFilter(target.value);
});

document.addEventListener("input", (e) => {
  const target = e.target as Element | null;
  if (!(target instanceof HTMLInputElement)) return;
  if (!target.matches("[data-component-search]")) return;
  updateComponentGridFilter(target.value);
});

document.addEventListener("click", (e) => {
  const target = e.target as Element | null;
  const btn = target ? target.closest("[data-icon-clear]") : null;
  if (!(btn instanceof HTMLButtonElement)) return;
  const input = document.querySelector<HTMLInputElement>("[data-icon-search]");
  if (!input) return;
  input.value = "";
  input.focus();
  updateIconGridFilter("");
});

document.addEventListener("click", (e) => {
  const target = e.target as Element | null;
  const btn = target ? target.closest("[data-component-clear]") : null;
  if (!(btn instanceof HTMLButtonElement)) return;
  const input = document.querySelector<HTMLInputElement>("[data-component-search]");
  if (!input) return;
  input.value = "";
  input.focus();
  updateComponentGridFilter("");
});
