/**
 * Publishing = rebuilding the static site. The public pages stay plain HTML with no
 * framework runtime (that is what keeps them at Lighthouse 100), so content changes
 * reach them through a fresh build started by a Vercel Deploy Hook.
 */
export type Rebuild = { state: "started" | "skipped" | "failed"; detail?: string };

/** Set by scripts/dev-cms.ts so local publishing rebuilds out/ on this machine. */
type LocalHook = () => Promise<void>;
const local = () => (globalThis as { __cmsLocalRebuild?: LocalHook }).__cmsLocalRebuild;

export async function rebuild(): Promise<Rebuild> {
  const hook = process.env.DEPLOY_HOOK_URL;
  if (hook) {
    try {
      const res = await fetch(hook, { method: "POST" });
      return res.ok ? { state: "started" } : { state: "failed", detail: `Deploy hook answered ${res.status}` };
    } catch (e) {
      return { state: "failed", detail: String(e) };
    }
  }
  const hookFn = local();
  if (hookFn) {
    void hookFn();
    return { state: "started", detail: "local" };
  }
  return { state: "skipped", detail: "DEPLOY_HOOK_URL is not set" };
}
