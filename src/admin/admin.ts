/**
 * Fish Factory CMS: a small vanilla app served at /admin/ (no framework, ~15 KB).
 * Talks to the functions in api/. Edits are kept in a local draft until "Publish",
 * which saves to Vercel Blob and starts a rebuild of the static site.
 */
import images from "../generated/images.json";
import { LIMITS, newId, status, today, type Content, type Lang, type Offer, type Prices } from "../cms/schema";
import { printedPrices } from "../cms/dishes";
import { MENU, type Item } from "../content/menu";
import { ICONS, type IconName } from "./icons";
import { STATUS_KEY, STRINGS, type Key } from "./strings";

type Img = { w: number; h: number; alpha: boolean; widths: number[] };
const LIB = images as Record<string, Img>;
const LIBRARY = Object.keys(LIB).filter((n) => n !== "sketch-ring");

/* ---------------- theme (shared with the site via localStorage "ff-theme") ---------------- */
{
  let saved: string | null = null;
  try {
    saved = localStorage.getItem("ff-theme");
  } catch {}
  document.documentElement.dataset.theme = saved === "dark" || saved === "light" ? saved : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/* ---------------- state ---------------- */
let lang: Lang = (() => {
  try {
    const v = localStorage.getItem("ff-admin-lang");
    if (v === "ar" || v === "en") return v;
  } catch {}
  return navigator.language?.toLowerCase().startsWith("en") ? "en" : "ar";
})();
let offers: Offer[] = [];
let prices: Prices = {};
let tab: "offers" | "prices" = location.hash === "#prices" ? "prices" : "offers";
const EMPTY_SNAPSHOT = JSON.stringify({ offers: [], prices: {} });
let published = EMPTY_SNAPSHOT;
let etag: string | null = null;
let updatedAt: string | null = null;
let storeKind: "blob" | "local" = "blob";
let view: "boot" | "setup" | "login" | "app" = "boot";

const root = document.getElementById("app")!;
const t = (k: Key, vars: Record<string, string | number> = {}) =>
  STRINGS[lang][k].replace(/\{(\w+)\}/g, (_, v: string) => String(vars[v] ?? ""));
const snapshot = () => JSON.stringify({ offers, prices });
const dirty = () => snapshot() !== published;
function restore(json: string) {
  const p = JSON.parse(json) as { offers: Offer[]; prices: Prices };
  offers = p.offers;
  prices = p.prices;
}

/** An amount with the riyal sign on its left (the sign is a CSS mask, see admin.css). */
function money(n: number, className = "money") {
  const sign = h("span", { class: "sar", role: "img", "aria-label": t("currencyName") });
  const num = h("span", {}, String(n));
  return h("span", { class: className }, ...(lang === "ar" ? [num, sign] : [sign, num]));
}

/* ---------------- dom helpers ---------------- */
type Child = Node | string | null | undefined | false;
type Attrs = Record<string, string | number | boolean | null | undefined | ((e: Event) => void)>;

function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = String(v);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of kids) if (c != null && c !== false) el.append(c);
  return el;
}

function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "i");
  svg.innerHTML = ICONS[name];
  return svg;
}

const thumb = (image: string) =>
  image.startsWith("cms/uploads/") ? `/api/upload?path=${encodeURIComponent(image)}` : LIB[image] ? `/img/${image}-${LIB[image].widths[0]}.webp` : "";

const dateFmt = () =>
  new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const fmtDate = (d: string) => dateFmt().format(new Date(`${d}T00:00:00Z`));

/* ---------------- toast / live region ---------------- */
let toastTimer = 0;
function toast(msg: string, tone: "ok" | "error" = "ok", sticky = false) {
  const el = document.getElementById("toast")!;
  el.textContent = msg;
  el.dataset.tone = tone;
  el.hidden = false;
  clearTimeout(toastTimer);
  if (!sticky) toastTimer = window.setTimeout(() => (el.hidden = true), 6000);
}

/* ---------------- api ---------------- */
class ApiError extends Error {
  constructor(public status: number, message: string, public body: Record<string, unknown> = {}) {
    super(message);
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { credentials: "same-origin", ...init });
  } catch {
    throw new ApiError(0, t("errNetwork"));
  }
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    if (res.status === 401 && view === "app") {
      toast(t("errSession"), "error");
      view = "login";
      render();
    }
    throw new ApiError(res.status, String(body.error ?? res.statusText), body);
  }
  return body as T;
}

const sendJson = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

