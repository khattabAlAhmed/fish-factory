import { LOBSTER_PATH, LOBSTER_VIEWBOX } from "@/generated/lobster";

/** Inline once per page; every lobster below references it with <use>. */
export function LobsterSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <symbol id="lobster" viewBox={LOBSTER_VIEWBOX}>
        <path d={LOBSTER_PATH} />
      </symbol>
    </svg>
  );
}

/** Compact badge mark: charcoal disc, white ring, red lobster (traced from the logo). */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="50" fill="#211f1f" />
      <circle cx="50" cy="50" r="43" fill="none" stroke="#fff" strokeWidth="1.8" />
      <use href="#lobster" x="13" y="30" width="74" height="40" fill="#e3262e" />
    </svg>
  );
}

/** Full badge with rotating circular text, echoing the menu-cover roundel. */
export function RingBadge({ text, className }: { text: string; className?: string }) {
  return (
    <svg className={`ring ${className ?? ""}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <path id="ring-path" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
      </defs>
      <circle cx="100" cy="100" r="98" fill="#211f1f" />
      <g className="ring__text">
        <text>
          <textPath href="#ring-path" textLength="488" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </g>
      <circle cx="100" cy="100" r="62" fill="none" stroke="#fff" strokeWidth="1.6" />
      <use href="#lobster" x="52" y="74" width="96" height="52" fill="#e3262e" />
    </svg>
  );
}
