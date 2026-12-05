import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fish Factory | فيش فاكتوري",
    short_name: "Fish Factory",
    description: "Daily fresh seafood in Sulaymaniyah, Riyadh. Fish and more!",
    start_url: "/",
    display: "standalone",
    background_color: "#f3ede2",
    theme_color: "#0b2a33",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
