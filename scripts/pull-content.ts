/**
 * Build step: fetch CMS content (offers and menu prices), keep the offers that are live today (Riyadh time),
 * turn uploaded photos into responsive AVIF/WebP, and write src/generated/cms*.json
 * for the pages to render. Runs before `next build` (see package.json).
 *
 * Source, in order: Vercel Blob (BLOB_READ_WRITE_TOKEN) → local folder (CMS_LOCAL_DIR or .cms)
 * → the committed seed (CMS_SEED or content/cms.json).
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import images from "../src/generated/images.json";
import { UPLOAD_PREFIX, isLive, today, validateContent, type Offer } from "../src/cms/schema";
import { DISHES } from "../src/cms/dishes";
import { CONTENT_PATH, store } from "../src/cms/store";

const GEN = "src/generated";
const IMG = "public/img";
const WIDTHS = [256, 384, 512, 640, 800, 1000];
const FALLBACK_IMAGE = "fish-tray";

type Entry = { w: number; h: number; alpha: boolean; widths: number[] };

async function source(): Promise<{ content: unknown; from: string }> {
  if (process.env.BLOB_READ_WRITE_TOKEN) return { content: (await store().readContent()).content, from: "Vercel Blob" };
  if (process.env.VERCEL) console.warn("⚠ No Blob store connected yet: building with the seed content (no offers).");
  const dir = path.resolve(process.env.CMS_LOCAL_DIR ?? ".cms");
  const local = path.join(dir, ...CONTENT_PATH.split("/"));
  if (!process.env.VERCEL && fs.existsSync(local)) return { content: JSON.parse(fs.readFileSync(local, "utf8")), from: local };
  const seed = process.env.CMS_SEED ?? "content/cms.json";
  return { content: JSON.parse(fs.readFileSync(seed, "utf8")), from: seed };
}

/** Uploaded photo → public/img/cms-<hash>-<w>.{avif,webp}; returns its manifest entry. */
async function processUpload(pathname: string, name: string): Promise<Entry> {
  const existing = fs.readdirSync(IMG).filter((f) => f.startsWith(`${name}-`));
  const file = await store().readUpload(pathname);
  if (!file) throw new Error(`missing upload ${pathname}`);
  const input = sharp(Buffer.from(file.body)).rotate(); // honour EXIF orientation
  const { width = 0, height = 0, hasAlpha } = await input.metadata();
  if (!width || !height) throw new Error(`unreadable image ${pathname}`);
  const widths = [...new Set([...WIDTHS.filter((w) => w < width), Math.min(width, 1600)])];
  if (existing.length !== widths.length * 2) {
    for (const w of widths) {
      const base = input.clone().resize({ width: w, kernel: "lanczos3" }).sharpen({ sigma: 0.5 });
      await base.clone().avif({ quality: hasAlpha ? 52 : 46, effort: 4 }).toFile(path.join(IMG, `${name}-${w}.avif`));
      await base.clone().webp({ quality: 74, alphaQuality: 80, effort: 5 }).toFile(path.join(IMG, `${name}-${w}.webp`));
    }
  }
  const h = Math.round((height / width) * widths[widths.length - 1]);
  return { w: widths[widths.length - 1], h, alpha: !!hasAlpha, widths };
}

const { content, from } = await source();
const valid = validateContent(content, new Set(Object.keys(images)), DISHES);
const on = today();
const live = valid.offers.filter((o) => isLive(o, on));

const manifest: Record<string, Entry> = {};
const offers: Offer[] = [];
for (const o of live) {
  if (!o.image.startsWith(UPLOAD_PREFIX)) {
    offers.push(o);
    continue;
  }
  const name = `cms-${createHash("sha1").update(o.image).digest("hex").slice(0, 10)}`;
  try {
    manifest[name] = await processUpload(o.image, name);
    offers.push({ ...o, image: name });
  } catch (e) {
    // A broken upload must not take the site down: show the offer with a menu photo instead.
    console.warn(`⚠ Offer "${o.title.en}": could not process its photo (${e}). Using "${FALLBACK_IMAGE}".`);
    offers.push({ ...o, image: FALLBACK_IMAGE });
  }
}

// Remove processed photos that no live offer uses any more.
for (const f of fs.readdirSync(IMG)) {
  const m = f.match(/^(cms-[0-9a-f]{10})-\d+\.(avif|webp)$/);
  if (m && !manifest[m[1]]) fs.rmSync(path.join(IMG, f));
}

fs.mkdirSync(GEN, { recursive: true });
fs.writeFileSync(path.join(GEN, "cms.json"), JSON.stringify({ builtFor: on, updatedAt: (content as { updatedAt?: string }).updatedAt ?? valid.updatedAt, offers, prices: valid.prices }, null, 2));
fs.writeFileSync(path.join(GEN, "cms-images.json"), JSON.stringify(manifest));
console.log(`CMS: ${offers.length} live offer(s) of ${valid.offers.length} for ${on}, ${Object.keys(valid.prices).length} menu price change(s), from ${from}`);
