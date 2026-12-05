import type { Metadata } from "next";
import { Mark, LobsterSprite } from "@/components/Brand";
import { WhatsApp } from "@/components/Social";
import { MENU, type Locale } from "@/content/menu";
import { BUSINESS, localePath } from "@/content/site";
import { THEME_SCRIPT } from "@/lib/meta";
import "./globals.css";

/**
 * One 404 page for both languages (the site has two root layouts, so Next.js needs a
 * global one). Arabic by default; a line in <head> switches to English under /en/
 * before anything paints, so there's no flash of the wrong language.
 */
export const metadata: Metadata = {
  title: "404 · فيش فاكتوري · Fish Factory",
  description: "This page doesn't exist. Head back to the Fish Factory menu.",
  robots: { index: false, follow: true },
};

const LANG_SCRIPT = `(function(){var r=document.documentElement;if(/^\\/en(\\/|$)/.test(location.pathname)){r.lang='en';r.dir='ltr'}})()`;

const COPY = {
  ar: {
    kicker: "خطأ 404",
    title: "هذه الصفحة سبحت بعيداً.",
    lead: "ربما تغيّر الرابط أو كُتب بشكل خاطئ. لا تقلق، صيد اليوم ما زال طازجاً والمطبخ مفتوح.",
    asked: "الرابط المطلوب:",
    home: "العودة إلى الرئيسية",
    menu: "تصفح القائمة",
    wa: "اطلب عبر واتساب",
    jump: "أو اقفز مباشرة إلى:",
    other: "English",
  },
  en: {
    kicker: "Error 404",
    title: "This page swam away.",
    lead: "The link may have changed or been mistyped. Don't worry: today's catch is still fresh and the kitchen is open.",
    asked: "You asked for:",
    home: "Back to home",
    menu: "Browse the menu",
    wa: "Order on WhatsApp",
    jump: "Or jump straight to:",
    other: "العربية",
  },
} as const;

const CHAPTERS = MENU.filter((c) => c.image).slice(0, 8);

function Content({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const home = localePath(locale);
  const other: Locale = locale === "ar" ? "en" : "ar";
  return (
    <div className="nf__content" data-l={locale} lang={locale}>
      <div className="nf__bar">
        <a className="nf__brand" href={home}>
          <Mark className="nf__mark" />
          <span>{BUSINESS.name[locale]}</span>
        </a>
        <a className="nf__lang" href={localePath(other)} hrefLang={other} lang={other}>
          {t.other}
        </a>
      </div>

      <div className="nf__hero">
        <p className="nf__code" aria-hidden="true">
          <span>4</span>
          <svg className="nf__buoy" viewBox="0 0 200 200" focusable="false">
            <circle className="nf__rope" cx="100" cy="100" r="94" />
            <circle className="nf__ring" cx="100" cy="100" r="70" />
            <circle className="nf__bands" cx="100" cy="100" r="70" />
            <circle className="nf__shine" cx="100" cy="100" r="70" />
          </svg>
          <span>4</span>
        </p>
        <p className="kicker kicker--red">{t.kicker}</p>
        <h1 className="nf__title">{t.title}</h1>
        <p className="nf__lead">{t.lead}</p>
        <p className="nf__asked" data-nf-asked hidden suppressHydrationWarning>
          {t.asked} <code dir="ltr" data-nf-path suppressHydrationWarning>/</code>
        </p>
        <div className="nf__actions">
          <a className="btn btn--red" href={home}>
            {t.home}
          </a>
          <a className="btn btn--ghost" href={`${home}#menu`}>
            {t.menu}
          </a>
          <a className="btn btn--ghost btn--wa" href={BUSINESS.whatsapp} target="_blank" rel="noopener">
            <WhatsApp />
            {t.wa}
          </a>
        </div>
        <nav className="nf__jump" aria-label={t.jump}>
          <p>{t.jump}</p>
          <ul role="list">
            {CHAPTERS.map((c) => (
              <li key={c.id}>
                <a className="chip" href={`${home}#m-${c.id}`}>
                  {c.title[locale]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${THEME_SCRIPT};${LANG_SCRIPT}` }} />
      </head>
      <body className="nf-body" suppressHydrationWarning>
        <LobsterSprite />
        <main className="nf">
          <Content locale="ar" />
          <Content locale="en" />
          <div className="nf__sea" aria-hidden="true">
            <svg className="nf__fish nf__fish--a" viewBox="0 0 64 32" focusable="false">
              <path d="M2 16c10-12 30-14 44-4l14-9-4 13 4 13-14-9C32 30 12 28 2 16z" />
              <circle cx="14" cy="14" r="2" />
            </svg>
            <svg className="nf__fish nf__fish--b" viewBox="0 0 64 32" focusable="false">
              <path d="M2 16c10-12 30-14 44-4l14-9-4 13 4 13-14-9C32 30 12 28 2 16z" />
              <circle cx="14" cy="14" r="2" />
            </svg>
            <div className="nf__wave nf__wave--back" />
            <div className="nf__wave nf__wave--front" />
          </div>
        </main>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var p=location.pathname+location.search;try{p=decodeURI(p)}catch(e){}if(p.length>1){document.querySelectorAll('[data-nf-path]').forEach(function(c){c.textContent=p.length>80?p.slice(0,79)+'…':p});document.querySelectorAll('[data-nf-asked]').forEach(function(e){e.hidden=false})}})()`,
          }}
        />
      </body>
    </html>
  );
}
