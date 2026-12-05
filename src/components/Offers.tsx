import { CalendarClock } from "lucide-react";
import { DICT } from "@/content/dict";
import type { Locale } from "@/content/menu";
import { BUSINESS } from "@/content/site";
import { IMAGES, OFFERS } from "@/lib/cms";
import { Photo } from "./Photo";
import { Money } from "./Sar";
import { AddButton } from "./Order";
import { WhatsApp } from "./Social";

const dateFmt = (locale: Locale) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

/** Offers managed in the CMS (/admin). Renders nothing when no offer is live. */
export function Offers({ locale }: { locale: Locale }) {
  if (!OFFERS.length) return null;
  const t = DICT[locale].offers;
  const fmt = dateFmt(locale);
  return (
    <section id="offers" className="offers" aria-labelledby="offers-title" data-offers>
      <div className="wrap">
        <div className="section-head offers__head">
          <p className="kicker kicker--red">{t.kicker}</p>
          <h2 id="offers-title" className="h2" data-split>
            {t.title}
          </h2>
          <p className="lead" data-reveal>
            {t.lead}
          </p>
        </div>
        <ul className={`offers__list${OFFERS.length === 1 ? " offers__list--one" : ""}`} role="list">
          {OFFERS.map((o) => {
            const title = o.title[locale];
            const wa = `${BUSINESS.whatsapp}?text=${encodeURIComponent(t.message.replace("{title}", title))}`;
            return (
              <li key={o.id} className="offer" id={`offer-${o.id}`} data-ends={o.ends ?? undefined} data-reveal>
                <article aria-labelledby={`offer-${o.id}-t`}>
                  <div className="offer__media">
                    <Photo
                      name={o.image}
                      alt=""
                      sizes={OFFERS.length === 1 ? "(min-width: 760px) 34rem, 92vw" : "(min-width: 760px) 26rem, 92vw"}
                      className={IMAGES[o.image].alpha ? "offer__photo" : "offer__photo offer__photo--cover"}
                    />
                    {o.badge[locale] ? <span className="offer__badge">{o.badge[locale]}</span> : null}
                  </div>
                  <div className="offer__body">
                    <h3 className="offer__title" id={`offer-${o.id}-t`}>
                      {title}
                    </h3>
                    {o.description[locale] ? <p className="offer__desc">{o.description[locale]}</p> : null}
                    <div className="offer__meta">
                      {o.price != null ? (
                        <p className="offer__price">
                          <Money value={o.price} locale={locale} />
                          {o.oldPrice != null ? (
                            <s>
                              <span className="sr-only">{t.was} </span>
                              <Money value={o.oldPrice} locale={locale} />
                            </s>
                          ) : null}
                        </p>
                      ) : null}
                      {o.ends ? (
                        <p className="offer__until">
                          <CalendarClock aria-hidden="true" />
                          <time dateTime={o.ends}>{t.until.replace("{date}", fmt.format(new Date(`${o.ends}T00:00:00Z`)))}</time>
                        </p>
                      ) : null}
                    </div>
                    <div className="offer__actions">
                      <a className="btn btn--wa offer__cta" href={wa} target="_blank" rel="noopener">
                        <WhatsApp />
                        {t.order}
                      </a>
                      {o.price != null ? (
                        <AddButton id={`offer-${o.id}`} name={title} price={o.price} locale={locale} className="add add--pill add--ghost">
                          {DICT[locale].order.add}
                        </AddButton>
                      ) : null}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
