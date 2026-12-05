import fs from "node:fs";
import path from "node:path";
import base from "@/generated/images.json";
import { isLive, type Offer, type Prices } from "@/cms/schema";

/**
 * Build-time access to CMS output (written by scripts/pull-content.ts before `next build`).
 * Read from disk rather than imported, so a fresh checkout type-checks before the first build.
 */
const read = <T,>(file: string, fallback: T): T => {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/generated", file), "utf8")) as T;
  } catch {
    return fallback;
  }
};

export type ImageEntry = { w: number; h: number; alpha: boolean; widths: number[] };

/** Menu photos plus processed CMS uploads. */
export const IMAGES: Record<string, ImageEntry> = { ...(base as Record<string, ImageEntry>), ...read("cms-images.json", {}) };

const data = read<{ builtFor?: string; offers: Offer[]; prices?: Prices }>("cms.json", { offers: [] });

/** Offers live on the day of the build; the client hides any that end before the next daily rebuild. */
export const OFFERS: Offer[] = data.offers.filter((o) => isLive(o, data.builtFor) && IMAGES[o.image]);

/** Menu price changes published in the CMS (dish id → prices). */
export const PRICES: Prices = data.prices ?? {};
