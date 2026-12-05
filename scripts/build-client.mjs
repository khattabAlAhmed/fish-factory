// Bundles src/client into public/js with code splitting (motion/GSAP is its own chunk),
// and the CMS admin (src/admin) into public/js/admin.{js,css} for /admin/.
import { build } from "esbuild";
import fs from "node:fs";

fs.rmSync("public/js", { recursive: true, force: true });
const shared = { bundle: true, format: "esm", minify: true, target: ["es2020", "safari15"], legalComments: "none", logLevel: "info" };
await build({
  ...shared,
  entryPoints: ["src/client/site.ts"],
  outdir: "public/js",
  splitting: true,
  chunkNames: "chunks/[name]-[hash]",
});
await build({
  ...shared,
  entryPoints: { admin: "src/admin/admin.ts", "admin-style": "src/admin/admin.css" },
  outdir: "public/js",
  loader: { ".woff2": "file" },
  external: ["/fonts/*"],
});
fs.renameSync("public/js/admin-style.css", "public/js/admin.css");
