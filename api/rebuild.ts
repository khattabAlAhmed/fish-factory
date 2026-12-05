// /api/rebuild  GET: daily cron (vercel.json) · POST: "Rebuild now" from the admin
// The daily rebuild drops offers that ended yesterday and adds ones scheduled to start today.
import { rebuild } from "../src/cms/deploy.js";
import { HttpError, handle, json, requireSameOrigin, requireSession } from "../src/cms/server.js";

export const GET = handle(async (req) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) throw new HttpError(401, "Unauthorized.");
  return json({ rebuild: await rebuild() });
});

export const POST = handle(async (req) => {
  requireSameOrigin(req);
  await requireSession(req);
  return json({ rebuild: await rebuild() });
});
