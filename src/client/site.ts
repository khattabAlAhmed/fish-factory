/**
 * Fish Factory: client enhancements (~3 KB).
 * The page is fully rendered at build time; this only adds behaviour.
 * GSAP motion is a separate chunk fetched after `load`, during idle time.
 */
import { norm } from "../lib/norm";

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Header: solid after scroll, hides on the way down ---------- */
function header() {
  const hdr = $("[data-hdr]");
  if (!hdr) return;
  // Read scrollY inside a frame only: reading it during start-up forces an early layout of the whole page.
  let lastY = 0;
  let ticking = true;
  const update = () => {
    const y = scrollY;
    hdr.dataset.scrolled = String(y > 24);
    if (Math.abs(y - lastY) > 6) {
      hdr.dataset.hidden = String(y > lastY && y > 520);
      lastY = y;
    }
    ticking = false;
  };
  addEventListener("scroll", () => {
    if (!ticking) (ticking = true), requestAnimationFrame(update);
  }, { passive: true });
  requestAnimationFrame(() => {
    lastY = scrollY;
    update();
  });

  // "Back to top": scroll, then hand keyboard focus to the brand link (without jumping again).
  for (const a of $$<HTMLAnchorElement>('a[href="#top"]'))
    a.addEventListener("click", (e) => {
      e.preventDefault();
      scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" });
      $(".brand")?.focus({ preventScroll: true });
    });
}

/* ---------- Theme toggle (initial theme is set inline in <head>) ---------- */
function theme() {
  const btn = $<HTMLButtonElement>("[data-theme-toggle]");
  if (!btn) return;
  const sync = () => btn.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
  sync();
  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem("ff-theme", next); } catch {}
      sync();
    };
    if ("startViewTransition" in document && !reduce.matches) document.startViewTransition(apply);
    else apply();
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    try { if (localStorage.getItem("ff-theme")) return; } catch {}
    root.dataset.theme = e.matches ? "dark" : "light";
    sync();
  });
}

/* ---------- Menu: live search + chapter scroll-spy ---------- */
function menu() {
  const section = $("#menu");
  const input = $<HTMLInputElement>("[data-menu-search]");
  if (!section || !input) return;
  const count = $("[data-menu-count]");
  const none = $("[data-menu-none]");
  const cats = $$(".mcat", section);
  // Built on first use, not at startup: 90 dishes of text normalisation is not free on a phone.
  let index: { el: HTMLElement; q: string }[] | undefined;
  const items = () =>
    (index ??= $$(".mitem", section).map((el) => ({
      el,
      q: norm(`${el.textContent} ${el.closest(".mcat")?.querySelector(".mcat__head")?.textContent ?? ""}`),
    })));
  input.addEventListener("focus", items, { once: true });
  const [one, many] = [input.dataset.one ?? "{n}", input.dataset.many ?? "{n}"];

  input.addEventListener("input", () => {
    const needle = norm(input.value);
    for (const it of items()) it.el.hidden = !!needle && !it.q.includes(needle);
    let total = 0;
    for (const cat of cats) {
      const n = $$(".mitem:not([hidden])", cat).length;
      cat.hidden = n === 0;
      const link = $(`[data-index="${cat.id}"]`, section);
      if (link) link.hidden = n === 0;
      total += n;
    }
    if (none) none.hidden = total > 0;
    if (count) count.textContent = needle ? (total === 1 ? one : many).replace("{n}", String(total)) : "";
    dispatchEvent(new Event("ff:layout"));
  });

  const links = $$<HTMLAnchorElement>("[data-index]", section);
  const bar = $(".menu__index", section);
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        let active: HTMLAnchorElement | undefined;
        for (const a of links) {
          const on = a.dataset.index === e.target.id;
          a.setAttribute("aria-current", String(on));
          if (on) active = a;
        }
        if (active && bar && bar.scrollWidth > bar.clientWidth) {
          const a = active.getBoundingClientRect();
          const b = bar.getBoundingClientRect();
          bar.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: reduce.matches ? "auto" : "smooth" });
        }
      }
    },
    { rootMargin: "-30% 0px -60% 0px" }
  );
  cats.forEach((c) => io.observe(c));
}

