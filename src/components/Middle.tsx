import { Phone } from "lucide-react";
import { DICT, MARKET_GLOSS } from "@/content/dict";
import type { Item, Locale } from "@/content/menu";
import { MENU } from "@/lib/menu";
import { BUSINESS } from "@/content/site";
import { MenuSearch } from "./MenuSearch";
import { Photo } from "./Photo";
import { Price } from "./Top";
import { AddButton } from "./Order";

const other = (l: Locale): Locale => (l === "ar" ? "en" : "ar");
const FISH = MENU.find((c) => c.id === "fish")!.items;
const BOTH_WAYS = new Set(["hammour", "nagel"]);

export function Catch({ locale }: { locale: Locale }) {
  const t = DICT[locale].catch;
  const alt = other(locale);
  const market = FISH.filter((i) => i.market);
  const fixed = FISH.filter((i) => !i.market);
  return (
    <section id="catch" className="catch" aria-labelledby="catch-title">
      <div className="wrap catch__grid">
        <div className="catch__intro">
          <p className="kicker">{t.kicker}</p>
          <h2 id="catch-title" className="h2" data-split>
            {t.title}
          </h2>
          <p className="lead" data-reveal>
            {t.lead}
          </p>
          <div className="catch__fish" aria-hidden="true">
            <Photo name="snapper" alt="" className="f1" sizes="(min-width: 1000px) 22rem, 55vw" data-speed="0.6" data-spin="4" />
            <Photo name="pomfret" alt="" className="f2" sizes="(min-width: 1000px) 15rem, 40vw" data-speed="1.1" data-spin="-8" />
            <Photo name="salmon-whole" alt="" className="f3" sizes="(min-width: 1000px) 24rem, 62vw" data-speed="0.3" data-spin="3" />
          </div>
        </div>

        <div className="board" data-reveal>
          <div className="board__head">
            <h3 className="board__title">{t.board}</h3>
            <span className="board__live">{t.today}</span>
          </div>
          <ul className="board__list">
            {market.map((f) => {
              const gloss = MARKET_GLOSS[f.id]?.[locale === "en" ? "en" : "ar"];
              const bare = (s: string) => s.replace(/\s+مشوي.*$/, "").replace(/, Grilled or Fried$/, "");
              const name = bare(f.name[locale]);
              const altName = bare(f.name[alt]);
              return (
                <li className="board__row" key={f.id}>
                  <p className="board__name">
                    {name}
                    <small lang={alt}>{altName}</small>
                    {gloss ? <small>· {gloss}</small> : null}
                  </p>
                  {BOTH_WAYS.has(f.id) ? (
                    <p className="board__meta">
                      <span>{t.grilled}</span>
                      <span>{t.fried}</span>
                    </p>
                  ) : null}
                  <p className="board__price">{t.today}</p>
                </li>
              );
            })}
          </ul>
          <ul className="board__fixed">
            {fixed.map((f) => (
              <li key={f.id}>
                <span className="board__fixed-label">{f.name[locale]}</span>
                {f.price != null ? <Price value={f.price} locale={locale} className="board__price board__price--fixed" /> : null}
              </li>
            ))}
          </ul>
          <div className="board__cta">
            <a className="btn btn--light" href={`tel:${BUSINESS.phones[0].tel}`}>
              <Phone aria-hidden="true" />
              {t.cta}
            </a>
            <p dir="ltr">
              {BUSINESS.phones[0].display} · {BUSINESS.phones[1].display}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ItemPrice({ item, locale }: { item: Item; locale: Locale }) {
  const m = DICT[locale].menu;
  const name = item.name[locale];
  const kcal = item.kcal ? (
    <span className="kcal">
      {item.kcal} {m.kcal}
    </span>
  ) : null;
  // Dishes with sizes: each size is its own "add" button.
  if (item.sizes)
    return (
      <div className="mitem__price mitem__price--sizes">
        <span className="mitem__sizes">
          {item.sizes.map((s, i) => (
            <AddButton key={s.label.en} id={item.id} size={i} name={`${name} · ${s.label[locale]}`} price={s.price} locale={locale} className="add add--size">
              <span>{s.label[locale]}</span>
              <Price value={s.price} locale={locale} className="mitem__size-price" />
            </AddButton>
          ))}
        </span>
        {kcal}
      </div>
    );
  return (
    <>
      <div className="mitem__price">
        {item.market ? <span className="mitem__market">{m.market}</span> : item.price != null ? <Price value={item.price} locale={locale} /> : null}
        {kcal}
      </div>
      <AddButton id={item.id} name={name} price={item.market ? null : item.price} locale={locale} />
    </>
  );
}

export function Menu({ locale }: { locale: Locale }) {
  const t = DICT[locale].menu;
  const alt = other(locale);
  return (
    <section id="menu" className="menu" aria-labelledby="menu-title">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker kicker--red">{t.kicker}</p>
          <h2 id="menu-title" className="h2" data-split>
            {t.title}
          </h2>
          <p className="lead" data-reveal>
            {t.lead}
          </p>
          <p className="menu__hint" data-reveal>
            <span className="add__plus" aria-hidden="true" />
            {DICT[locale].order.hint}
          </p>
        </div>

        <div className="menu__layout">
          <div className="menu__aside">
            <div className="menu__sticky">
              <MenuSearch label={t.search} hint={t.searchHint} countTemplate={t.results} />
              <nav className="menu__nav" aria-label={t.chapters}>
                <ol className="menu__index">
                  {MENU.map((c) => (
                    <li key={c.id}>
                      <a href={`#m-${c.id}`} data-index={`m-${c.id}`}>
                        {c.title[locale]}
                        <span>{c.items.length}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </div>

          <div className="menu__body">
            {MENU.map((c) => (
              <section className="mcat" id={`m-${c.id}`} key={c.id} aria-labelledby={`m-${c.id}-t`}>
                <div className="mcat__head">
                  {c.image ? <Photo name={c.image} alt="" className="mcat__img" sizes="6.5rem" data-speed="0.25" /> : null}
                  <h3 id={`m-${c.id}-t`} className="mcat__title">
                    {c.title[locale]}
                  </h3>
                  <span className="mcat__alt" lang={alt}>
                    {c.title[alt]}
                  </span>
                </div>
                <ul className="mcat__list">
                  {c.items.map((it) => (
                    <li
                      className="mitem"
                      key={it.id}
                      id={`dish-${it.id}`}
                    >
                      <p className="mitem__name">
                        {it.name[locale]}
                        {it.signature ? <span className="mitem__star">★ {t.signature}</span> : null}
                      </p>
                      <p className="mitem__alt" lang={alt}>
                        {it.name[alt]}
                      </p>
                      {it.note ? <p className="mitem__note">{it.note[locale]}</p> : null}
                      <ItemPrice item={it} locale={locale} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <p className="menu__none" data-menu-none hidden>
              {t.none}
            </p>
            <p className="menu__note">{DICT[locale].footer.calories}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
