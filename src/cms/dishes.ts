/**
 * The printed menu as the CMS sees it: which dishes have editable prices and how many
 * (one per size). Market-priced fish have none. Shared by api/, the build and the admin.
 */
import { MENU, type Item } from "../content/menu.js";

export const printedPrices = (i: Item): number[] => (i.sizes ? i.sizes.map((s) => s.price) : i.price != null ? [i.price] : []);

/** Dish id → number of prices. */
export const DISHES: ReadonlyMap<string, number> = new Map(
  MENU.flatMap((c) => c.items)
    .map((i) => [i.id, printedPrices(i).length] as const)
    .filter(([, n]) => n > 0)
);
