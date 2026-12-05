# Fish Factory · فيش فاكتوري

Bilingual (Arabic first, English) landing page for Fish Factory, a seafood restaurant on Prince Mamdouh Street, Sulaymaniyah, Riyadh. The full printed menu is on the page: 12 chapters, 90 dishes, prices and calories.

- `/` Arabic, right to left (default)
- `/en/` English

Light and dark themes follow the system setting and can be switched in the header.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router), static export (`out/`) |
| Motion | GSAP 3 (ScrollTrigger, SplitText), loaded lazily |
| Icons | lucide-react, rendered on the server to inline SVG |
| Images | sharp: responsive AVIF and WebP from `assets/photos` |
| Fonts | Fraunces, El Messiri, Readex Pro: subset and instanced to WOFF2 |

### How the page stays fast

1. **No client framework at runtime.** Every component is a server component. `scripts/postbuild.mjs` strips the React runtime and RSC payload from the exported HTML; the build fails if any reference is left behind.
2. **Behaviour in about 5 KB.** `src/client/site.ts` handles the header, theme toggle, menu search and chapter scroll-spy. It is bundled by esbuild into `public/js/site.js`.
3. **Motion arrives last.** The GSAP chunk (`src/client/motion.ts`) is imported after `load` plus idle time. The hero intro is plain CSS, so it plays at first paint. Setup runs in short phases that yield to the main thread. Nothing runs when the visitor prefers reduced motion.
4. **Decoration waits.** The wood textures and the engraved sketch ring are applied after the page settles. The story table's wood loads when it scrolls near.
5. **Skipped work below the fold.** The catch, menu, story, FAQ and visit sections use `content-visibility: auto` with measured placeholder heights. The mobile gallery does too.
6. **Small fonts.** `scripts/fonts.py` pins the variable axes the design uses and keeps only the needed scripts. Each file is 16 to 40 KB, and each locale preloads only its own.

### SEO and AI readiness

- JSON-LD `@graph`: `Restaurant`, the full `Menu` (every dish as a `MenuItem` with an `Offer` in SAR and calories), `WebSite`, `WebPage` and `FAQPage`.
- `hreflang` alternates, canonical URLs, Open Graph and Twitter cards, with a rendered OG image per language.
- `robots.txt` explicitly allows AI crawlers. `sitemap.xml` lists both languages with alternates.
- `/llms.txt` gives a short brief and `/llms-full.txt` the whole menu as plain text, for assistants and agents. They're linked from `robots.txt` and the page `<head>`, not from the footer, because they're for machines.

### Ordering on WhatsApp

Every dish, size, signature and priced offer has a **+** button. Tapping it adds the dish to an order tray:

- A floating **Your order** button appears with the item count and the running total. It's a full-width bar on phones.
- It opens a sheet (a side panel on desktop, a bottom sheet on phones) where guests change quantities, remove dishes and add a note (e.g. "no onions, pickup at 9").
- **Send on WhatsApp** opens a chat with the restaurant, with the order already typed out:

  ```
  Hello Fish Factory, I'd like to order:
  • 3 × Hummus — SAR 45
  • 1 × Hammour, Grilled or Fried — market price
  Estimated total: SAR 45 + market price
  Notes: no onions, pickup at 9
  ```

- The order is kept in the browser for three days, survives reloads, follows a switch between Arabic and English, and syncs across tabs.
- Dish names and prices are read from the page itself, so they always match the current language and the prices published from the CMS. Market-price dishes are listed as "market price" and left out of the estimated total.
- The tray script (`src/client/order.ts`, about 5 KB) loads on the first tap of a **+**, or at idle when a saved order exists, so it doesn't slow the first load. Changes are announced to screen readers, and the sheet is a native `<dialog>` with focus returned on close.

### Prices and the riyal sign

