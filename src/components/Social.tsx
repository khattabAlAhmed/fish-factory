const P = { width: 24, height: 24, viewBox: "0 0 24 24", "aria-hidden": true, focusable: false } as const;

export const Instagram = () => (
  <svg {...P} fill="none" stroke="currentColor" strokeWidth="1.9">
    <rect x="3" y="3" width="18" height="18" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);
export const Facebook = () => (
  <svg {...P} fill="currentColor">
    <path d="M13.6 21v-7.6h2.6l.4-3.1h-3V8.4c0-.9.3-1.5 1.5-1.5h1.6V4.2a21 21 0 0 0-2.4-.1c-2.4 0-4 1.4-4 4.1v2.2H7.7v3.1h2.6V21z" />
  </svg>
);
/** Chat bubble with a handset: the conventional WhatsApp cue, drawn to match the set. */
export const WhatsApp = () => (
  <svg {...P} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
    <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" />
    <path
      fill="currentColor"
      stroke="none"
      d="M9.2 7.6c.3 0 .5 0 .7.5l.8 1.8c.1.3 0 .5-.1.7l-.6.7c-.1.2-.2.3 0 .6a6.6 6.6 0 0 0 3.1 2.7c.3.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .6-.2 1.3-.9 1.7-.6.4-1.5.5-2.4.2a9.6 9.6 0 0 1-5.6-5.4c-.4-1-.4-2 .2-2.8.2-.3.6-.7.6-.7z"
    />
  </svg>
);
export const XLogo = () => (
  <svg {...P} fill="currentColor">
    <path d="M17.2 3h3l-6.6 7.6L21.4 21h-6.1l-4.8-6.3L5 21H2l7.1-8.1L1.6 3h6.2l4.3 5.8zm-1 16.2h1.7L6.9 4.7H5.1z" />
  </svg>
);