/* ---------- Offers: drop any that ended since the last (daily) rebuild ---------- */
function offers() {
  const section = $("[data-offers]");
  if (!section) return;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  for (const card of $$("[data-ends]", section)) if ((card.dataset.ends ?? "") < today) card.remove();
  if ($(".offer", section)) return;
  section.remove();
  for (const a of $$('a[href="#offers"]')) a.closest("li")?.remove();
}

/* ---------- "Built with love" credit: V-card on hover (mouse) or tap/click, copy buttons ---------- */
function credit() {
  const root = $("[data-bwl]");
  const trigger = root && $<HTMLButtonElement>(".bwl__trigger", root);
  if (!root || !trigger) return;
  const status = $("[data-bwl-status]", root);
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  let timer = 0;
  const set = (open: boolean) => {
    clearTimeout(timer);
    root.toggleAttribute("data-open", open);
    trigger.setAttribute("aria-expanded", String(open));
  };
  root.addEventListener("pointerenter", (e) => mouse.matches && e.pointerType === "mouse" && set(true));
  root.addEventListener("pointerleave", (e) => {
    if (mouse.matches && e.pointerType === "mouse") timer = window.setTimeout(() => set(false), 120);
  });
  trigger.addEventListener("click", () => set(!root.hasAttribute("data-open")));
  document.addEventListener("pointerdown", (e) => !root.contains(e.target as Node) && set(false));
  root.addEventListener("focusout", (e) => {
    const next = e.relatedTarget as Node | null;
    if (next && !root.contains(next)) set(false); // tabbing away; clicks elsewhere are handled above
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !root.hasAttribute("data-open")) return;
    set(false);
    trigger.focus();
  });
  for (const b of $$<HTMLButtonElement>("[data-copy]", root)) {
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy ?? "");
      } catch {
        return;
      }
      b.toggleAttribute("data-copied", true);
      if (status) status.textContent = root.dataset.copiedText ?? "";
      setTimeout(() => {
        b.removeAttribute("data-copied");
        if (status) status.textContent = "";
      }, 2000);
    });
  }
}

/* ---------- Signatures progress bar for native (touch) scrolling ---------- */
function signatures() {
  const viewport = $(".sig__viewport");
  const bar = $(".sig__progress span");
  if (!viewport || !bar) return;
  viewport.addEventListener("scroll", () => {
    if ($(".sig__stage.is-pinned")) return;
    const max = viewport.scrollWidth - viewport.clientWidth;
    bar.style.transform = `scaleX(${0.1 + (max ? Math.abs(viewport.scrollLeft) / max : 0) * 0.9})`;
  }, { passive: true });
}

/* ---------- Deferred decoration + motion ---------- */
// Nothing decorative may compete with the hero image: textures, the sketch ring and
// GSAP wait until the page has painted and the main thread is idle.
function afterLoad() {
  const idle = (cb: () => void) =>
    setTimeout(() => (typeof requestIdleCallback === "function" ? requestIdleCallback(cb, { timeout: 2000 }) : cb()), 900);
  idle(() => {
    root.classList.add("is-loaded"); // swaps in the porthole wood + sketch ring (see CSS)
    if (!reduce.matches) void import("./motion").then((m) => m.motion());
  });
  // The story table's wood is far below the fold: fetch it on approach.
  const table = $(".table");
  if (!table) return;
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      table.classList.add("is-near");
      io.disconnect();
    },
    { rootMargin: "800px 0px" }
  );
  io.observe(table);
}

/* ---------- Order tray: the code loads on the first + tap, or at idle if an order is saved ---------- */
function order() {
  const root = $("[data-order]");
  if (!root) return;
  let mod: Promise<typeof import("./order")> | undefined;
  const load = () =>
    (mod ??= import("./order").then((m) => {
      m.init(root);
      return m;
    }));
  document.addEventListener("click", (e) => {
    const b = (e.target as Element).closest?.<HTMLElement>("[data-add]");
    if (b) void load().then((m) => m.add(b));
  });
  let saved = false;
  try {
    saved = !!localStorage.getItem("ff-order");
  } catch {}
  if (saved) addEventListener("load", () => setTimeout(load, 300), { once: true });
}

header();
theme();
offers();
credit();
order();
menu();
signatures();
if (document.readyState === "complete") afterLoad();
else addEventListener("load", afterLoad, { once: true });