- Prices show the **Saudi riyal sign** introduced by SAMA in 2025 instead of the word "ريال". The glyph is `public/sar.svg`, from the OFL-1.1 package [`@emran-alhaddad/saudi-riyal-font`](https://www.npmjs.com/package/@emran-alhaddad/saudi-riyal-font). It's drawn as a CSS mask (`.sar`), so it takes the text colour in both themes and in high-contrast mode, and it's read aloud as "Saudi riyals".
- Following SAMA's guidance, the sign sits to the left of the amount in both languages.
- Plain-text outputs (the WhatsApp message, JSON-LD, llms files) use "ر.س" / "SAR", since most fonts and apps can't show the new sign yet.

### 404 page

`src/app/global-not-found.tsx` is one 404 page for both languages (the site has two root layouts, so Next.js needs a global one). It switches to English under `/en/` before the first paint, shows the address that was asked for, and offers the home page, the menu, WhatsApp and quick links to menu chapters. It's `noindex`, has light and dark themes, and its animation stops when reduced motion is preferred. Static hosts (Vercel, `serve`) use `out/404.html` automatically.

## Scripts

```bash
npm install
npm run dev        # development server
npm run build      # client bundle → CMS content → next build → strip runtime (output in out/)
npm start          # serve out/ on :3000
npm run cms        # the site plus the CMS locally: http://localhost:3000/admin/ (password fishfactory-dev)
npm run lint       # type check
```

Preview the offers section with demo content: `CMS_SEED=content/cms.sample.json npm run build`.

Asset pipelines (outputs are committed; run them only when sources change):

```bash
npm run assets     # assets/photos/*.png → public/img (AVIF/WebP), icons, manifest
npm run og         # renders public/og/og-{en,ar}.jpg with Playwright
python3 scripts/fonts.py <dir-with-source-ttfs>   # needs fontTools + brotli
```

`scripts/fonts.py` expects the variable TTFs from [google/fonts](https://github.com/google/fonts), saved in one folder as `Fraunces.ttf`, `Fraunces-Italic.ttf`, `ReadexPro.ttf` and `ElMessiri.ttf`. It reads the page copy to decide which characters to keep, so re-run it after changing text in a new script or symbol.

## CMS (offers and prices)

A small CMS at `/admin/` manages the **Offers** section and **menu prices**. It is bilingual and works in light and dark.

**Offers**


- Each offer has a title, sticker and description in Arabic and English. Price and old price are optional.
- Start and end dates are optional and use Riyadh time.
- The photo is either one of the menu photos or an upload. Uploads are resized in the browser before sending.
- In the admin you can reorder, hide, edit and delete offers.

**Menu prices**

- The **Menu prices** tab lists every dish with a fixed price (market-price dishes are left out). Search works in Arabic and English, and **Changed only** shows what differs from the printed menu.
- Each field shows the printed price as a hint. Leave it empty to use the printed price; the reset button and **Reset all** go back to it.
- A new price updates the menu, signatures, order tray, WhatsApp message, FAQ answers (prices there are tokens like `{lobster}` in `src/content/dict.ts`), JSON-LD and llms files together.

Every edit, offer or price, goes into a draft, and nothing changes on the site until you press **Publish changes**.

### How it works

```
/admin/ (static page) ──► /api/* (Vercel Functions) ──► Vercel Blob (private store)
                                   │                          cms/content.json
                                   │                          cms/history/<time>.json   ← every publish
                                   │                          cms/uploads/<photo>
                                   └──► Deploy Hook ──► npm run build
                                                          └─ scripts/pull-content.ts reads the Blob,
                                                             turns uploads into AVIF/WebP, keeps offers
                                                             live today → static HTML + JSON-LD + llms.txt
```

- **The public site stays fully static.** Offers are baked into the HTML at build time, which keeps Lighthouse scores, SEO and AI-readability unchanged. With no live offers, the section and its nav link aren't rendered at all.
- **Publishing rebuilds the site** through a Vercel Deploy Hook. Changes appear in about 1–2 minutes.
- **Dates take care of themselves.** A daily cron (`vercel.json`, 00:05 Riyadh time) rebuilds the site, so scheduled offers appear and ended ones disappear. Between rebuilds, the page also hides any offer whose end date has passed.
- **Safe edits.** Saves use the stored file's ETag, so two people editing at once can't overwrite each other: the second one is asked to reload. Every publish also keeps a copy in `cms/history/`.
- **Security.**
  - One shared password (`CMS_PASSWORD`).
  - The session is an HMAC-signed cookie (`HttpOnly`, `Secure`, `SameSite=Strict`, valid 12 hours).
  - Changes must come from the same origin, and failed sign-ins are slowed down.
  - The Blob store is private.
  - `/admin/` and `/api/` are `noindex`, blocked in `robots.txt`, and the admin has a strict CSP.

| Path | What |
|---|---|
| `api/` | Functions: `auth` (sign in/out), `content` (read/publish), `upload` (photos), `rebuild` (cron + "Rebuild now") |
| `src/cms/` | Shared content schema and validation, store (Blob or local folder), session, deploy hook |
| `src/admin/` | The admin app (vanilla TypeScript, no framework), bundled to `public/js/admin.*` |
| `public/admin/index.html` | Admin page shell |
| `scripts/pull-content.ts` | Build step: CMS content → `src/generated/cms.json` and `public/img/cms-*` |
| `scripts/dev-cms.ts` | Local server for `npm run cms`, stores content in `.cms/` |
| `src/cms/dishes.ts` | Which dishes have editable prices, and how many sizes each has |
| `content/cms.json` | Seed used when no Blob store is connected (empty) |
| `src/components/Offers.tsx` | The Offers section on the site |

### Set it up on Vercel (one time)

1. **Push the project to GitHub** (or GitLab/Bitbucket) and **import it in Vercel**: *Add New → Project*. `vercel.json` already sets the build command and output folder, so keep the detected settings.
2. **Create the Blob store**:
   - Go to the project's **Storage** tab, choose **Create → Blob**, and pick **Private** access.
   - Connect it to the project (Production and Preview). This adds `BLOB_READ_WRITE_TOKEN` automatically.
3. **Create a Deploy Hook**: *Project → Settings → Git → Deploy Hooks*. Name it `cms` and use branch `main`. Copy the URL.
4. **Add the environment variables** under *Project → Settings → Environment Variables* (Production):

   | Variable | Value |
   |---|---|
   | `CMS_PASSWORD` | The admin password, at least 10 characters |
   | `CMS_SECRET` | A random string of at least 32 characters, used to sign sessions. For example the output of `openssl rand -hex 32` |
   | `DEPLOY_HOOK_URL` | The Deploy Hook URL from step 3 |
   | `CRON_SECRET` | Another random string, at least 16 characters. Vercel sends it with the daily cron call |
   | `NEXT_PUBLIC_SITE_URL` | The real domain once you have it, e.g. `https://fishfactory.sa` |

5. **Redeploy**: *Deployments → ⋯ → Redeploy*. Then open `https://<your-domain>/admin/`, sign in, add an offer and press **Publish changes**.

Keep `CMS_PASSWORD`, `CMS_SECRET`, `CRON_SECRET` and the Deploy Hook URL private. Anyone with the hook URL can trigger builds.

**Plans and limits.**
- Vercel's free Hobby plan is for personal, non-commercial use. A restaurant's website counts as commercial, so plan on **Pro** for production.
- On Hobby, Blob includes 1 GB of storage and 10 GB of transfer a month, far more than this CMS needs: the content file is a few KB, and the site serves processed copies of photos, not the Blob originals.
- Hobby cron jobs run once a day, which is all this CMS uses.

### Optional settings

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://fishfactorysa.com` | Absolute URLs in canonical, hreflang, sitemap, JSON-LD and OG |
| `CMS_BLOB_ACCESS` | `private` | Set to `public` only if your Blob store was created with public access |
| `CMS_SEED` | `content/cms.json` | Content to build from when no Blob store is connected |
| `CMS_LOCAL_DIR` | `.cms` | Folder used by `npm run cms` instead of Blob |

## Where things live

| Path | What |
|---|---|
| `src/content/menu.ts` | The printed menu: names, sizes, calories, printed prices |
| `src/lib/menu.ts` | The menu with CMS prices applied. The page, JSON-LD and llms files all read from here |
| `src/content/dict.ts` | All copy, Arabic and English |
| `src/content/site.ts` | Business facts: address, phones, socials |
| `src/components/` | Sections: `Top` (header, hero, signatures), `Middle` (catch, menu), `Bottom` (story, FAQ, visit, footer) |
| `src/app/globals.css` | Design system and all styles |
| `src/client/` | The only JavaScript sent to the browser |
| `src/components/Order.tsx`, `src/client/order.ts` | The **+** buttons and the WhatsApp order tray |
| `src/components/Sar.tsx`, `public/sar.svg` | The riyal sign and price formatting |
| `src/app/global-not-found.tsx` | The 404 page |
| `src/content/credit.ts` | Footer "Built with love by" credit: company details, toggles, text |
| `src/components/BuiltWithLove.tsx` | The credit and its contact card. The behaviour is in `src/client/site.ts` |

## Confirmed with the owner

- Opening hours: Saturday to Wednesday 12:30 pm – 2:00 am; Thursday and Friday 12:30 pm – 3:00 am. They're in `BUSINESS.hours`, which feeds the page, the FAQ, the JSON-LD `openingHoursSpecification` and the llms files.
- WhatsApp orders on 055 122 0045 (`BUSINESS.whatsapp`).

## Still to confirm

- Production domain (`NEXT_PUBLIC_SITE_URL`).
- Exact map location. "Directions" currently opens a Google Maps search for the address.
- Delivery apps. A web search found no listing on HungerStation, Jahez or Keeta, so none are shown.
- English dish names were lightly corrected from the printed menu: Moutabal (was "Spiced"), Arugula, Cocktail, Black Tea (was "Red Tea") and "meat". The Arabic names are unchanged.
