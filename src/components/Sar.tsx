import { Fragment } from "react";
import type { Locale } from "@/content/menu";
import { tokenPrice } from "@/lib/menu";

const LABEL: Record<Locale, string> = { ar: "ريال سعودي", en: "Saudi riyals" };

/**
 * The Saudi riyal sign (SAMA, 2025). No font ships it yet, so it is drawn by CSS (.sar)
 * from one inline mask (public/sar.svg) and takes the colour of the text around it.
 */
export function Sar({ locale }: { locale: Locale }) {
  return <span className="sar" role="img" aria-label={LABEL[locale]} />;
}

/** An amount with the riyal sign to its left, as SAMA's guidelines show it in both languages. */
export function Money({ value, locale, className = "money" }: { value: number; locale: Locale; className?: string }) {
  return (
    <span className={className}>
      {locale === "en" ? <Sar locale={locale} /> : null}
      <data value={value}>{value}</data>
      {locale === "ar" ? <Sar locale={locale} /> : null}
    </span>
  );
}

/** Copy with "{dish-id}" tokens, rendered with the dish's current price. */
export function PricedText({ text, locale }: { text: string; locale: Locale }) {
  const parts = text.split(/\{([a-z0-9-]+)\}/);
  return (
    <>
      {parts.map((p, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{p}</Fragment>;
        const v = tokenPrice(p);
        return v == null ? <Fragment key={i}>{`{${p}}`}</Fragment> : <Money key={i} value={v} locale={locale} />;
      })}
    </>
  );
}
