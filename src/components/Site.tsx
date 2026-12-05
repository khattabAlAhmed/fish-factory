import { DICT } from "@/content/dict";
import type { Locale } from "@/content/menu";
import { jsonLd } from "@/lib/jsonld";
import { Dock, Faq, Footer, Story, Visit } from "./Bottom";
import { Catch, Menu } from "./Middle";
import { Offers } from "./Offers";
import { OrderTray } from "./Order";
import { LobsterSprite } from "./Brand";
import { Header, Hero, Marquee, Signatures } from "./Top";

export function Site({ locale }: { locale: Locale }) {
  return (
    <>
      <a className="skip" href="#main">
        {DICT[locale].skip}
      </a>
      <LobsterSprite />
      <Header locale={locale} />
      <main id="main">
        <Hero locale={locale} />
        <Marquee locale={locale} />
        <Offers locale={locale} />
        <Signatures locale={locale} />
        <Catch locale={locale} />
        <Menu locale={locale} />
        <Story locale={locale} />
        <Faq locale={locale} />
        <Visit locale={locale} />
      </main>
      <Footer locale={locale} />
      <Dock locale={locale} />
      <OrderTray locale={locale} />
      <script type="module" src="/js/site.js" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(locale)).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
