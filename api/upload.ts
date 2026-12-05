// /api/upload  POST: store a photo (raw image body) · GET ?path=: show an uploaded photo to the admin
import { UPLOAD_PREFIX } from "../src/cms/schema.js";
import { HttpError, handle, json, requireSameOrigin, requireSession } from "../src/cms/server.js";
import { store } from "../src/cms/store.js";

// Vercel Functions accept request bodies up to 4.5 MB; the admin resizes photos before sending.
const MAX = 4 * 1024 * 1024;
const TYPES: Record<string, { ext: string; magic: (b: Uint8Array) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": { ext: "png", magic: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  "image/webp": { ext: "webp", magic: (b) => String.fromCharCode(...b.slice(8, 12)) === "WEBP" },
  "image/avif": { ext: "avif", magic: (b) => String.fromCharCode(...b.slice(4, 12)).startsWith("ftypavi") },
};

export const POST = handle(async (req) => {
  requireSameOrigin(req);
  await requireSession(req);
  const type = (req.headers.get("content-type") ?? "").split(";")[0].trim();
  const kind = TYPES[type];
  if (!kind) throw new HttpError(415, "Use a JPEG, PNG, WebP or AVIF photo.");
  const body = new Uint8Array(await req.arrayBuffer());
  if (body.length === 0) throw new HttpError(400, "The file is empty.");
  if (body.length > MAX) throw new HttpError(413, "The photo is too large (4 MB at most).");
  if (!kind.magic(body)) throw new HttpError(415, "That file is not a valid image.");
  const pathname = await store().writeUpload(kind.ext, body, type);
  return json({ pathname });
});

export const GET = handle(async (req) => {
  await requireSession(req);
  const pathname = new URL(req.url).searchParams.get("path") ?? "";
  if (!pathname.startsWith(UPLOAD_PREFIX) || pathname.includes("..")) throw new HttpError(400, "Bad path.");
  const file = await store().readUpload(pathname);
  if (!file) throw new HttpError(404, "Not found.");
  return new Response(file.body as BodyInit, {
    headers: { "content-type": file.type, "cache-control": "private, max-age=86400", "x-content-type-options": "nosniff" },
  });
});
