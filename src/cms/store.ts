/**
 * Where CMS content lives.
 * - Production: a Vercel Blob store (BLOB_READ_WRITE_TOKEN is injected when the store is connected).
 * - Local development: a folder (CMS_LOCAL_DIR, default ".cms"), same behaviour, no network.
 *
 * Layout:  cms/content.json          current content (read with the CDN bypassed, written with ETag checks)
 *          cms/history/<time>.json   a snapshot per publish
 *          cms/uploads/<name>        uploaded photos (processed into AVIF/WebP at build time)
 */
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { EMPTY, UPLOAD_PREFIX, type Content } from "./schema.js";

export const CONTENT_PATH = "cms/content.json";

export class ConflictError extends Error {}

export type Stored = { content: unknown; etag: string | null };
export type Upload = { body: Uint8Array; type: string };

export interface Store {
  kind: "blob" | "local";
  readContent(): Promise<Stored>;
  /** Throws ConflictError when `ifMatch` no longer matches (someone else published first). */
  writeContent(content: Content, ifMatch: string | null): Promise<{ etag: string }>;
  writeUpload(ext: string, body: Uint8Array, type: string): Promise<string>;
  readUpload(pathname: string): Promise<Upload | null>;
}

/** "private" (recommended) or "public": must match the access you chose when creating the Blob store. */
const access = () => (process.env.CMS_BLOB_ACCESS === "public" ? "public" : "private") as "public" | "private";
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-");
const randomName = (ext: string) => `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

async function streamBytes(stream: ReadableStream<Uint8Array>) {
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function blobStore(): Store {
  return {
    kind: "blob",
    async readContent() {
      const res = await get(CONTENT_PATH, { access: access(), useCache: false });
      if (!res || res.statusCode !== 200) return { content: EMPTY, etag: null };
      const text = new TextDecoder().decode(await streamBytes(res.stream));
      return { content: JSON.parse(text), etag: res.blob.etag };
    },
    async writeContent(content, ifMatch) {
      const body = JSON.stringify(content, null, 2);
      try {
        const res = await put(CONTENT_PATH, body, {
          access: access(),
          contentType: "application/json",
          cacheControlMaxAge: 60,
          ...(ifMatch ? { ifMatch } : { allowOverwrite: false }),
        });
        await put(`cms/history/${stamp()}.json`, body, { access: access(), contentType: "application/json" });
        return { etag: res.etag };
      } catch (e) {
        if (e instanceof BlobPreconditionFailedError || /already exists/i.test(String(e))) throw new ConflictError();
        throw e;
      }
    },
    async writeUpload(ext, body, type) {
      const res = await put(`${UPLOAD_PREFIX}${randomName(ext)}`, Buffer.from(body), { access: access(), contentType: type });
      return res.pathname;
    },
    async readUpload(pathname) {
      const res = await get(pathname, { access: access() });
      if (!res || res.statusCode !== 200) return null;
      return { body: await streamBytes(res.stream), type: res.blob.contentType };
    },
  };
}

function localStore(dir: string): Store {
  const file = (p: string) => path.join(dir, ...p.split("/"));
  const etagOf = (s: string) => createHash("sha1").update(s).digest("hex");
  return {
    kind: "local",
    async readContent() {
      try {
        const text = await fs.readFile(file(CONTENT_PATH), "utf8");
        return { content: JSON.parse(text), etag: etagOf(text) };
      } catch {
        return { content: EMPTY, etag: null };
      }
    },
    async writeContent(content, ifMatch) {
      const current = await this.readContent();
      if (current.etag !== ifMatch) throw new ConflictError();
      const body = JSON.stringify(content, null, 2);
      await fs.mkdir(path.dirname(file(CONTENT_PATH)), { recursive: true });
      await fs.writeFile(file(CONTENT_PATH), body);
      await fs.mkdir(file("cms/history"), { recursive: true });
      await fs.writeFile(file(`cms/history/${stamp()}.json`), body);
      return { etag: etagOf(body) };
    },
    async writeUpload(ext, body, type) {
      const pathname = `${UPLOAD_PREFIX}${randomName(ext)}`;
      await fs.mkdir(path.dirname(file(pathname)), { recursive: true });
      await fs.writeFile(file(pathname), body);
      await fs.writeFile(`${file(pathname)}.type`, type);
      return pathname;
    },
    async readUpload(pathname) {
      try {
        return { body: new Uint8Array(await fs.readFile(file(pathname))), type: await fs.readFile(`${file(pathname)}.type`, "utf8") };
      } catch {
        return null;
      }
    },
  };
}

export function store(): Store {
  if (process.env.BLOB_READ_WRITE_TOKEN) return blobStore();
  if (process.env.VERCEL) throw new Error("No Blob store connected: create one in Vercel → Storage and connect it to this project.");
  return localStore(path.resolve(process.env.CMS_LOCAL_DIR ?? ".cms"));
}
