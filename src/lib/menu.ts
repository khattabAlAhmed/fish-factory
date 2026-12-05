/**
 * The menu as the site shows it: the printed menu (src/content/menu.ts) with the prices
 * published in the CMS applied. Pages, JSON-LD and llms files all read from here.
 */
import { MENU as PRINTED, type Category, type Item, type Locale } from "@/content/menu";
import { PRICES } from "./cms";

function apply(item: Item): Item {
  const p = PRICES[item.id];
  if (!p) return item;
  if (item.sizes && p.length === item.sizes.length) return { ...item, sizes: item.sizes.map((s, i) => ({ ...s, price: p[i] })) };
  if (item.price != null && p.length === 1) return { ...item, price: p[0] };
  return item;
}

export const MENU: Category[] = PRINTED.map((c) => ({ ...c, items: c.items.map(apply) }));
export const ITEMS = new Map<string, Item>(MENU.flatMap((c) => c.items.map((i) => [i.id, i] as const)));

export const PRICE_RANGE = (() => {
  const all = MENU.flatMap((c) => c.items.flatMap((i) => (i.sizes ? i.sizes.map((s) => s.price) : i.price != null ? [i.price] : [])));
  return { min: Math.min(...all), max: Math.max(...all) };
})();

/** A dish's price as plain text: "SAR 69" / "69 ر.س". */
export function priceText(value: number, locale: Locale) {
  return locale === "ar" ? `${value} ر.س` : `SAR ${value}`;
}

/** The first price of a dish (its smallest size), for "{dish-id}" tokens in copy. */
export const tokenPrice = (id: string) => {
  const i = ITEMS.get(id);
  return i?.price ?? i?.sizes?.[0].price;
};

/** Fills "{dish-id}" tokens in copy with current prices, as plain text (JSON-LD, llms files). */
export function fillPrices(text: string, locale: Locale) {
  return text.replace(/\{([a-z0-9-]+)\}/g, (m, id: string) => {
    const v = tokenPrice(id);
    return v == null ? m : priceText(v, locale);
  });
}
