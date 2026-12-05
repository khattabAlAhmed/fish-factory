import type { L, Locale } from "./menu";

/**
 * Business facts: from the printed menu, plus hours and WhatsApp confirmed by the owner.
 * TODO(owner): confirm the production domain and map coordinates.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://fishfactorysa.com").replace(/\/$/, "");

export const BUSINESS = {
  name: { ar: "فيش فاكتوري", en: "Fish Factory" } satisfies L,
  tagline: { ar: "سمك وأكثر!", en: "Fish and more!" } satisfies L,
  street: { ar: "شارع الأمير ممدوح، بجوار بنك الرياض", en: "Prince Mamdouh Street, beside Riyad Bank" } satisfies L,
  district: { ar: "السليمانية", en: "Sulaymaniyah" } satisfies L,
  city: { ar: "الرياض", en: "Riyadh" } satisfies L,
  country: "SA",
  phones: [
    { display: "055 122 0045", tel: "+966551220045", kind: { ar: "جوال", en: "Mobile" } as L },
    { display: "011 222 0045", tel: "+966112220045", kind: { ar: "هاتف", en: "Landline" } as L },
  ],
  whatsapp: "https://wa.me/966551220045",
  // Closing times are after midnight, i.e. on the following calendar day.
  hours: [
    {
      days: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
      opens: "12:30",
      closes: "02:00",
      label: { ar: "السبت – الأربعاء", en: "Saturday – Wednesday" } as L,
      time: { ar: "12:30 ظهراً – 2:00 فجراً", en: "12:30 pm – 2:00 am" } as L,
    },
    {
      days: ["Thursday", "Friday"],
      opens: "12:30",
      closes: "03:00",
      label: { ar: "الخميس والجمعة", en: "Thursday & Friday" } as L,
      time: { ar: "12:30 ظهراً – 3:00 فجراً", en: "12:30 pm – 3:00 am" } as L,
    },
  ],
  handle: "fishfactorysa",
  social: {
    instagram: "https://www.instagram.com/fishfactorysa",
    facebook: "https://www.facebook.com/fishfactorysa",
    x: "https://x.com/fishfactorysa",
  },
  maps: "https://www.google.com/maps/search/?api=1&query=Fish%20Factory%20Prince%20Mamdouh%20Street%20Sulaymaniyah%20Riyadh",
};

export const LOCALES: Locale[] = ["ar", "en"];
export const DEFAULT_LOCALE: Locale = "ar";
export const localePath = (l: Locale) => (l === "ar" ? "/" : "/en/");
export const localeUrl = (l: Locale) => `${SITE_URL}${localePath(l)}`;
