/**
 * "Built with love by" credit in the footer (src/components/BuiltWithLove.tsx).
 * Same configuration as the original React component: edit details, toggles and text here.
 */
export const CREDIT = {
  // --- Configuration Variables ---
  companyDetails: {
    name: { en: "Future Vision", ar: "فيوتشر فيجن" },
    website: "https://futurevisionye.com",
    websiteDisplay: "www.futurevisionye.com",
    email: "info@futurevisionye.com",
    phone: "+967777841140",
    whatsapp: "+967777841140",
    whatsappMessage: {
      en: "Hello Future Vision, I would like to inquire about your services.",
      ar: "مرحبا فيوتشر فيجن، أود الاستفسار عن خدماتكم.",
    },
  },
  // Visibility Toggles
  showConfig: { website: true, email: true, phone: true, whatsapp: true },
  // Text Resources (Inline Translations)
  text: {
    builtWith: { en: "Built with love by", ar: "صنع بكل فخر بواسطة" },
    copySuccess: { en: "Copied!", ar: "تم النسخ!" },
    websiteLabel: { en: "Website", ar: "الموقع" },
    emailLabel: { en: "Email", ar: "البريد" },
    phoneLabel: { en: "Phone", ar: "الهاتف" },
    whatsappLabel: { en: "WhatsApp", ar: "واتساب" },
    copy: { en: "Copy", ar: "نسخ" },
    details: { en: "contact details", ar: "بيانات التواصل" },
  },
  logo: { src: "/dev_logo.svg", width: 1088, height: 976 },
} as const;