/* ---------------- boot ---------------- */
async function boot() {
  applyLang();
  try {
    const { signedIn } = await api<{ signedIn: boolean }>("/api/auth");
    if (signedIn) await load();
    else view = "login";
  } catch (e) {
    view = e instanceof ApiError && e.status === 503 ? "setup" : "login";
    if (view === "login" && e instanceof ApiError && e.status === 0) toast(e.message, "error", true);
  }
  render();
}

async function load() {
  const data = await api<{ content: Content; etag: string | null; store: "blob" | "local" }>("/api/content");
  offers = data.content.offers;
  prices = data.content.prices ?? {};
  published = snapshot();
  etag = data.etag;
  updatedAt = data.etag ? data.content.updatedAt : null;
  storeKind = data.store;
  view = "app";
}

function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t("app");
}

/* ---------------- render ---------------- */
function render() {
  applyLang();
  const focusId = (document.activeElement as HTMLElement | null)?.dataset.focus;
  root.replaceChildren(view === "app" ? app() : view === "login" ? login() : view === "setup" ? setup() : h("p", { class: "boot" }, "…"));
  if (focusId) root.querySelector<HTMLElement>(`[data-focus="${focusId}"]`)?.focus();
}

function topbar(signedIn: boolean) {
  return h(
    "header",
    { class: "top" },
    h("a", { class: "brand", href: lang === "ar" ? "/" : "/en/", target: "_blank", rel: "noopener" }, h("img", { src: "/icon.svg", alt: "", width: 32, height: 32 }), h("span", {}, t("app"))),
    h(
      "div",
      { class: "top__actions" },
      signedIn ? h("span", { class: "chip chip--store" }, icon(storeKind === "blob" ? "cloud" : "hard-drive"), storeKind === "blob" ? t("storeBlob") : t("storeLocal")) : null,
      h("button", { type: "button", class: "btn btn--ghost", "data-focus": "lang", lang: lang === "ar" ? "en" : "ar", onclick: toggleLang }, icon("languages"), t("otherLang")),
      h("button", { type: "button", class: "btn btn--ghost btn--icon", "data-focus": "theme", "aria-label": t("theme"), onclick: toggleTheme }, icon(isDark() ? "sun" : "moon")),
      signedIn
        ? h("a", { class: "btn btn--ghost", href: lang === "ar" ? "/" : "/en/", target: "_blank", rel: "noopener" }, icon("external-link"), t("viewSite"))
        : null,
      signedIn ? h("button", { type: "button", class: "btn btn--ghost", onclick: logout }, icon("log-out"), t("logout")) : null,
    ),
  );
}

function setup() {
  return h(
    "div",
    { class: "shell" },
    topbar(false),
    h("main", { class: "card narrow", id: "main" }, h("h1", {}, icon("triangle-alert"), t("setupTitle")), h("p", { class: "muted" }, t("setupLead"))),
  );
}

function login() {
  const err = h("p", { class: "field__error", id: "login-err", role: "alert" });
  const input = h("input", { id: "pw", name: "password", type: "password", autocomplete: "current-password", required: true, minlength: 1, "aria-describedby": "login-err" });
  const btn = h("button", { type: "submit", class: "btn btn--primary btn--block" }, icon("lock"), t("signIn"));
  const form = h(
    "form",
    {
      class: "card narrow",
      onsubmit: async (e) => {
        e.preventDefault();
        btn.disabled = true;
        btn.lastChild!.textContent = t("signingIn");
        err.textContent = "";
        try {
          await api("/api/auth", sendJson("POST", { password: input.value }));
          await load();
          render();
        } catch (x) {
          if (x instanceof ApiError && x.status === 503) {
            view = "setup";
            return render();
          }
          err.textContent = (x as Error).message;
          btn.disabled = false;
          btn.lastChild!.textContent = t("signIn");
          input.select();
        }
      },
    },
    h("h1", {}, t("signInTitle")),
    h("p", { class: "muted" }, t("signInLead")),
    h("div", { class: "field" }, h("label", { for: "pw" }, t("password")), input, err),
    btn,
  );
  queueMicrotask(() => input.focus());
  return h("div", { class: "shell" }, topbar(false), h("main", { id: "main" }, form));
}

function tabs() {
  const item = (id: typeof tab, label: Key, ic: IconName, count: number) =>
    h(
      "a",
      {
        href: `#${id}`,
        class: "tab",
        "data-focus": `tab-${id}`,
        "aria-current": tab === id ? "page" : null,
        onclick: (e) => {
          e.preventDefault();
          tab = id;
          history.replaceState(null, "", `#${id}`);
          render();
        },
      },
      icon(ic),
      t(label),
      count ? h("span", { class: "tab__count" }, String(count)) : null,
    );
  return h("nav", { class: "tabs", "aria-label": t("sections") }, item("offers", "offers", "tag", offers.length), item("prices", "tabPrices", "receipt", Object.keys(prices).length));
}

