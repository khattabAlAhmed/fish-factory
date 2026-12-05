import type { Metadata, Viewport } from "next";
import { DICT } from "@/content/dict";
import type { Locale } from "@/content/menu";
import { BUSINESS, SITE_URL, localePath } from "@/content/site";

export function buildMetadata(locale: Locale): Metadata {
  const t = DICT[locale].meta;
  const og = { url: `/og/og-${locale}.jpg`, width: 1200, height: 630, alt: t.ogAlt, type: "image/jpeg" };
  return {
    metadataBase: new URL(SITE_URL),
    title: t.title,
    description: t.description,
    applicationName: BUSINESS.name[locale],
    keywords:
      locale === "ar"
        ? ["مطعم مأكولات بحرية", "مطعم سمك الرياض", "السليمانية", "هامور", "روبيان", "مكس جريل", "فيش فاكتوري"]
        : ["seafood restaurant Riyadh", "fish restaurant Sulaymaniyah", "Hammour", "Dynamite Shrimp", "Mix Grill", "Fish Factory"],
    alternates: {
      canonical: localePath(locale),
      languages: { ar: "/", en: "/en/", "x-default": "/" },
      types: { "text/plain": "/llms.txt" },
    },
    openGraph: {
      type: "website",
      url: localePath(locale),
      siteName: BUSINESS.name[locale],
      title: t.title,
      description: t.description,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_SA"],
      images: [og],
    },
    twitter: { card: "summary_large_image", site: `@${BUSINESS.handle}`, title: t.title, description: t.description, images: [og] },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "32x32" },
        { url: "/icon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/manifest.webmanifest",
    category: "restaurant",
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    other: { "geo.region": "SA-01", "geo.placename": locale === "ar" ? "الرياض" : "Riyadh" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3ede2" },
    { media: "(prefers-color-scheme: dark)", color: "#05161b" },
  ],
};

/** Runs before paint: applies the saved or system theme so there is no flash. */
export const THEME_SCRIPT = `(function(){var r=document.documentElement;r.classList.add('js');try{var t=localStorage.getItem('ff-theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;r.dataset.theme=d?'dark':'light'}catch(e){}})()`;
