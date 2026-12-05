import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { DICT } from "@/content/dict";
import type { Locale } from "@/content/menu";
import { BUSINESS } from "@/content/site";
import { WhatsApp } from "./Social";

/**
 * "Build your order": + buttons on dishes, and a tray that sends the order to WhatsApp.
 * Everything is rendered here; src/client/order.ts (loaded on the first tap) adds behaviour.
 * Each button carries what the tray needs: id, size, display name and current price.
 */
export function AddButton({
  id,
  size = 0,
  name,
  price,
  locale,
  className = "add",
  children,
}: {
  id: string;
  size?: number;
  name: string;
  price: number | null | undefined;
  locale: Locale;
  className?: string;
  children?: React.ReactNode;
}) {
  const t = DICT[locale].order;
  const priceLabel = price != null ? `${price} ${locale === "ar" ? "ريال" : "riyals"}` : t.market;
  return (
    <button
      type="button"
      className={className}
      data-add={id}
      data-size={size}
      data-name={name}
      data-price={price ?? ""}
      aria-label={`${t.add}: ${name}${locale === "ar" ? "، " : ", "}${priceLabel}`}
    >
      {children}
      <span className="add__plus" aria-hidden="true" />
    </button>
  );
}

export function OrderTray({ locale }: { locale: Locale }) {
  const t = DICT[locale].order;
  const strings = {
    added: t.added,
    removed: t.removed,
    increase: t.increase,
    decrease: t.decrease,
    remove: t.remove,
    market: t.market,
    each: t.each,
    greeting: t.greeting,
    total: t.total,
    marketLine: t.marketLine,
    notes: t.notes,
    currency: t.currency,
    sar: locale === "ar" ? "ريال سعودي" : "Saudi riyals",
  };
  return (
    <div className="order" data-order data-wa={BUSINESS.whatsapp} data-t={JSON.stringify(strings)} hidden>
      <button type="button" className="order__fab" data-order-open aria-haspopup="dialog" aria-controls="order-sheet">
        <ShoppingBag aria-hidden="true" />
        <span className="order__fab-label">{t.fab}</span>
        <span className="order__count" data-order-count>
          0
        </span>
        <span className="order__fab-total" data-order-fab-total />
      </button>

      <dialog className="order__sheet" id="order-sheet" aria-labelledby="order-title">
        <div className="order__head">
          <div>
            <h2 id="order-title">{t.title}</h2>
            <p>{t.lead}</p>
          </div>
          <button type="button" className="order__x" data-order-close aria-label={t.close}>
            <X aria-hidden="true" />
          </button>
        </div>
        <ul className="order__list" data-order-list role="list" />
        <p className="order__empty" data-order-empty hidden>
          {t.empty}
        </p>
        <div className="order__foot">
          <label className="order__label" htmlFor="order-note">
            {t.note}
          </label>
          <textarea id="order-note" className="order__note" data-order-note rows={2} maxLength={300} placeholder={t.notePlaceholder} />
          <p className="order__sum">
            <span>{t.subtotal}</span>
            <strong data-order-sum />
          </p>
          <p className="order__market" data-order-market hidden>
            {t.marketNote}
          </p>
          <a className="btn btn--wa order__send" data-order-send href={BUSINESS.whatsapp} target="_blank" rel="noopener">
            <WhatsApp />
            {t.send}
          </a>
          <button type="button" className="order__clear" data-order-clear>
            {t.clear}
          </button>
        </div>
      </dialog>

      {/* Row prototype, cloned by the order script. A hidden list, not <template>: React can't hydrate <template> children. */}
      <ul hidden data-order-row>
        <li className="order__item">
          <div className="order__info">
            <p className="order__name" data-f="name" />
            <p className="order__unit" data-f="unit" />
          </div>
          <div className="order__qty">
            <button type="button" className="order__step" data-act="dec">
              <Minus aria-hidden="true" />
            </button>
            <output data-f="qty" />
            <button type="button" className="order__step" data-act="inc">
              <Plus aria-hidden="true" />
            </button>
          </div>
          <p className="order__line" data-f="line" />
          <button type="button" className="order__del" data-act="del">
            <Trash2 aria-hidden="true" />
          </button>
        </li>
      </ul>
      <p className="sr-only" aria-live="polite" data-order-live />
    </div>
  );
}