function offersView() {
  const on = today();
  const list = offers.length
    ? h("ol", { class: "offers", role: "list" }, ...offers.map((o, i) => row(o, i, on)))
    : h("div", { class: "empty" }, icon("image"), h("p", {}, t("empty")));
  return [
    h(
      "div",
      { class: "head" },
      h("div", {}, h("h1", {}, t("offers")), h("p", { class: "muted" }, t("offersLead"))),
      h(
        "button",
        { type: "button", class: "btn btn--primary", "data-focus": "new", disabled: offers.length >= LIMITS.offers, onclick: () => editor(null) },
        icon("plus"),
        t("newOffer"),
      ),
    ),
    list,
  ];
}

/* ---------------- menu prices ---------------- */
let priceQuery = "";
let changedOnly = false;

function pricesView() {
  const other: Lang = lang === "ar" ? "en" : "ar";
  const norm = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[\u064B-\u065F\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  const count = h("p", { class: "prices__count", role: "status" });
  const none = h("p", { class: "empty empty--slim" }, t("noMatch"));
  const sections: HTMLElement[] = [];

  const filter = () => {
    const q = norm(priceQuery.trim());
    let shown = 0;
    for (const sec of sections) {
      let any = false;
      for (const r of sec.querySelectorAll<HTMLElement>(".dish")) {
        const ok = (!q || norm(r.dataset.search ?? "").includes(q)) && (!changedOnly || r.dataset.changed === "true");
        r.hidden = !ok;
        if (ok) (any = true), shown++;
      }
      sec.hidden = !any;
    }
    none.hidden = shown > 0;
    const n = Object.keys(prices).length;
    count.textContent = n ? t("changedCount", { n }) : t("noChanges");
  };

  const dishRow = (item: Item) => {
    const base = printedPrices(item);
    const current = () => prices[item.id] ?? base;
    const r = h("li", { class: "dish", "data-search": `${item.name.ar} ${item.name.en} ${item.id}` });
    const reset = h("button", { type: "button", class: "btn btn--icon btn--ghost dish__reset", "aria-label": `${t("reset")}: ${item.name[lang]}` }, icon("rotate-ccw"));
    const inputs = base.map((printed, i) => {
      const label = item.sizes ? item.sizes[i].label[lang] : null;
      const id = `p-${item.id}-${i}`;
      const was = h("span", { class: "dish__was", id: `${id}-was` });
      const input = h("input", {
        id,
        type: "number",
        inputmode: "decimal",
        min: 0.01,
        max: LIMITS.price,
        step: "0.01",
        placeholder: String(printed),
        "aria-label": label ? `${item.name[lang]}، ${label}` : item.name[lang],
        "aria-describedby": `${id}-was`,
      });
      input.value = String(current()[i]);
      return { input, was, printed, label };
    });
    const sync = () => {
      const vals = inputs.map(({ input, printed }) => {
        const v = input.value.trim() === "" ? printed : Number(input.value);
        const ok = Number.isFinite(v) && v > 0 && v <= LIMITS.price;
        input.setAttribute("aria-invalid", String(!ok));
        return ok ? Math.round(v * 100) / 100 : printed;
      });
      const changed = vals.some((v, i) => v !== base[i]);
      if (changed) prices[item.id] = vals;
      else delete prices[item.id];
      r.dataset.changed = String(changed);
      reset.hidden = !changed;
      inputs.forEach(({ was, printed }, i) => (was.textContent = vals[i] !== printed ? t("printed", { p: printed }) : ""));
      count.textContent = Object.keys(prices).length ? t("changedCount", { n: Object.keys(prices).length }) : t("noChanges");
      syncChrome();
    };
    for (const { input } of inputs) input.addEventListener("input", sync);
    reset.addEventListener("click", () => {
      inputs.forEach(({ input, printed }) => (input.value = String(printed)));
      sync();
      inputs[0].input.focus();
    });
    r.append(
      h("div", { class: "dish__names" }, h("p", { class: "dish__name" }, item.name[lang]), h("p", { class: "dish__alt", lang: other, dir: other === "ar" ? "rtl" : "ltr" }, item.name[other])),
      h(
        "div",
        { class: "dish__prices" },
        ...inputs.map(({ input, was, label }) =>
          h("label", { class: "dish__field", for: input.id }, label ? h("span", { class: "dish__size" }, label) : null, h("span", { class: "dish__input" }, input, h("span", { class: "sar", "aria-hidden": "true" })), was),
        ),
      ),
      reset,
    );
    // initial state without announcing
    const vals = current();
    r.dataset.changed = String(vals.some((v, i) => v !== base[i]));
    reset.hidden = r.dataset.changed !== "true";
    inputs.forEach(({ was, printed }, i) => (was.textContent = vals[i] !== printed ? t("printed", { p: printed }) : ""));
    return r;
  };

  for (const c of MENU) {
    const items = c.items.filter((i) => printedPrices(i).length);
    if (!items.length) continue;
    sections.push(
      h("section", { class: "cat", "aria-labelledby": `cat-${c.id}` }, h("h2", { id: `cat-${c.id}`, class: "cat__title" }, c.title[lang], h("small", { lang: other }, c.title[other])), h("ol", { class: "dishes", role: "list" }, ...items.map(dishRow))),
    );
  }

  const search = h("input", {
    type: "search",
    id: "price-search",
    "data-focus": "price-search",
    placeholder: t("searchDishes"),
    "aria-label": t("searchDishes"),
    oninput: (e) => {
      priceQuery = (e.target as HTMLInputElement).value;
      filter();
    },
  });
  search.value = priceQuery;
  const only = h("input", {
    type: "checkbox",
    id: "changed-only",
    onchange: (e) => {
      changedOnly = (e.target as HTMLInputElement).checked;
      filter();
    },
  });
  only.checked = changedOnly;

  const resetAll = h(
    "button",
    {
      type: "button",
      class: "btn btn--ghost",
      onclick: () => {
        if (!Object.keys(prices).length || !confirm(t("confirmResetAll"))) return;
        prices = {};
        render();
      },
    },
    icon("rotate-ccw"),
    t("resetAll"),
  );

  queueMicrotask(filter);
  return [
    h("div", { class: "head" }, h("div", {}, h("h1", {}, t("tabPrices")), h("p", { class: "muted" }, t("pricesLead")))),
    h(
      "div",
      { class: "toolbar" },
      h("span", { class: "toolbar__search" }, icon("search"), search),
      h("label", { class: "switch", for: "changed-only" }, only, h("span", {}, t("changedOnly"))),
      count,
      resetAll,
    ),
    ...sections,
    none,
  ];
}

/** Update the parts outside the current view that depend on the draft (publish bar, tab counts). */
function syncChrome() {
  const shell = root.querySelector(".shell");
  if (!shell) return;
  shell.querySelector(".bar")?.remove();
  const bar = publishBar();
  if (bar) shell.append(bar);
  const tabCount = root.querySelector('[data-focus="tab-prices"] .tab__count');
  const n = Object.keys(prices).length;
  if (tabCount) tabCount.textContent = String(n);
  else if (n) root.querySelector('[data-focus="tab-prices"]')?.append(h("span", { class: "tab__count" }, String(n)));
  if (!n) tabCount?.remove();
}

function app() {
  return h(
    "div",
    { class: "shell" },
    topbar(true),
    tabs(),
    h(
      "main",
      { id: "main" },
      ...(tab === "offers" ? offersView() : pricesView()),
      h(
        "p",
        { class: "meta" },
        h("span", {}, updatedAt ? t("lastPublished", { date: new Date(updatedAt).toLocaleString(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB") }) : t("never")),
        h("button", { type: "button", class: "btn btn--link", onclick: rebuildNow }, icon("refresh-cw"), t("rebuild")),
      ),
    ),
    publishBar(),
  );
}

function row(o: Offer, i: number, on: string) {
  const s = status(o, on);
  const dates =
    o.starts && o.ends
      ? t("range", { from: fmtDate(o.starts), to: fmtDate(o.ends) })
      : o.ends
        ? t("until", { date: fmtDate(o.ends) })
        : o.starts
          ? t("from", { date: fmtDate(o.starts) })
          : t("always");
  const other: Lang = lang === "ar" ? "en" : "ar";
  return h(
    "li",
    { class: "offer", "data-status": s },
    h("img", { class: "offer__img", src: thumb(o.image), alt: "", width: 96, height: 96, loading: "lazy" }),
    h(
      "div",
      { class: "offer__main" },
      h("p", { class: "offer__top" }, h("span", { class: `chip chip--${s}` }, t(STATUS_KEY[s])), o.badge[lang] ? h("span", { class: "offer__badge" }, o.badge[lang]) : null),
      h("h2", { class: "offer__title" }, o.title[lang] || o.title[other]),
      h("p", { class: "offer__sub", lang: other, dir: other === "ar" ? "rtl" : "ltr" }, o.title[other]),
      h(
        "p",
        { class: "offer__facts" },
        h("span", {}, icon("calendar-clock"), dates),
        h("span", {}, ...(o.price != null ? [money(o.price), o.oldPrice != null ? h("s", {}, money(o.oldPrice)) : null] : [t("noPrice")])),
      ),
    ),
    h(
      "div",
      { class: "offer__actions" },
      h("button", { type: "button", class: "btn btn--icon", "aria-label": `${t("moveUp")}: ${o.title[lang]}`, "data-focus": `up-${o.id}`, disabled: i === 0, onclick: () => move(i, -1) }, icon("arrow-up")),
      h(
        "button",
        { type: "button", class: "btn btn--icon", "aria-label": `${t("moveDown")}: ${o.title[lang]}`, "data-focus": `down-${o.id}`, disabled: i === offers.length - 1, onclick: () => move(i, 1) },
        icon("arrow-down"),
      ),
      h(
        "button",
        { type: "button", class: "btn btn--icon", "aria-label": `${o.active ? t("hide") : t("show")}: ${o.title[lang]}`, "aria-pressed": String(!o.active), "data-focus": `vis-${o.id}`, onclick: () => update(i, { ...o, active: !o.active }) },
        icon(o.active ? "eye" : "eye-off"),
      ),
      h("button", { type: "button", class: "btn", onclick: () => editor(i) }, icon("pencil"), t("edit")),
      h(
        "button",
        {
          type: "button",
          class: "btn btn--icon btn--danger",
          "aria-label": `${t("delete")}: ${o.title[lang]}`,
          onclick: () => {
            if (!confirm(t("confirmDelete", { title: o.title[lang] }))) return;
            offers = offers.filter((_, j) => j !== i);
            render();
            root.querySelector<HTMLElement>('[data-focus="new"]')?.focus();
          },
        },
        icon("trash"),
      ),
    ),
  );
}

function publishBar() {
  if (!dirty()) return null;
  const btn = h("button", { type: "button", class: "btn btn--primary", onclick: () => publish(btn) }, icon("send"), t("publish"));
  return h(
    "div",
    { class: "bar", role: "region", "aria-label": t("unpublished") },
    h("p", {}, h("span", { class: "dot", "aria-hidden": "true" }), t("unpublished")),
    h(
      "div",
      { class: "bar__actions" },
      h(
        "button",
        {
          type: "button",
          class: "btn btn--ghost",
          onclick: () => {
            restore(published);
            render();
          },
        },
        t("discard"),
      ),
      btn,
    ),
  );
}

/* ---------------- actions ---------------- */
function move(i: number, by: number) {
  const j = i + by;
  [offers[i], offers[j]] = [offers[j], offers[i]];
  render();
}

function update(i: number | null, o: Offer) {
  offers = i === null ? [o, ...offers] : offers.map((x, j) => (j === i ? o : x));
  render();
}

async function publish(btn: HTMLButtonElement) {
  btn.disabled = true;
  btn.lastChild!.textContent = t("publishing");
  try {
    const res = await api<{ content: Content; etag: string; rebuild: { state: string; detail?: string } }>(
      "/api/content",
      sendJson("PUT", { content: { version: 1, updatedAt: new Date().toISOString(), offers, prices }, etag }),
    );
    offers = res.content.offers;
    prices = res.content.prices ?? {};
    published = snapshot();
    etag = res.etag;
    updatedAt = res.content.updatedAt;
    const r = res.rebuild;
    toast(
      r.state === "started" ? (r.detail === "local" ? t("publishedLocal") : t("published")) : r.state === "skipped" ? t("publishedSkipped") : t("publishedFailed", { detail: r.detail ?? "" }),
      r.state === "failed" ? "error" : "ok",
    );
    render();
  } catch (e) {
    btn.disabled = false;
    btn.lastChild!.textContent = t("publish");
    if (!(e instanceof ApiError)) throw e;
    if (e.status === 409) toast(t("errConflict"), "error", true);
    else if (e.status === 422 && Array.isArray(e.body.issues)) toast(`${t("fixFirst")} ${(e.body.issues as string[]).join(" · ")}`, "error", true);
    else if (e.status !== 401) toast(e.message, "error", true);
  }
}

async function rebuildNow() {
  try {
    const { rebuild } = await api<{ rebuild: { state: string; detail?: string } }>("/api/rebuild", { method: "POST" });
    toast(rebuild.state === "started" ? t("rebuilding") : rebuild.state === "skipped" ? t("publishedSkipped") : t("publishedFailed", { detail: rebuild.detail ?? "" }), rebuild.state === "failed" ? "error" : "ok");
  } catch (e) {
    if (e instanceof ApiError && e.status !== 401) toast(e.message, "error");
  }
}

async function logout() {
  if (dirty() && !confirm(t("leave"))) return;
  await api("/api/auth", { method: "DELETE" }).catch(() => {});
  offers = [];
  prices = {};
  published = EMPTY_SNAPSHOT;
  view = "login";
  render();
}

function toggleLang() {
  lang = lang === "ar" ? "en" : "ar";
  try {
    localStorage.setItem("ff-admin-lang", lang);
  } catch {}
  render();
}

const isDark = () => document.documentElement.dataset.theme === "dark";
function toggleTheme() {
  const next = isDark() ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("ff-theme", next);
  } catch {}
  render();
}

/* ---------------- editor ---------------- */
function blank(): Offer {
  return {
    id: newId(),
    active: true,
    title: { ar: "", en: "" },
    description: { ar: "", en: "" },
    badge: { ar: "", en: "" },
    price: null,
    oldPrice: null,
    starts: null,
    ends: null,
    image: "",
  };
}

/** Field checks with messages in the admin's language; the server re-validates on publish. */
function check(o: Offer): Partial<Record<"title" | "price" | "oldPrice" | "ends" | "image", Key>> {
  const e: Partial<Record<"title" | "price" | "oldPrice" | "ends" | "image", Key>> = {};
  if (!o.title.ar.trim() || !o.title.en.trim()) e.title = "errTitle";
  const bad = (n: number | null) => n != null && (!Number.isFinite(n) || n < 0 || n > LIMITS.price);
  if (bad(o.price)) e.price = "errPrice";
  if (bad(o.oldPrice)) e.oldPrice = "errPrice";
  else if (o.price != null && o.oldPrice != null && o.oldPrice <= o.price) e.oldPrice = "errOldPrice";
  if (o.starts && o.ends && o.ends < o.starts) e.ends = "errDates";
  if (!o.image) e.image = "errImage";
  return e;
}

function editor(index: number | null) {
  const opener = document.activeElement as HTMLElement | null;
  const draft: Offer = structuredClone(index === null ? blank() : offers[index]);
  const errors = new Map<string, HTMLElement>();
  const dlg = h("dialog", { class: "editor", "aria-labelledby": "ed-title" });
  const preview = h("div", { class: "preview" });

  const err = (key: string) => {
    const el = h("p", { class: "field__error", id: `err-${key}` });
    errors.set(key, el);
    return el;
  };

  const textField = (key: "title" | "description" | "badge", l: Lang, max: number, multiline = false, hint?: string) => {
    const id = `f-${key}-${l}`;
    const count = h("span", { class: "field__count", "aria-hidden": "true" }, t("chars", { n: draft[key][l].length, max }));
    const attrs: Attrs = {
      id,
      name: id,
      maxlength: max,
      lang: l,
      dir: l === "ar" ? "rtl" : "ltr",
      required: key === "title",
      "aria-describedby": [hint ? `${id}-hint` : "", key === "title" ? "err-title" : ""].filter(Boolean).join(" ") || null,
      oninput: (e) => {
        draft[key][l] = (e.target as HTMLInputElement).value;
        count.textContent = t("chars", { n: draft[key][l].length, max });
        paint();
      },
    };
    const input = multiline ? h("textarea", { ...attrs, rows: 3 }) : h("input", { ...attrs, type: "text" });
    input.value = draft[key][l];
    return h(
      "div",
      { class: "field" },
      h("label", { for: id }, h("span", {}, t(key)), key === "title" ? null : h("small", {}, t("optional")), count),
      input,
      hint ? h("p", { class: "field__hint", id: `${id}-hint` }, hint) : null,
    );
  };

  const langCol = (l: Lang) =>
    h(
      "fieldset",
      { class: "lang", lang: l, dir: l === "ar" ? "rtl" : "ltr" },
      h("legend", {}, l === "ar" ? STRINGS[lang].arabic : STRINGS[lang].english),
      textField("title", l, LIMITS.title),
      textField("badge", l, LIMITS.badge, false, l === lang ? t("badgeHint") : STRINGS[l].badgeHint),
      textField("description", l, LIMITS.description, true),
    );

  const numField = (key: "price" | "oldPrice", label: Key) => {
    const id = `f-${key}`;
    const input = h("input", {
      id,
      name: key,
      type: "number",
      inputmode: "decimal",
      min: 0,
      max: LIMITS.price,
      step: "0.01",
      "aria-describedby": `err-${key}`,
      oninput: (e) => {
        const v = (e.target as HTMLInputElement).value;
        draft[key] = v === "" ? null : Number(v);
        paint();
      },
    });
    input.value = draft[key] == null ? "" : String(draft[key]);
    return h("div", { class: "field" }, h("label", { for: id }, h("span", {}, t(label)), h("small", {}, t("optional"))), input, err(key));
  };

  const dateField = (key: "starts" | "ends") => {
    const id = `f-${key}`;
    const input = h("input", {
      id,
      name: key,
      type: "date",
      "aria-describedby": `dates-hint${key === "ends" ? " err-ends" : ""}`,
      oninput: (e) => {
        draft[key] = (e.target as HTMLInputElement).value || null;
        paint();
      },
    });
    input.value = draft[key] ?? "";
    return h("div", { class: "field" }, h("label", { for: id }, h("span", {}, t(key)), h("small", {}, t("optional"))), input, key === "ends" ? err("ends") : null);
  };

  /* photo picker: menu library + upload */
  const uploadState = h("p", { class: "field__hint", role: "status" });
  const grid = h("div", { class: "pick", role: "radiogroup", "aria-labelledby": "photo-label", "aria-describedby": "err-image" });
  const paintGrid = () => {
    const choices = [...(draft.image.startsWith("cms/uploads/") ? [draft.image] : []), ...LIBRARY];
    grid.replaceChildren(
      ...choices.map((name) => {
        const on = draft.image === name;
        return h(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": String(on),
            "aria-label": name.startsWith("cms/") ? t("uploaded") : name.replace(/-/g, " "),
            tabindex: on || (!draft.image && name === choices[0]) ? 0 : -1,
            class: "pick__item",
            onclick: () => {
              draft.image = name;
              paintGrid();
              paint();
              grid.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
            },
            onkeydown: (e) => {
              const k = (e as KeyboardEvent).key;
              const step = k === "ArrowRight" ? (lang === "ar" ? -1 : 1) : k === "ArrowLeft" ? (lang === "ar" ? 1 : -1) : k === "ArrowDown" ? 1 : k === "ArrowUp" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const idx = (choices.indexOf(name) + step + choices.length) % choices.length;
              (grid.children[idx] as HTMLElement).click();
            },
          },
          h("img", { src: thumb(name), alt: "", width: 88, height: 88, loading: "lazy" }),
          on ? icon("check") : null,
        );
      }),
    );
  };
  paintGrid();

  const fileInput = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/avif", class: "sr-only", id: "f-file" });
  const drop = h(
    "label",
    { class: "drop", for: "f-file" },
    icon("upload"),
    h("span", {}, h("strong", {}, t("drop")), h("small", {}, t("dropHint"))),
  );
  const takeFile = async (file: File | undefined) => {
    if (!file) return;
    uploadState.textContent = t("uploading");
    drop.setAttribute("aria-busy", "true");
    try {
      const blob = await shrink(file);
      const { pathname } = await api<{ pathname: string }>("/api/upload", { method: "POST", headers: { "content-type": blob.type }, body: blob });
      draft.image = pathname;
      uploadState.textContent = "";
      paintGrid();
      paint();
    } catch (e) {
      uploadState.textContent = t("uploadFailed", { error: (e as Error).message });
    } finally {
      drop.removeAttribute("aria-busy");
      fileInput.value = "";
    }
  };
  fileInput.addEventListener("change", () => takeFile(fileInput.files?.[0]));
  drop.addEventListener("dragover", (e) => {
    e.preventDefault();
    drop.dataset.over = "";
  });
  drop.addEventListener("dragleave", () => delete drop.dataset.over);
  drop.addEventListener("drop", (e) => {
    e.preventDefault();
    delete drop.dataset.over;
    takeFile(e.dataTransfer?.files[0]);
  });

  const active = h("input", {
    type: "checkbox",
    id: "f-active",
    onchange: (e) => {
      draft.active = (e.target as HTMLInputElement).checked;
      paint();
    },
  });
  active.checked = draft.active;

  /* preview: a copy of the site's offer card */
  function paint() {
    const l = lang;
    const s = status(draft, today());
    preview.replaceChildren(
      h(
        "div",
        { class: "ticket", lang: l, dir: l === "ar" ? "rtl" : "ltr" },
        h(
          "div",
          { class: "ticket__media" },
          draft.image ? h("img", { src: thumb(draft.image), alt: "" }) : h("div", { class: "ticket__ph" }, icon("image")),
          draft.badge[l] ? h("span", { class: "ticket__badge" }, draft.badge[l]) : null,
        ),
        h(
          "div",
          { class: "ticket__body" },
          h("p", { class: "ticket__title" }, draft.title[l] || t("previewTitle")),
          draft.description[l] ? h("p", { class: "ticket__desc" }, draft.description[l]) : null,
          h(
            "p",
            { class: "ticket__meta" },
            draft.price != null ? money(draft.price, "ticket__price") : null,
            draft.price != null && draft.oldPrice != null ? h("s", {}, money(draft.oldPrice)) : null,
            draft.ends ? h("span", { class: "ticket__until" }, icon("calendar-clock"), t("until", { date: fmtDate(draft.ends) })) : null,
          ),
          h("span", { class: "ticket__cta" }, t("previewOrder")),
        ),
      ),
      h("p", { class: "preview__status" }, h("span", { class: `chip chip--${s}` }, t(STATUS_KEY[s]))),
    );
    if (submitted) showErrors();
  }

  let submitted = false;
  const showErrors = () => {
    const e = check(draft);
    for (const [k, el] of errors) el.textContent = e[k as keyof typeof e] ? t(e[k as keyof typeof e]!) : "";
    for (const el of dlg.querySelectorAll<HTMLInputElement>("[id^=f-title-]")) el.setAttribute("aria-invalid", String(!!e.title && !el.value.trim()));
    return e;
  };

  const close = () => {
    dlg.close();
    dlg.remove();
    opener?.isConnected ? opener.focus() : root.querySelector<HTMLElement>('[data-focus="new"]')?.focus();
  };

  dlg.append(
    h(
      "form",
      {
        method: "dialog",
        novalidate: true,
        onsubmit: (e) => {
          e.preventDefault();
          submitted = true;
          const found = showErrors();
          const first = Object.keys(found)[0];
          if (first) {
            const target =
              first === "title"
                ? dlg.querySelector<HTMLElement>("[id^=f-title-][aria-invalid=true]")
                : first === "image"
                  ? grid.querySelector<HTMLElement>("[tabindex='0']")
                  : dlg.querySelector<HTMLElement>(`#f-${first}`);
            target?.focus();
            return;
          }
          update(index, draft);
          close();
        },
      },
      h(
        "header",
        { class: "editor__head" },
        h("h2", { id: "ed-title" }, index === null ? t("newTitle") : t("editTitle")),
        h("button", { type: "button", class: "btn btn--icon btn--ghost", "aria-label": t("close"), onclick: close }, icon("x")),
      ),
      h(
        "div",
        { class: "editor__body" },
        h(
          "div",
          { class: "editor__fields" },
          h("div", { class: "langs" }, langCol(lang), langCol(lang === "ar" ? "en" : "ar")),
          err("title"),
          h("div", { class: "row" }, numField("price", "price"), numField("oldPrice", "oldPrice")),
          h("div", { class: "row" }, dateField("starts"), dateField("ends")),
          h("p", { class: "field__hint", id: "dates-hint" }, t("datesHint")),
          h(
            "div",
            { class: "field" },
            h("p", { class: "label", id: "photo-label" }, t("photo")),
            h("p", { class: "field__hint" }, t("fromMenu")),
            grid,
            err("image"),
            fileInput,
            drop,
            uploadState,
          ),
          h("label", { class: "switch", for: "f-active" }, active, h("span", {}, t("active"))),
        ),
        h("aside", { class: "editor__preview", "aria-label": t("preview") }, h("p", { class: "label" }, t("preview")), preview),
      ),
      h(
        "footer",
        { class: "editor__foot" },
        h("button", { type: "button", class: "btn btn--ghost", onclick: close }, t("cancel")),
        h("button", { type: "submit", class: "btn btn--primary" }, icon("check"), t("done")),
      ),
    ),
  );
  dlg.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  paint();
  document.body.append(dlg);
  dlg.showModal();
  dlg.querySelector<HTMLElement>(`#f-title-${lang}`)?.focus();
}

/** Resize to at most 1600px and re-encode (WebP, or JPEG where WebP encoding isn't supported). */
async function shrink(file: File): Promise<Blob> {
  const MAX = 1600;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    if (file.size <= 4 * 1024 * 1024) return file;
    throw new Error(t("dropHint"));
  }
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1.5 * 1024 * 1024 && /^image\/(jpeg|png|webp|avif)$/.test(file.type)) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const encode = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.86));
  const webp = await encode("image/webp");
  return webp?.type === "image/webp" ? webp : ((await encode("image/jpeg")) ?? file);
}

window.addEventListener("beforeunload", (e) => {
  if (view === "app" && dirty()) e.preventDefault();
});

boot();
