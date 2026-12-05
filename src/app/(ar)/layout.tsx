import { buildMetadata, THEME_SCRIPT } from "@/lib/meta";
import "../globals.css";

export { viewport } from "@/lib/meta";
export const metadata = buildMetadata("ar");

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preload" href="/fonts/messiri-arabic.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/readex-arabic.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/readex-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
