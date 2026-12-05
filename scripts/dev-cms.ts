/**
 * Local CMS: serves the built site from out/ and the real api/ handlers, storing content
 * in a local folder (.cms) instead of Vercel Blob. Publishing rebuilds out/ on this machine.
 *
 *   npm run cms        → http://localhost:3000  (admin at /admin/)
 *
 * CMS_PASSWORD defaults to "fishfactory-dev" here; production requires your own.
 */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

process.env.CMS_PASSWORD ??= "fishfactory-dev";
process.env.CMS_SECRET ??= randomBytes(32).toString("hex");
process.env.CMS_LOCAL_DIR ??= ".cms";
delete process.env.BLOB_READ_WRITE_TOKEN; // never touch a real store from the dev server

const auth = { ...(await import("../api/auth")) };
const content = { ...(await import("../api/content")) };
const upload = { ...(await import("../api/upload")) };
const rebuildApi = { ...(await import("../api/rebuild")) };
type Handler = (req: Request) => Promise<Response>;
const ROUTES: Record<string, Record<string, Handler | undefined>> = {
  "/api/auth": auth,
  "/api/content": content,
  "/api/upload": upload,
  "/api/rebuild": rebuildApi,
};

// Publishing locally: rebuild out/ (debounced; one build at a time).
let building: Promise<void> | null = null;
let again = false;
(globalThis as { __cmsLocalRebuild?: () => Promise<void> }).__cmsLocalRebuild = async () => {
  if (building) {
    again = true;
    return building;
  }
  building = new Promise<void>((resolve) => {
    console.log("↻ rebuilding the site…");
    const p = spawn("npm", ["run", "build"], { stdio: ["ignore", "ignore", "inherit"], env: process.env });
    p.on("exit", (code) => {
      console.log(code === 0 ? "✓ site rebuilt" : `✗ build failed (${code})`);
      building = null;
      resolve();
      if (again) {
        again = false;
        void (globalThis as { __cmsLocalRebuild?: () => Promise<void> }).__cmsLocalRebuild?.();
      }
    });
  });
  return building;
};

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};
const OUT = path.resolve("out");

function serveStatic(url: URL, res: http.ServerResponse) {
  let file = path.join(OUT, decodeURIComponent(url.pathname));
  if (!file.startsWith(OUT)) return void res.writeHead(403).end();
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  const status = fs.existsSync(file) ? 200 : 404;
  if (status === 404) file = path.join(OUT, "404.html");
  if (!fs.existsSync(file)) return void res.writeHead(404).end("Not found (run npm run build first)");
  res.writeHead(status, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-cache" });
  fs.createReadStream(file).pipe(res);
}

http
  .createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
    const route = ROUTES[url.pathname.replace(/\/$/, "")];
    if (!route) return serveStatic(url, res);
    const handler = route[req.method ?? "GET"];
    if (!handler) return void res.writeHead(405).end();
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
    const body = ["GET", "HEAD"].includes(req.method ?? "GET") ? undefined : Buffer.concat(chunks);
    const response = await handler(new Request(url, { method: req.method, headers, body }));
    const out: Record<string, string | string[]> = {};
    response.headers.forEach((v, k) => (out[k] = v));
    const cookies = response.headers.getSetCookie();
    if (cookies.length) out["set-cookie"] = cookies;
    res.writeHead(response.status, out);
    res.end(Buffer.from(await response.arrayBuffer()));
  })
  .listen(Number(process.env.PORT ?? 3000), () => {
    console.log(`Fish Factory CMS (local) → http://localhost:${process.env.PORT ?? 3000}/admin/`);
    console.log(`Password: ${process.env.CMS_PASSWORD}   Content folder: ${process.env.CMS_LOCAL_DIR}`);
  });
