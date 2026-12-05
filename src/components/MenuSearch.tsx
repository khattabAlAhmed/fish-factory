import { Search } from "lucide-react";

/** Server-rendered search field; filtering lives in src/client/site.ts. */
export function MenuSearch({ label, hint, countTemplate }: { label: string; hint: string; countTemplate: string[] }) {
  return (
    <div role="search">
      <label className="search">
        <span className="sr-only">{label}</span>
        <Search aria-hidden="true" />
        <input
          type="search"
          placeholder={hint}
          autoComplete="off"
          enterKeyHint="search"
          data-menu-search
          data-one={countTemplate[0]}
          data-many={countTemplate[1]}
        />
      </label>
      <p className="search__count" aria-live="polite" data-menu-count />
    </div>
  );
}
