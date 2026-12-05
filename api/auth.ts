// /api/auth  GET: am I signed in? · POST: sign in · DELETE: sign out
import { handle, isSignedIn, json, login, logoutCookie, readJson, requireSameOrigin } from "../src/cms/server.js";

export const GET = handle(async (req) => json({ signedIn: await isSignedIn(req) }));

export const POST = handle(async (req) => {
  requireSameOrigin(req);
  const body = (await readJson(req, 2_000)) as { password?: unknown };
  return json({ signedIn: true }, 200, { "set-cookie": await login(body.password) });
});

export const DELETE = handle(async (req) => {
  requireSameOrigin(req);
  return json({ signedIn: false }, 200, { "set-cookie": logoutCookie() });
});
