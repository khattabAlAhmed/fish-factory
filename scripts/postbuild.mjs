// Zero-runtime export.
// Every page is fully server-rendered by Next.js at build time and has no React
// client components, so the client runtime and RSC payload are dead weight.
// This strips them; behaviour comes from public/js (src/client, ~3 KB + lazy GSAP).
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(OUT);

let saved = 0;
for (const f of files.filter((f) => f.endsWith(".html"))) {
  const before = fs.readFileSync(f, "utf8");
  const seen = new Set();
  const after = before
    .replace(/<script[^>]*src="\/_next\/[^"]*"[^>]*><\/script>/g, "")
    .replace(/<link rel="preload" as="script"[^>]*\/?>/g, "")
    .replace(/<script>\(?self\.__next_f[\s\S]*?<\/script>/g, "")
    .replace(/<script id="_R_">[\s\S]*?<\/script>/g, "")
    .replace(/ data-href="\/_next\/static\/chunks\/[^"]*"/g, "")
    // React hoists <link rel=preload> as a resource hint and also keeps the original: keep the first.
    .replace(/<link rel="preload" href="([^"]+)"[^>]*\/?>/g, (m, href) => (seen.has(href) ? "" : (seen.add(href), m)));
  if (/\/_next\/static\/chunks\/|__next_f|TURBOPACK/.test(after)) throw new Error(`Runtime reference left in ${f}`);
  fs.writeFileSync(f, after);
  saved += before.length - after.length;
}

// RSC payload files and runtime chunks are no longer referenced.
for (const f of files) {
  const rel = path.relative(OUT, f);
  if (/(^|\/)(__next\.[^/]*|index)\.txt$/.test(rel) || /^_next\/static\/chunks\//.test(rel)) fs.rmSync(f);
}
console.log(`postbuild: stripped ${(saved / 1024).toFixed(0)} KiB of client runtime from HTML`);
