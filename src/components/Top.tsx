import { ArrowDown, MoveHorizontal, Phone } from "lucide-react";
import { DICT, SIGNATURES } from "@/content/dict";
import type { Locale } from "@/content/menu";
import { ITEMS } from "@/lib/menu";
import { Money } from "./Sar";
import { AddButton } from "./Order";
import { BUSINESS, localePath } from "@/content/site";
import { Mark, RingBadge } from "./Brand";
import { OFFERS } from "@/lib/cms";
import { Photo } from "./Photo";
import { WhatsApp } from "./Social";
import { ThemeToggle } from "./ThemeToggle";

const other = (l: Locale): Locale => (l === "ar" ? "en" : "ar");
const PHOTO_CROPS = new Set(["dynamite-shrimp", "mix-grill", "lemon-mint"]);

export function Header({ locale }: { locale: Locale }) {
  const t = DICT[locale];
  const alt = other(locale);
  const links = [
    ...(OFFERS.length ? ([["#offers", t.nav.offers]] as const) : []),
    ["#signatures", t.nav.signatures],
    ["#catch", t.nav.catch],
    ["#menu", t.nav.menu],
    ["#story", t.nav.story],
    ["#visit", t.nav.visit],
  ] as const;
  return (
    <header className="hdr" data-hdr suppressHydrationWarning>
      <div className="wrap hdr__in">
        <a className="brand" href={localePath(locale)} aria-label={`${BUSINESS.name[locale]}, ${BUSINESS.tagline[locale]}`}>
          <Mark className="brand__mark" />
          <span className="brand__word" aria-hidden="true">
            {BUSINESS.name[locale]}
            <small>{BUSINESS.tagline[locale]}</small>
          </span>
        </a>
        <nav className="hdr__nav" aria-label={t.navLabel}>
          <ul>
            {links.map(([href, label]) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hdr__act">
          <a className="chip" href={localePath(alt)} hrefLang={alt} lang={alt} aria-label={t.switchLangLabel}>
            {t.switchLang}
          </a>
          <ThemeToggle label={t.theme} />
          <a className="btn btn--red btn--sm hdr__call" href={`tel:${BUSINESS.phones[0].tel}`} aria-label={`${t.callToOrder}: ${BUSINESS.phones[0].display}`}>
            <Phone aria-hidden="true" />
            <span>{t.callToOrder}</span>
          </a>
        </div>
      </div>
    </header>
  );
}

export function Hero({ locale }: { locale: Locale }) {
  const t = DICT[locale].hero;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">
            <span className="dot" aria-hidden="true" />
            {t.eyebrow}
          </p>
          <h1 id="hero-title" className="hero__title">
            <span>{t.line1}</span>
            <span>
              {t.line2a} <em>{t.line2b}</em>
            </span>
          </h1>
          <p className="hero__lead">{t.lead}</p>
          <div className="hero__cta">
            <a className="btn" href="#menu">
              {t.ctaMenu}
              <ArrowDown aria-hidden="true" />
            </a>
            <a className="btn btn--ghost" href={`tel:${BUSINESS.phones[0].tel}`}>
              <Phone aria-hidden="true" />
              <span dir="ltr">{t.ctaCall}</span>
            </a>
            <a className="btn btn--ghost btn--wa" href={BUSINESS.whatsapp} target="_blank" rel="noopener">
              <WhatsApp />
              {t.ctaWhatsapp}
            </a>
          </div>
        </div>

        <div className="hero__art">
          <div className="hero__sketch" aria-hidden="true" />
          <div className="porthole" aria-hidden="true" />
          <div className="hero__plate" data-plate>
            <Photo name="grilled-fish" alt={t.plateAlt} sizes="(min-width: 980px) 38rem, 88vw" priority />
          </div>
          <Photo name="shrimp-ice" alt="" className="hero__float hero__float--shrimp" sizes="(min-width: 980px) 12rem, 30vw" data-pop="" />
          <Photo name="lobster" alt="" className="hero__float hero__float--lobster" sizes="(min-width: 980px) 9rem, 22vw" data-pop="" />
          <div className="hero__badge" data-pop="">
            <RingBadge text={t.ring} />
          </div>
          <p className="ribbon" data-pop="">
            {t.ribbon}
          </p>
        </div>
      </div>
      <a className="hero__scroll" href="#signatures" aria-label={t.scroll}>
        <ArrowDown aria-hidden="true" />
      </a>
    </section>
  );
}

export function Marquee({ locale }: { locale: Locale }) {
  const a = DICT[locale].marquee;
  const b = DICT[other(locale)].marquee;
  const row = a.map((w, i) => (
    <span className="marquee__item" key={i}>
      {w} <small lang={other(locale)}>{b[i]}</small>
      <span className="marquee__star">✦</span>
    </span>
  ));
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row}
        {row}
      </div>
    </div>
  );
}

export function Price({ value, locale, className = "price" }: { value: number; locale: Locale; className?: string }) {
  return <Money value={value} locale={locale} className={className} />;
}

export function Signatures({ locale }: { locale: Locale }) {
  const t = DICT[locale].signatures;
  const m = DICT[locale].menu;
  const alt = other(locale);
  return (
    <section id="signatures" className="sig" aria-labelledby="sig-title">
      <div className="wrap sig__head">
        <p className="kicker kicker--sun">{t.kicker}</p>
        <h2 id="sig-title" className="h2" data-split>
          {t.title}
        </h2>
        <p className="lead" data-reveal>
          {t.lead}
        </p>
      </div>
      <div className="sig__stage">
        <div className="sig__viewport" tabIndex={0} role="region" aria-label={t.kicker}>
          <ol className="sig__track">
            {SIGNATURES.map((s, i) => {
              const item = ITEMS.get(s.id)!;
              const price = item.price ?? item.sizes?.[0].price;
              const photo = PHOTO_CROPS.has(s.image);
              return (
                <li className="card" key={s.id}>
                  <div className={`card__media${photo ? " card__media--photo" : ""}`}>
                    <span className="card__idx" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Photo name={s.image} alt={`${item.name[locale]}, ${BUSINESS.name[locale]}`} sizes="(min-width: 640px) 25rem, 72vw" />
                  </div>
                  <div className="card__body">
                    <span className="card__tag">{s.tag[locale]}</span>
                    <h3 className="card__title">{item.name[locale]}</h3>
                    <p className="card__alt" lang={alt}>
                      {item.name[alt]}
                    </p>
                    <p className="card__desc">{s.desc[locale]}</p>
                    <div className="card__price">
                      {item.sizes ? <span className="kcal">{t.from}</span> : null}
                      {price != null && <Price value={price} locale={locale} />}
                      {item.kcal ? (
                        <span className="kcal">
                          {item.kcal} {m.kcal}
                        </span>
                      ) : null}
                      {price != null ? (
                        <AddButton
                          id={item.id}
                          name={item.sizes ? `${item.name[locale]} · ${item.sizes[0].label[locale]}` : item.name[locale]}
                          price={price}
                          locale={locale}
                          className="add add--pill"
                        >
                          {DICT[locale].order.addShort}
                        </AddButton>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="wrap sig__foot" aria-hidden="true">
          <span className="sig__hint">
            <MoveHorizontal />
            {t.drag}
          </span>
          <span className="sig__progress">
            <span suppressHydrationWarning />
          </span>
        </div>
      </div>
    </section>
  );
}
