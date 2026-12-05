import { ArrowUp, ArrowUpRight, BookOpen, Fish, Flame, Navigation, Phone, Plus, Sparkles, Users } from "lucide-react";
import { DICT } from "@/content/dict";
import { COLD_DRINK_COUNT, ITEM_COUNT, MARKET_COUNT, type Locale } from "@/content/menu";
import { BUSINESS, localePath } from "@/content/site";
import { Mark } from "./Brand";
import { BuiltWithLove } from "./BuiltWithLove";
import { PricedText } from "./Sar";
import { Photo } from "./Photo";
import { Facebook, Instagram, WhatsApp, XLogo } from "./Social";

const other = (l: Locale): Locale => (l === "ar" ? "en" : "ar");
const ICONS = { fish: Fish, flame: Flame, users: Users, sparkles: Sparkles } as const;

export function Story({ locale }: { locale: Locale }) {
  const t = DICT[locale].story;
  const stats = [
    [ITEM_COUNT, t.stats.dishes],
    [MARKET_COUNT, t.stats.market],
    [COLD_DRINK_COUNT, t.stats.drinks],
  ] as const;
  return (
    <section id="story" className="story" aria-labelledby="story-title">
      <div className="wrap story__grid">
        <div className="story__copy">
          <p className="kicker kicker--sun">{t.kicker}</p>
          <h2 id="story-title" className="h2" data-split>
            {t.title}
          </h2>
          <p className="lead" data-reveal>
            {t.lead}
          </p>
          <dl className="stats" data-reveal>
            {stats.map(([n, label]) => (
              <div key={label}>
                <dt className="stat__label">{label}</dt>
                <dd className="stat__num" data-count={n}>
                  {n}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="table" aria-hidden="true">
          <Photo name="fig-salad" alt="" className="t1" sizes="(min-width: 1000px) 18rem, 50vw" data-speed="0.8" data-spin="10" />
          <Photo name="stuffed-peppers" alt="" className="t2" sizes="(min-width: 1000px) 16rem, 46vw" data-speed="0.4" data-spin="-12" />
          <Photo name="whole-fried-fish" alt="" className="t3" sizes="(min-width: 1000px) 22rem, 62vw" data-speed="0.2" data-spin="6" />
          <Photo name="hummus" alt="" className="t4" sizes="(min-width: 1000px) 14rem, 40vw" data-speed="0.9" data-spin="-8" />
          <Photo name="fresh-shrimp" alt="" className="t5" sizes="(min-width: 1000px) 15rem, 42vw" data-speed="0.6" data-spin="9" />
        </div>
      </div>
      <ul className="wrap pillars">
        {t.pillars.map((p) => {
          const Icon = ICONS[p.icon as keyof typeof ICONS];
          return (
            <li className="pillar" key={p.title} data-reveal>
              <span className="pillar__icon" aria-hidden="true">
                <Icon />
              </span>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Faq({ locale }: { locale: Locale }) {
  const t = DICT[locale].faq;
  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <div className="section-head">
          <p className="kicker">{t.kicker}</p>
          <h2 id="faq-title" className="h2" data-split>
            {t.title}
          </h2>
        </div>
        <div className="faq__list">
          {t.items.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                {f.q}
                <Plus aria-hidden="true" />
              </summary>
              <p>
                <PricedText text={f.a} locale={locale} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function MapArt({ locale }: { locale: Locale }) {
  const street = locale === "ar" ? "شارع الأمير ممدوح" : "PRINCE MAMDOUH ST";
  const blocks: string[] = [];
  for (let x = -40; x < 640; x += 54) blocks.push(`M${x} 0 L${x + 70} 480`);
  for (let y = -60; y < 560; y += 48) blocks.push(`M0 ${y} L600 ${y - 90}`);
  return (
    <svg className="map__art" viewBox="0 0 600 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="600" height="480" fill="none" />
      <path d={blocks.join(" ")} stroke="rgb(255 255 255 / 0.07)" strokeWidth="9" fill="none" />
      <path d={blocks.join(" ")} stroke="rgb(255 255 255 / 0.05)" strokeWidth="1" fill="none" />
      <path d="M380 40 q60 -10 110 30 q30 60 -20 90 q-70 20 -100 -30 q-20 -50 10 -90z" fill="rgb(110 168 90 / 0.28)" />
      <path d="M60 360 q50 -30 100 0 q20 50 -30 70 q-60 10 -80 -25z" fill="rgb(110 168 90 / 0.22)" />
      <path d="M170 0 L250 480" stroke="rgb(255 255 255 / 0.16)" strokeWidth="14" fill="none" />
      <path id="mamdouh" d="M-20 304 L620 136" stroke="#f2ae14" strokeWidth="16" strokeLinecap="round" fill="none" opacity="0.92" />
      <text fill="#1a1200" fontSize="11" fontWeight="700" letterSpacing={locale === "ar" ? 0 : 2} dy="4">
        <textPath href="#mamdouh" startOffset="66%" textAnchor="middle">
          {street}
        </textPath>
      </text>
    </svg>
  );
}

export function Visit({ locale }: { locale: Locale }) {
  const t = DICT[locale].visit;
  const s = DICT[locale].social;
  const addr = `${BUSINESS.street[locale]}، ${BUSINESS.district[locale]}، ${BUSINESS.city[locale]}`.replace(
    /،/g,
    locale === "ar" ? "،" : ","
  );
  return (
    <section id="visit" className="visit" aria-labelledby="visit-title">
      <div className="wrap">
        <div className="visit__card" data-reveal>
          <div className="visit__info">
            <p className="kicker">{t.kicker}</p>
            <h2 id="visit-title" className="h2">
              {t.title}
            </h2>
            <dl>
              <div>
                <dt>{t.address}</dt>
                <dd>
                  <address style={{ fontStyle: "normal" }}>{addr}</address>
                </dd>
              </div>
              <div>
                <dt>{t.order}</dt>
                <dd className="phones">
                  {BUSINESS.phones.map((p) => (
                    <a key={p.tel} href={`tel:${p.tel}`} aria-label={`${p.kind[locale]}: ${p.display}`}>
                      {p.display}
                    </a>
                  ))}
                </dd>
              </div>
              <div className="hours">
                <dt>{t.hours}</dt>
                <dd>
                  <ul>
                    {BUSINESS.hours.map((h) => (
                      <li key={h.opens + h.closes}>
                        <span>{h.label[locale]}</span>
                        <time dir={locale === "en" ? "ltr" : undefined}>{h.time[locale]}</time>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
            <div className="hero__cta" style={{ marginTop: 0 }}>
              <a className="btn" href={BUSINESS.maps} target="_blank" rel="noopener">
                <Navigation aria-hidden="true" />
                {t.directions}
              </a>
              <a className="btn btn--ghost btn--wa" href={BUSINESS.whatsapp} target="_blank" rel="noopener">
                <WhatsApp />
                {t.whatsapp}
              </a>
            </div>
            <div>
              <p className="visit__follow" style={{ marginBottom: "0.75rem", opacity: 0.8 }}>
                {t.follow} <span dir="ltr">@{BUSINESS.handle}</span>
              </p>
              <div className="visit__social">
                <a href={BUSINESS.social.instagram} target="_blank" rel="noopener me" aria-label={s.instagram}>
                  <Instagram />
                </a>
                <a href={BUSINESS.social.facebook} target="_blank" rel="noopener me" aria-label={s.facebook}>
                  <Facebook />
                </a>
                <a href={BUSINESS.social.x} target="_blank" rel="noopener me" aria-label={s.x}>
                  <XLogo />
                </a>
              </div>
            </div>
          </div>
          <a className="map" href={BUSINESS.maps} target="_blank" rel="noopener" aria-label={`${t.directions}: ${t.mapLabel}`}>
            <MapArt locale={locale} />
            <span className="map__pin">
              <Mark />
            </span>
            <span className="map__label">
              {BUSINESS.name[locale]} <ArrowUpRight aria-hidden="true" style={{ display: "inline", width: "1em", verticalAlign: "-0.15em" }} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer({ locale }: { locale: Locale }) {
  const t = DICT[locale];
  const alt = other(locale);
  return (
    <footer className="ftr">
      <div className="wrap">
        <p className="ftr__word">
          {locale === "en" ? (
            <>
              Fish <em>Factory</em>
            </>
          ) : (
            <>
              فيش <em>فاكتوري</em>
            </>
          )}
        </p>
        <div className="ftr__row">
          <p>
            © 2026 {BUSINESS.name[locale]}. {t.footer.rights} {t.footer.calories}
          </p>
          <nav className="ftr__links" aria-label={t.navLabel}>
            <a href="#menu">{t.nav.menu}</a>
            <a href="#faq">{t.faq.kicker}</a>
            <a href={localePath(alt)} hrefLang={alt} lang={alt}>
              {t.switchLang}
            </a>
            <a href="#top">
              {t.footer.top} <ArrowUp aria-hidden="true" style={{ display: "inline", width: "1em", marginInlineStart: "0.3em" }} />
            </a>
          </nav>
        </div>
        <div className="ftr__credit">
          <BuiltWithLove locale={locale} />
        </div>
      </div>
    </footer>
  );
}

export function Dock({ locale }: { locale: Locale }) {
  const t = DICT[locale].dock;
  return (
    <nav className="dock" aria-label={t.menu}>
      <a href={`tel:${BUSINESS.phones[0].tel}`}>
        <Phone aria-hidden="true" />
        {t.call}
      </a>
      <a href={BUSINESS.whatsapp} target="_blank" rel="noopener">
        <WhatsApp />
        {t.whatsapp}
      </a>
      <a href="#menu">
        <BookOpen aria-hidden="true" />
        {t.menu}
      </a>
      <a href={BUSINESS.maps} target="_blank" rel="noopener">
        <Navigation aria-hidden="true" />
        {t.directions}
      </a>
    </nav>
  );
}
