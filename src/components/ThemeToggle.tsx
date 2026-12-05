import { Moon, Sun } from "lucide-react";

/** Server-rendered; wired up by src/client/site.ts (aria-pressed reflects the theme). */
export function ThemeToggle({ label }: { label: string }) {
  return (
    <button type="button" className="chip theme-toggle" data-theme-toggle aria-label={label} suppressHydrationWarning>
      <Moon className="moon" aria-hidden="true" />
      <Sun className="sun" aria-hidden="true" />
    </button>
  );
}
