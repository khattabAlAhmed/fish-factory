import { Check, Copy, ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";
import { CREDIT } from "@/content/credit";
import type { Locale } from "@/content/menu";

/**
 * "Built with love by" credit with the V-card that opens on hover or tap.
 * A server-rendered port of the original React/Tailwind component: same content, look
 * and motion, but with no React or Tailwind sent to the browser. Behaviour (open/close,
 * copy to clipboard) is in src/client/site.ts; styles are under "Built with love" in globals.css.
 */
export function BuiltWithLove({ locale }: { locale: Locale }) {
  const { companyDetails: c, showConfig: show, text, logo } = CREDIT;
  const t = (k: keyof typeof text) => text[k][locale];
  const name = c.name[locale];
  // wa.me expects digits only (no "+").
  const wa = `https://wa.me/${c.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(c.whatsappMessage[locale])}`;
  const copyButton = (field: "email" | "phone", value: string, label: string) => (
    <button type="button" className="bwl__copy" data-copy={value} aria-label={`${t("copy")}: ${label}`} data-field={field}>
      <Copy aria-hidden="true" className="bwl__copy-idle" />
      <Check aria-hidden="true" className="bwl__copy-done" />
    </button>
  );

  return (
    <div className="bwl" data-bwl data-copied-text={t("copySuccess")}>
      <span className="bwl__by">{t("builtWith")}</span>
      <button type="button" className="bwl__trigger" aria-expanded="false" aria-controls="bwl-card" aria-label={`${name}: ${t("details")}`}>
        <span className="bwl__glow" aria-hidden="true" />
        <img src={logo.src} width={logo.width} height={logo.height} alt="" loading="lazy" decoding="async" />
      </button>

      <div className="bwl__card" id="bwl-card" role="group" aria-label={name}>
        <div className="bwl__panel">
          <div className="bwl__v" aria-hidden="true" />
          <div className="bwl__content">
            <div className="bwl__head">
              <img src={logo.src} width={logo.width} height={logo.height} alt={`${c.name.en} logo`} loading="lazy" decoding="async" />
              <p className="bwl__name">{name}</p>
            </div>
            <ul className="bwl__list" role="list">
              {show.website ? (
                <li>
                  <a className="bwl__row" href={`${c.website}/${locale}`} target="_blank" rel="noopener noreferrer">
                    <span className="bwl__icon" aria-hidden="true">
                      <ExternalLink />
                    </span>
                    <span className="bwl__text">
                      <span className="bwl__label">{t("websiteLabel")}</span>
                      <span className="bwl__value" dir="ltr">
                        {c.websiteDisplay}
                      </span>
                    </span>
                  </a>
                </li>
              ) : null}
              {show.email ? (
                <li className="bwl__row">
                  <span className="bwl__icon" aria-hidden="true">
                    <Mail />
                  </span>
                  <span className="bwl__text">
                    <span className="bwl__label">{t("emailLabel")}</span>
                    <a className="bwl__value" href={`mailto:${c.email}`} dir="ltr">
                      {c.email}
                    </a>
                  </span>
                  {copyButton("email", c.email, t("emailLabel"))}
                </li>
              ) : null}
              {show.phone ? (
                <li className="bwl__row">
                  <span className="bwl__icon" aria-hidden="true">
                    <Phone />
                  </span>
                  <span className="bwl__text">
                    <span className="bwl__label">{t("phoneLabel")}</span>
                    <a className="bwl__value" href={`tel:${c.phone}`} dir="ltr">
                      {c.phone}
                    </a>
                  </span>
                  {copyButton("phone", c.phone, t("phoneLabel"))}
                </li>
              ) : null}
              {show.whatsapp ? (
                <li>
                  <a className="bwl__wa" href={wa} target="_blank" rel="noopener noreferrer">
                    <MessageCircle aria-hidden="true" />
                    <span>{t("whatsappLabel")}</span>
                  </a>
                </li>
              ) : null}
            </ul>
            <p className="sr-only" aria-live="polite" data-bwl-status />
          </div>
        </div>
      </div>
    </div>
  );
}
