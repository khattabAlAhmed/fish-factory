// /api/content  GET: current content + version · PUT: validate, save and publish
import { DISHES } from "../src/cms/dishes.js";
import { LIBRARY } from "../src/generated/library.js";
import { rebuild } from "../src/cms/deploy.js";
import { EMPTY, ValidationError, validateContent } from "../src/cms/schema.js";
import { HttpError, handle, json, readJson, requireSameOrigin, requireSession } from "../src/cms/server.js";
import { ConflictError, store } from "../src/cms/store.js";

const IMAGES = new Set(LIBRARY);

export const GET = handle(async (req) => {
  await requireSession(req);
  const s = store();
  const { content, etag } = await s.readContent();
  let valid;
  try {
    valid = validateContent(content, IMAGES, DISHES);
  } catch {
    valid = EMPTY; // a hand-edited or older file: start clean rather than break the admin
  }
  return json({ content: { ...valid, updatedAt: (content as { updatedAt?: string }).updatedAt ?? valid.updatedAt }, etag, store: s.kind });
});

export const PUT = handle(async (req) => {
  requireSameOrigin(req);
  await requireSession(req);
  const body = (await readJson(req)) as { content?: unknown; etag?: string | null };
  let content;
  try {
    content = validateContent(body.content, IMAGES, DISHES);
  } catch (e) {
    if (e instanceof ValidationError) throw new HttpError(422, "Some fields need attention.", { issues: e.issues });
    throw e;
  }
  try {
    const { etag } = await store().writeContent(content, body.etag ?? null);
    return json({ content, etag, rebuild: await rebuild() });
  } catch (e) {
    if (e instanceof ConflictError) throw new HttpError(409, "Someone else published changes in the meantime. Reload to see them, then reapply yours.");
    throw e;
  }
});
