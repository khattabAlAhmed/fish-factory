import { DICT, SIGNATURES } from "@/content/dict";
import { ITEM_COUNT, type Item } from "@/content/menu";
import { fillPrices, MENU } from "@/lib/menu";
import { BUSINESS, SITE_URL } from "@/content/site";
import { OFFERS } from "@/lib/cms";

const offers = () =>
  OFFERS.length
    ? `## Current offers\n\n${OFFERS.map(
        (o) =>
          `- ${o.title.en} (${o.title.ar})${o.price != null ? `: SAR ${o.price}` : ""}${o.oldPrice != null ? ` (was SAR ${o.oldPrice})` : ""}${o.ends ? `, until ${o.ends}` : ""}.${o.description.en ? ` ${o.description.en}` : ""}`
      ).join("\n")}\n\n`
    : "";

const price = (i: Item) =>
  i.market
    ? "market price (call for today's price)"
    : i.sizes
      ? i.sizes.map((s) => `${s.label.en} SAR ${s.price}`).join(" / ")
      : `SAR ${i.price}`;

const facts = () => {
  const en = DICT.en;
  return `> ${en.meta.description}

- Name: Fish Factory (Arabic: فيش فاكتوري). Tagline: "Fish and more!" (سمك وأكثر!)
- Type: seafood restaurant; also serves Levantine mezze, pasta, fresh juices and Arabic desserts
- Address: ${BUSINESS.street.en}, ${BUSINESS.district.en}, ${BUSINESS.city.en}, Saudi Arabia (${BUSINESS.street.ar}، ${BUSINESS.district.ar}، ${BUSINESS.city.ar})
- Phone: ${BUSINESS.phones.map((p) => `${p.display} (${p.tel}, ${p.kind.en.toLowerCase()})`).join("; ")}
- WhatsApp orders: ${BUSINESS.phones[0].display} (${BUSINESS.whatsapp})
- Opening hours (Riyadh time; closing is after midnight): ${BUSINESS.hours.map((h) => `${h.label.en} ${h.time.en}`).join("; ")}
- Social: @${BUSINESS.handle} on Instagram, Facebook and X
- Directions: ${BUSINESS.maps}
- Currency: Saudi riyal (SAR). Menu size: ${ITEM_COUNT} items in ${MENU.length} sections. Calories are listed per dish; adults need on average 2,000 calories a day.
- Whole fish (Hammour, Nagel, Sheri, Denis, Zubaidi, Tilapia, Sultan Ibrahim, Karos, Bouri) are sold at the day's market price, grilled or fried.`;
};

export function llmsTxt() {
  const sig = SIGNATURES.map((s) => {
    const i = MENU.flatMap((c) => c.items).find((x) => x.id === s.id)!;
    return `- ${i.name.en} (${i.name.ar}): ${price(i)}. ${s.desc.en}`;
  }).join("\n");
  return `# Fish Factory | فيش فاكتوري

${facts()}

## Pages

- [Home (Arabic)](${SITE_URL}/): العربية, the primary language
- [Home (English)](${SITE_URL}/en/): English version
- [Full menu as plain text](${SITE_URL}/llms-full.txt): every dish with Arabic and English names, prices in SAR and calories

${offers()}## Signature dishes

${sig}

## FAQ

${DICT.en.faq.items.map((f) => `- **${f.q}** ${fillPrices(f.a, "en")}`).join("\n")}
`;
}

export function llmsFullTxt() {
  const sections = MENU.map(
    (c) =>
      `## ${c.title.en} | ${c.title.ar}\n\n` +
      c.items
        .map(
          (i) =>
            `- ${i.name.en} | ${i.name.ar}: ${price(i)}${i.kcal ? `, ${i.kcal} kcal` : ""}${i.note ? `. ${i.note.en} (${i.note.ar})` : ""}${i.signature ? ". House signature" : ""}`
        )
        .join("\n")
  ).join("\n\n");
  return `# Fish Factory: full menu | فيش فاكتوري: القائمة كاملة

${facts()}

${offers()}${sections}

## Frequently asked questions

${DICT.en.faq.items.map((f, n) => `### ${f.q}\n${f.a}\n\n### ${DICT.ar.faq.items[n].q}\n${DICT.ar.faq.items[n].a}`).join("\n\n")}
`;
}
