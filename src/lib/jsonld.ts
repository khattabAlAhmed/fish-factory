import { DICT } from "@/content/dict";
import type { Item, Locale } from "@/content/menu";
import { fillPrices, MENU, PRICE_RANGE } from "@/lib/menu";
import { BUSINESS, SITE_URL, localeUrl } from "@/content/site";
import { IMAGES, OFFERS } from "@/lib/cms";

const img = (n: string) => `${SITE_URL}/img/${n}-${IMAGES[n].w}.webp`;

const offer = (price: number, name?: string) => ({
  "@type": "Offer",
  ...(name ? { name } : {}),
  price: price.toFixed(2),
  priceCurrency: "SAR",
  availability: "https://schema.org/InStock",
});

function menuItem(i: Item, locale: Locale) {
  const m = DICT[locale].menu;
  return {
    "@type": "MenuItem",
    "@id": `${localeUrl(locale)}#dish-${i.id}`,
    name: i.name[locale],
    alternateName: i.name[locale === "ar" ? "en" : "ar"],
    ...(i.note || i.market ? { description: [i.note?.[locale], i.market ? m.market : null].filter(Boolean).join(". ") } : {}),
    ...(i.price != null ? { offers: offer(i.price) } : {}),
    ...(i.sizes ? { offers: i.sizes.map((s) => offer(s.price, s.label[locale])) } : {}),
    ...(i.kcal ? { nutrition: { "@type": "NutritionInformation", calories: `${i.kcal} calories` } } : {}),
  };
}

export function jsonLd(locale: Locale) {
  const t = DICT[locale];
  const url = localeUrl(locale);
  const rid = `${SITE_URL}/#restaurant`;
  const image = `${SITE_URL}/og/og-${locale}.jpg`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Restaurant", "LocalBusiness"],
        "@id": rid,
        name: BUSINESS.name[locale],
        alternateName: BUSINESS.name[locale === "ar" ? "en" : "ar"],
        slogan: BUSINESS.tagline[locale],
        description: t.meta.description,
        url: `${SITE_URL}/`,
        image: [image, img("grilled-fish"), img("mix-grill"), img("dynamite-shrimp")],
        logo: `${SITE_URL}/icon-512.png`,
        telephone: BUSINESS.phones[0].tel,
        servesCuisine: locale === "ar" ? ["مأكولات بحرية", "مأكولات عربية"] : ["Seafood", "Arabic", "Middle Eastern"],
        priceRange: `SAR ${PRICE_RANGE.min}–${PRICE_RANGE.max}`,
        currenciesAccepted: "SAR",
        address: {
          "@type": "PostalAddress",
          streetAddress: `${BUSINESS.street[locale]}, ${BUSINESS.district[locale]}`,
          addressLocality: BUSINESS.city[locale],
          addressRegion: locale === "ar" ? "منطقة الرياض" : "Riyadh Province",
          addressCountry: "SA",
        },
        areaServed: { "@type": "City", name: BUSINESS.city[locale] },
        hasMap: BUSINESS.maps,
        contactPoint: [
          ...BUSINESS.phones.map((p) => ({
          "@type": "ContactPoint",
          telephone: p.tel,
          contactType: "customer service",
          areaServed: "SA",
          availableLanguage: ["Arabic", "English"],
          })),
          {
            "@type": "ContactPoint",
            telephone: BUSINESS.phones[0].tel,
            url: BUSINESS.whatsapp,
            contactType: "orders (WhatsApp)",
            areaServed: "SA",
            availableLanguage: ["Arabic", "English"],
          },
        ],
        openingHoursSpecification: BUSINESS.hours.map((h) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: h.days.map((d) => `https://schema.org/${d}`),
          opens: h.opens,
          closes: h.closes,
        })),
        sameAs: Object.values(BUSINESS.social),
        hasMenu: { "@id": `${url}#menu` },
        ...(OFFERS.length
          ? {
              makesOffer: OFFERS.map((o) => ({
                "@type": "Offer",
                "@id": `${url}#offer-${o.id}`,
                url: `${url}#offer-${o.id}`,
                name: o.title[locale],
                ...(o.description[locale] ? { description: o.description[locale] } : {}),
                image: img(o.image),
                ...(o.price != null ? { price: o.price.toFixed(2), priceCurrency: "SAR" } : {}),
                ...(o.starts ? { validFrom: o.starts } : {}),
                ...(o.ends ? { validThrough: `${o.ends}T23:59:59+03:00` } : {}),
                availability: "https://schema.org/InStock",
                seller: { "@id": rid },
              })),
            }
          : {}),
        knowsLanguage: ["ar", "en"],
      },
      {
        "@type": "Menu",
        "@id": `${url}#menu`,
        name: `${BUSINESS.name[locale]}: ${t.nav.menu}`,
        inLanguage: locale,
        url: `${url}#menu`,
        hasMenuSection: MENU.map((c) => ({
          "@type": "MenuSection",
          name: c.title[locale],
          hasMenuItem: c.items.map((i) => menuItem(i, locale)),
        })),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: BUSINESS.name[locale],
        inLanguage: ["ar", "en"],
        publisher: { "@id": rid },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: t.meta.title,
        description: t.meta.description,
        inLanguage: locale,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": rid },
        primaryImageOfPage: { "@type": "ImageObject", url: image, width: 1200, height: 630 },
        dateModified: new Date().toISOString().slice(0, 10),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: locale,
        mainEntity: t.faq.items.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: fillPrices(f.a, locale) },
        })),
      },
    ],
  };
}
