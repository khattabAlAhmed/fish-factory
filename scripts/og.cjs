// Renders 1200×630 Open Graph cards (EN + AR) with real web fonts via Playwright.
// Usage: node scripts/og.cjs   (needs network for Google Fonts, run after `npm run assets`)
const { chromium } = require("playwright");
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const pub = (p) => "file://" + path.join(root, "public", p);
const lob = fs.readFileSync(path.join(root, "assets/brand/lobster-path.txt"), "utf8").trim();

const copy = {
  en: { dir: "ltr", font: "'Fraunces', serif", kicker: "Seafood · Sulaymaniyah, Riyadh", l1: "Daily fresh.", l2a: "Fish", l2b: "& more.", foot: "Prince Mamdouh St · 055 122 0045", name: "Fish Factory" },
  ar: { dir: "rtl", font: "'El Messiri', sans-serif", kicker: "مأكولات بحرية · السليمانية، الرياض", l1: "طازج يومياً.", l2a: "سمك", l2b: "وأكثر!", foot: "شارع الأمير ممدوح · 0551220045", name: "فيش فاكتوري" },
};

const html = (c) => `<!doctype html><html dir="${c.dir}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=El+Messiri:wght@700&family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,400&family=Readex+Pro:wght@500;700&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}html{overflow:hidden;width:1200px;height:630px}
body{width:1200px;height:630px;overflow:hidden;contain:paint;background:#0b2a33;color:#f3ede2;font-family:'Readex Pro',sans-serif;position:relative}
.copy{position:absolute;${c.dir === 'rtl' ? 'right' : 'left'}:72px;top:70px;width:620px;text-align:${c.dir === 'rtl' ? 'right' : 'left'}}
.k{display:inline-block;padding:8px 22px;background:#4fb6c7;color:#062027;font-weight:700;font-size:20px;letter-spacing:${c.dir === "rtl" ? 0 : ".12em"};text-transform:uppercase;clip-path:polygon(2% 10%,98% 0,100% 50%,97% 100%,3% 92%,0 50%)}
h1{font-family:${c.font};font-size:${c.dir === "rtl" ? 96 : 118}px;line-height:${c.dir === "rtl" ? 1.2 : 0.92};letter-spacing:${c.dir === "rtl" ? 0 : "-.04em"};margin-top:34px;font-weight:${c.dir === "rtl" ? 700 : 600}}
h1 em{color:#ff6166;font-style:${c.dir === "rtl" ? "normal" : "italic"};font-weight:${c.dir === "rtl" ? 700 : 400}}
.f{position:absolute;${c.dir === 'rtl' ? 'right' : 'left'}:72px;bottom:58px;font-size:24px;color:#a7c0c5;display:flex;gap:18px;align-items:center}
.f b{color:#f3ede2;font-weight:700}
.art{position:absolute;${c.dir === 'rtl' ? 'left' : 'right'}:-70px;top:50%;translate:0 -50%;width:640px;height:640px}
.ring{position:absolute;inset:0;background:url(${pub("img/sketch-ring-644.webp")}) center/contain no-repeat;filter:invert(1) hue-rotate(180deg) brightness(1.2);opacity:.55}
.port{position:absolute;inset:21%;border-radius:50%;background:url(${pub("img/wood-480.webp")}) center/cover;box-shadow:inset 0 -30px 60px rgba(4,30,38,.5)}
.plate{position:absolute;width:96%;left:2%;top:27%;transform:rotate(${c.dir === "rtl" ? "16deg) scaleX(-1" : "-16deg"});filter:drop-shadow(0 30px 30px rgba(0,0,0,.45))}
.badge{position:absolute;width:150px;inset-inline-start:${c.dir === "rtl" ? "auto" : "70px"};inset-inline-end:${c.dir === "rtl" ? "70px" : "auto"};bottom:60px}
</style></head><body>
<div class="art"><div class="ring"></div><div class="port"></div><img class="plate" src="${pub("img/grilled-fish-765.webp")}"></div>
<div class="copy"><span class="k">${c.kicker}</span><h1>${c.l1}<br>${c.l2a} <em>${c.l2b}</em></h1></div>
<div class="f"><svg width="64" height="64" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#211f1f"/><circle cx="50" cy="50" r="43" fill="none" stroke="#fff" stroke-width="1.8"/><svg x="13" y="30" width="74" height="40" viewBox="30 50 1790 970"><path fill="#e3262e" d="${lob}"/></svg></svg><span><b>${c.name}</b> · ${c.foot}</span></div>
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  fs.mkdirSync(path.join(root, "public/og"), { recursive: true });
  for (const [l, c] of Object.entries(copy)) {
    const file = path.join(root, `.og-${l}.html`);
    fs.writeFileSync(file, html(c));
    await page.goto("file://" + file, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ type: "png" });
    await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(root, `public/og/og-${l}.jpg`));
    fs.rmSync(file);
    console.log("og", l);
  }
  await browser.close();
})();
