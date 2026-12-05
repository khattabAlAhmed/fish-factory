/**
 * Order tray: collects dishes from the + buttons and sends the order to WhatsApp.
 * Loaded on the first tap of a + button (or at idle when a saved order exists).
 * Names and prices are read from the buttons on the page, so they're always the
 * current language and the prices published in the CMS.
 */
type Line = { key: string; qty: number };
type Info = { name: string; price: number | null };
type Strings = Record<
  "added" | "removed" | "increase" | "decrease" | "remove" | "market" | "each" | "greeting" | "total" | "marketLine" | "notes" | "currency" | "sar",
  string
>;

const STORE = "ff-order";
const MAX_QTY = 50;
const TTL = 1000 * 60 * 60 * 24 * 3; // a saved order is kept for three days

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const keyOf = (b: HTMLElement) => `${b.dataset.add}|${b.dataset.size ?? "0"}`;
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

let root: HTMLElement;
let t: Strings;
let lines: Line[] = [];
let note = "";
const ar = document.documentElement.lang === "ar";

function info(key: string): Info | null {
  const [id, size] = key.split("|");
  const b = document.querySelector<HTMLElement>(`[data-add="${CSS.escape(id)}"][data-size="${CSS.escape(size)}"]`);
  if (!b) return null;
  return { name: b.dataset.name ?? "", price: b.dataset.price ? Number(b.dataset.price) : null };
}

/* ---------- money: the riyal sign sits to the left of the amount in both languages ---------- */
const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString(ar ? "ar-SA-u-nu-latn" : "en-US", { maximumFractionDigits: 2 });
function money(n: number): HTMLElement {
  const wrap = document.createElement("span");
  wrap.className = "money";
  const sign = document.createElement("span");
  sign.className = "sar";
  sign.setAttribute("role", "img");
  sign.setAttribute("aria-label", t.sar);
  const num = document.createElement("data");
  num.value = String(n);
  num.textContent = fmt(n);
  wrap.append(...(ar ? [num, sign] : [sign, num]));
  return wrap;
}
const moneyText = (n: number) => (ar ? `${fmt(n)} ${t.currency}` : `${t.currency} ${fmt(n)}`);

/* ---------- persistence ---------- */
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? "null") as { at: number; lines: Line[]; note?: string } | null;
    if (!raw || Date.now() - raw.at > TTL) return;
    lines = raw.lines.filter((l) => typeof l.key === "string" && l.qty > 0 && info(l.key)).map((l) => ({ key: l.key, qty: Math.min(MAX_QTY, Math.floor(l.qty)) }));
    note = typeof raw.note === "string" ? raw.note.slice(0, 300) : "";
  } catch {}
}
function save() {
  try {
    if (lines.length || note) localStorage.setItem(STORE, JSON.stringify({ at: Date.now(), lines, note }));
    else localStorage.removeItem(STORE);
  } catch {}
}

/* ---------- totals + WhatsApp message ---------- */
function totals() {
  let sum = 0;
  let market = false;
  let count = 0;
  for (const l of lines) {
    const i = info(l.key);
    count += l.qty;
    if (i?.price == null) market = true;
    else sum += i.price * l.qty;
  }
  return { sum, market, count };
}

function message() {
  const { sum, market } = totals();
  const rows = lines.map((l) => {
    const i = info(l.key)!;
    return `• ${l.qty} × ${i.name} — ${i.price == null ? t.marketLine : moneyText(i.price * l.qty)}`;
  });
  const out = [t.greeting, ...rows, "", `${t.total}: ${moneyText(sum)}${market ? ` + ${t.marketLine}` : ""}`];
  if (note.trim()) out.push(`${t.notes}: ${note.trim()}`);
  return out.join("\n");
}

