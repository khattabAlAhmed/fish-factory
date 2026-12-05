// Runs a TypeScript script: bundles it with esbuild (dependencies stay external), then imports it.
// Usage: node scripts/run.mjs scripts/pull-content.ts [args…]
import { build } from "esbuild";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [entry, ...rest] = process.argv.slice(2);
if (!entry) throw new Error("Usage: node scripts/run.mjs <file.ts>");
const outfile = path.resolve(".cache/run", `${path.basename(entry, ".ts")}.mjs`);
await build({
  entryPoints: [entry],
  outfile,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  packages: "external",
  logLevel: "warning",
});
process.argv = [process.argv[0], outfile, ...rest];
await import(pathToFileURL(outfile).href);
