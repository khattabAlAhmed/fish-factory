/**
 * CMS content model, shared by the API (api/), the build (scripts/pull-content.ts)
 * and the admin (src/admin). One validator, so all three agree on what is valid.
 * Relative imports only: Vercel bundles api/ without the "@/" alias.
 */

export type Lang = "ar" | "en";
export type Text = Record<Lang, string>;

export type Offer = {
  id: string;
  /** Hidden offers stay in the CMS but never reach the site. */
  active: boolean;
  title: Text;
  description: Text;
  /** Short sticker on the photo, e.g. "20% off" / "خصم 20%". */
  badge: Text;
  price: number | null;
  oldPrice: number | null;
  /** Inclusive dates, YYYY-MM-DD, Riyadh time. null = open-ended. */
  starts: string | null;
  ends: string | null;
  /** A menu photo name (see src/generated/images.json) or an upload pathname "cms/uploads/…". */
  image: string;
};

/** Menu price changes: dish id → its prices (one per size, in menu order). Dishes not listed keep the printed price. */
export type Prices = Record<string, number[]>;

export type Content = {
  version: 1;
  updatedAt: string;
  offers: Offer[];
  prices: Prices;
};

export const LIMITS = { offers: 24, title: 80, description: 280, badge: 24, price: 100_000 } as const;
export const UPLOAD_PREFIX = "cms/uploads/";
export const EMPTY: Content = { version: 1, updatedAt: new Date(0).toISOString(), offers: [], prices: {} };

export class ValidationError extends Error {
  constructor(public readonly issues: string[]) {
    super(issues.join("; "));
  }
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9-]{4,40}$/;
const UPLOAD = /^cms\/uploads\/[A-Za-z0-9._-]{1,120}$/;
const LIBRARY = /^[a-z0-9-]{2,60}$/;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Strip control characters and collapse runs of spaces (newlines kept for descriptions). */
function clean(v: unknown, max: number, multiline = false): string {
  if (typeof v !== "string") return "";
  let s = v.normalize("NFC").replace(multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, "");
  s = s.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  return s.slice(0, max);
}

function text(v: unknown, max: number, multiline = false): Text {
  const o = isObj(v) ? v : {};
  return { ar: clean(o.ar, max, multiline), en: clean(o.en, max, multiline) };
}

function money(v: unknown, field: string, issues: string[]): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || n < 0 || n > LIMITS.price) {
    issues.push(`${field} must be a number between 0 and ${LIMITS.price}`);
    return null;
  }
  return Math.round(n * 100) / 100;
}

function date(v: unknown, field: string, issues: string[]): string | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v !== "string" || !DATE.test(v) || Number.isNaN(Date.parse(`${v}T00:00:00Z`))) {
    issues.push(`${field} must be a date (YYYY-MM-DD)`);
    return null;
  }
  return v;
}

/**
 * Validates untrusted input (an API body, a stored file) into Content.
 * `images` is the set of menu photo names an offer may use; `dishes` maps each
 * dish with editable prices to how many it has (src/cms/dishes.ts).
 */
export function validateContent(input: unknown, images: ReadonlySet<string>, dishes: ReadonlyMap<string, number>): Content {
  const issues: string[] = [];
  const root = isObj(input) ? input : {};
  const list = Array.isArray(root.offers) ? root.offers : [];
  if (list.length > LIMITS.offers) issues.push(`At most ${LIMITS.offers} offers`);
  const seen = new Set<string>();

  const offers = list.slice(0, LIMITS.offers).map((raw, i): Offer => {
    const o = isObj(raw) ? raw : {};
    const at = `Offer ${i + 1}`;
    const id = typeof o.id === "string" && ID.test(o.id) ? o.id : "";
    if (!id) issues.push(`${at}: invalid id`);
    else if (seen.has(id)) issues.push(`${at}: duplicate id`);
    seen.add(id);

    const title = text(o.title, LIMITS.title);
    if (!title.ar || !title.en) issues.push(`${at}: a title is required in Arabic and English`);

    const price = money(o.price, `${at}: price`, issues);
    const oldPrice = money(o.oldPrice, `${at}: old price`, issues);
    if (price !== null && oldPrice !== null && oldPrice <= price) issues.push(`${at}: the old price must be higher than the offer price`);

    const starts = date(o.starts, `${at}: start date`, issues);
    const ends = date(o.ends, `${at}: end date`, issues);
    if (starts && ends && ends < starts) issues.push(`${at}: the end date is before the start date`);

    const image = typeof o.image === "string" ? o.image : "";
    if (!(UPLOAD.test(image) || (LIBRARY.test(image) && images.has(image)))) issues.push(`${at}: choose a photo`);

    return {
      id,
      active: o.active !== false,
      title,
      description: text(o.description, LIMITS.description, true),
      badge: text(o.badge, LIMITS.badge),
      price,
      oldPrice,
      starts,
      ends,
      image,
    };
  });

  // Prices: unknown dishes (since removed from the menu) are dropped rather than blocking a publish.
  const prices: Prices = {};
  const rawPrices = isObj(root.prices) ? root.prices : {};
  for (const [id, raw] of Object.entries(rawPrices)) {
    const n = dishes.get(id);
    if (!n) continue;
    if (!Array.isArray(raw) || raw.length !== n) {
      issues.push(`Menu price "${id}": expected ${n} price${n > 1 ? "s" : ""}`);
      continue;
    }
    const list = raw.map((v) => money(v, `Menu price "${id}"`, issues));
    if (list.some((v) => v === null || v === 0)) {
      if (!issues.some((x) => x.startsWith(`Menu price "${id}"`))) issues.push(`Menu price "${id}": enter a price above 0`);
      continue;
    }
    prices[id] = list as number[];
  }

  if (issues.length) throw new ValidationError(issues);
  return { version: 1, updatedAt: new Date().toISOString(), offers, prices };
}

/** Today's date in Riyadh as YYYY-MM-DD (en-CA formats ISO-style). */
export function today(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export type Status = "live" | "scheduled" | "expired" | "hidden";

export function status(o: Offer, on = today()): Status {
  if (!o.active) return "hidden";
  if (o.starts && o.starts > on) return "scheduled";
  if (o.ends && o.ends < on) return "expired";
  return "live";
}

export const isLive = (o: Offer, on = today()) => status(o, on) === "live";

/** A short random id for new offers. */
export function newId(): string {
  const a = new Uint8Array(6);
  crypto.getRandomValues(a);
  return `of-${Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}