/* ---------- rendering ---------- */
function paint() {
  const { sum, market, count } = totals();
  root.hidden = count === 0 && !$<HTMLDialogElement>(".order__sheet", root).open;
  $("[data-order-count]", root).textContent = String(count);
  $("[data-order-fab-total]", root).replaceChildren(sum ? money(sum) : "");
  $("[data-order-sum]", root).replaceChildren(money(sum));
  $("[data-order-market]", root).hidden = !market;
  $("[data-order-empty]", root).hidden = count > 0;
  const send = $<HTMLAnchorElement>("[data-order-send]", root);
  send.href = `${root.dataset.wa}?text=${encodeURIComponent(message())}`;
  send.toggleAttribute("aria-disabled", count === 0);
  if (count === 0) send.removeAttribute("href");

  const proto = $("[data-order-row] > li", root);
  const list = $("[data-order-list]", root);
  const focused = (document.activeElement as HTMLElement | null)?.dataset;
  const focus = focused?.act && focused.key ? `[data-key="${CSS.escape(focused.key)}"][data-act="${focused.act}"]` : null;
  list.replaceChildren(
    ...lines.map((l) => {
      const i = info(l.key)!;
      const li = proto.cloneNode(true) as HTMLElement;
      $("[data-f=name]", li).textContent = i.name;
      const unit = $("[data-f=unit]", li);
      if (i.price == null) unit.textContent = t.market;
      else unit.append(money(i.price), ` ${t.each}`);
      $("[data-f=qty]", li).textContent = String(l.qty);
      $("[data-f=line]", li).replaceChildren(i.price == null ? t.market : money(i.price * l.qty));
      for (const b of $$<HTMLButtonElement>("[data-act]", li)) {
        b.dataset.key = l.key;
        const label = b.dataset.act === "inc" ? t.increase : b.dataset.act === "dec" ? t.decrease : t.remove;
        b.setAttribute("aria-label", `${label}: ${i.name}`);
        if (b.dataset.act === "inc") b.disabled = l.qty >= MAX_QTY;
      }
      return li;
    })
  );
  if (focus) (list.querySelector<HTMLElement>(focus) ?? $<HTMLElement>("[data-order-close]", root)).focus();

  // Quantity badges on the + buttons
  const qty = new Map(lines.map((l) => [l.key, l.qty]));
  for (const b of $$<HTMLElement>("[data-add]")) {
    const q = qty.get(keyOf(b));
    if (q) b.dataset.qty = String(q);
    else delete b.dataset.qty;
  }
}

function announce(text: string) {
  const live = $("[data-order-live]", root);
  live.textContent = "";
  requestAnimationFrame(() => (live.textContent = text));
}

function change(key: string, by: number) {
  const l = lines.find((x) => x.key === key);
  const name = info(key)?.name ?? "";
  if (l) l.qty = Math.max(0, Math.min(MAX_QTY, l.qty + by));
  else if (by > 0) lines.push({ key, qty: by });
  const left = lines.find((x) => x.key === key)?.qty ?? 0;
  lines = lines.filter((x) => x.qty > 0);
  save();
  paint();
  announce(left ? fill(t.added, { name, count: totals().count }) : fill(t.removed, { name }));
}

/* ---------- public ---------- */
export function init(el: HTMLElement) {
  root = el;
  t = JSON.parse(root.dataset.t ?? "{}") as Strings;
  load();
  const sheet = $<HTMLDialogElement>(".order__sheet", root);
  const noteField = $<HTMLTextAreaElement>("[data-order-note]", root);
  noteField.value = note;

  $("[data-order-open]", root).addEventListener("click", () => {
    sheet.showModal();
    document.documentElement.classList.add("is-sheet-open");
  });
  sheet.addEventListener("close", () => {
    document.documentElement.classList.remove("is-sheet-open");
    paint();
    if (!root.hidden) $<HTMLElement>("[data-order-open]", root).focus();
  });
  $("[data-order-close]", root).addEventListener("click", () => sheet.close());
  // A tap on the backdrop closes the sheet.
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) sheet.close();
  });
  $("[data-order-list]", root).addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("[data-act]");
    if (!b?.dataset.key) return;
    change(b.dataset.key, b.dataset.act === "inc" ? 1 : b.dataset.act === "dec" ? -1 : -MAX_QTY);
  });
  $("[data-order-clear]", root).addEventListener("click", () => {
    lines = [];
    note = "";
    noteField.value = "";
    save();
    paint();
    sheet.close();
  });
  noteField.addEventListener("input", () => {
    note = noteField.value.slice(0, 300);
    save();
    $<HTMLAnchorElement>("[data-order-send]", root).href = `${root.dataset.wa}?text=${encodeURIComponent(message())}`;
  });
  $("[data-order-send]", root).addEventListener("click", (e) => {
    if (!lines.length) e.preventDefault();
  });
  // Another tab changed the order
  addEventListener("storage", (e) => {
    if (e.key !== STORE) return;
    lines = [];
    note = "";
    load();
    noteField.value = note;
    paint();
  });
  paint();
}

export function add(button: HTMLElement) {
  const wasEmpty = lines.length === 0;
  change(keyOf(button), 1);
  const fab = $<HTMLElement>(".order__fab", root);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  fab.animate(
    wasEmpty
      ? [{ transform: "translateY(150%)", opacity: 0 }, { transform: "none", opacity: 1 }]
      : [{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }],
    { duration: wasEmpty ? 500 : 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );
}
