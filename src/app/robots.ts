import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

export const dynamic = "force-static";

/** Open to search engines and AI assistants alike: the menu is meant to be found. */
export default function robots(): MetadataRoute.Robots {
  const ai = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot", "Bytespider", "Amazonbot", "meta-externalagent"];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] }, ...ai.map((userAgent) => ({ userAgent, allow: "/", disallow: ["/admin/", "/api/"] }))],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
