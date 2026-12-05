/**
 * Server-side helpers for the CMS functions in api/: session auth, request guards
 * and JSON responses. Runs on Vercel's Node.js runtime (Web Request/Response).
 */

const COOKIE = "ff_cms";
const SESSION_HOURS = 12;
const enc = new TextEncoder();

export class HttpError extends Error {
  constructor(public readonly status: number, message: string, public readonly extra: Record<string, unknown> = {}) {
    super(message);
  }
}

export const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

/** Wraps a handler: HttpError → JSON error, anything else → logged 500. */
export function handle(fn: (req: Request) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    try {
      return await fn(req);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message, ...e.extra }, e.status);
      console.error("[cms]", e);
      return json({ error: "Something went wrong on the server. Check the function logs on Vercel." }, 500);
    }
  };
}

function config() {
  const password = process.env.CMS_PASSWORD ?? "";
  const secret = process.env.CMS_SECRET ?? "";
  if (password.length < 10 || secret.length < 32) {
    throw new HttpError(503, "The CMS is not configured: set CMS_PASSWORD (10+ characters) and CMS_SECRET (32+ characters).");
  }
  return { password, secret };
}

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** Constant-time comparison of two strings (compares their SHA-256 digests). */
async function same(a: string, b: string) {
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const p = new Uint8Array(x);
  const q = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < p.length; i++) diff |= p[i] ^ q[i];
  return diff === 0;
}

function cookieValue(req: Request, name: string) {
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

/** Local dev runs on http://localhost, where browsers still accept Secure cookies. */
const cookie = (value: string, maxAge: number) =>
  `${COOKIE}=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

export async function login(password: unknown) {
  const cfg = config();
  const ok = typeof password === "string" && (await same(password, cfg.password));
  if (!ok) {
    // Slow down guessing; there is no shared store for rate limits in a light CMS.
    await new Promise((r) => setTimeout(r, 700));
    throw new HttpError(401, "Wrong password.");
  }
  const exp = Date.now() + SESSION_HOURS * 3600_000;
  const sig = await hmac(cfg.secret, `session.${exp}`);
  return cookie(`${exp}.${sig}`, SESSION_HOURS * 3600);
}

export const logoutCookie = () => cookie("", 0);

export async function isSignedIn(req: Request) {
  const cfg = config();
  const raw = cookieValue(req, COOKIE);
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return same(sig, await hmac(cfg.secret, `session.${exp}`));
}

export async function requireSession(req: Request) {
  if (!(await isSignedIn(req))) throw new HttpError(401, "Please sign in again.");
}

/**
 * Cross-site request guard for state-changing requests, on top of SameSite=Strict:
 * the Origin header must match the host the request was sent to.
 */
export function requireSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let ok = false;
  try {
    ok = !!origin && !!host && new URL(origin).host === host;
  } catch {}
  if (!ok) throw new HttpError(403, "Request blocked: it did not come from this site.");
}

export async function readJson(req: Request, maxBytes = 200_000): Promise<unknown> {
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) throw new HttpError(415, "Expected JSON.");
  const body = await req.text();
  if (body.length > maxBytes) throw new HttpError(413, "Request too large.");
  try {
    return JSON.parse(body);
  } catch {
    throw new HttpError(400, "Invalid JSON.");
  }
}
