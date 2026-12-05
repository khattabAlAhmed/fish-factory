import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/** All scroll-driven and intro motion. Loaded on idle; skipped for reduced motion. */
export async function motion() {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  await document.fonts?.ready;
  const rtl = document.documentElement.dir === "rtl";
  const vh = innerHeight;
  const below = (el: Element) => el.getBoundingClientRect().top > vh;
  const mm = gsap.matchMedia();

  type Conditions = { desktop: boolean; motion: boolean };
  const QUERIES = { desktop: "(min-width: 1000px)", motion: "(prefers-reduced-motion: no-preference)" };
  // Each stage is its own matchMedia context; yielding between them keeps every task short.
  const phase = (fn: (c: Conditions) => void | (() => void)) =>
    mm.add(QUERIES, (ctx) => {
      const c = ctx.conditions as Conditions;
      return c.motion ? fn(c) : undefined;
    });
  const breathe = () => new Promise<void>((r) => setTimeout(r, 0));

  // Triggers are created in page order, pin first, so later starts account for its spacer.
  phase((c) => {
    /* Hero: the settle/pop intro is CSS (globals.css); here the plate drifts on scroll */
    gsap.to("[data-plate]", {
      rotate: rtl ? -10 : 10,
      yPercent: 12,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });

    /* Signatures: pinned horizontal gallery on desktop */
    if (c.desktop) {
      const stage = document.querySelector<HTMLElement>(".sig__stage");
      const track = stage?.querySelector<HTMLElement>(".sig__track");
      const bar = stage?.querySelector<HTMLElement>(".sig__progress span");
      if (stage && track) {
        stage.classList.add("is-pinned");
        const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
        const st = { trigger: stage, start: "center center", end: () => `+=${dist()}`, invalidateOnRefresh: true };
        gsap.to(track, {
          x: () => (rtl ? 1 : -1) * dist(),
          ease: "none",
          scrollTrigger: { ...st, pin: true, scrub: 0.8, onUpdate: (self) => bar && gsap.set(bar, { scaleX: 0.1 + self.progress * 0.9 }) },
        });
        gsap.utils.toArray<HTMLElement>(".card__media:not(.card__media--photo) picture", stage).forEach((pic, i) => {
          gsap.fromTo(pic, { rotate: i % 2 ? 6 : -6 }, { rotate: i % 2 ? -6 : 6, ease: "none", scrollTrigger: { ...st, scrub: true } });
        });
        return () => stage.classList.remove("is-pinned");
      }
    }
  });
  await breathe();
  phase(() => {
    /* Headings rise line by line (lines never split Arabic letter joins) */
    gsap.utils.toArray<HTMLElement>("[data-split]").filter(below).forEach((el) => {
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          }),
      });
    });

  });
  await breathe();
  phase(() => {
    /* Staggered reveals */
    const reveal = gsap.utils.toArray<HTMLElement>("[data-reveal]").filter(below);
    // Skip empty sets: GSAP warns "target not found" when the page loads scrolled past them.
    if (reveal.length) {
      gsap.set(reveal, { autoAlpha: 0, y: 48 });
      ScrollTrigger.batch(reveal, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, overwrite: true }),
      });
    }

    /* Counters */
    gsap.utils.toArray<HTMLElement>("[data-count]").filter(below).forEach((el) => {
      const end = Number(el.dataset.count);
      const o = { v: 0 };
      el.textContent = "0";
      gsap.to(o, {
        v: end,
        duration: 1.8,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onUpdate: () => void (el.textContent = String(Math.round(o.v))),
      });
    });

    /* Footer wordmark */
    const word = document.querySelector<HTMLElement>(".ftr__word");
    if (word && below(word)) {
      SplitText.create(word, {
        type: rtl ? "words" : "chars",
        aria: "hidden",
        onSplit: (self) =>
          gsap.from(rtl ? self.words : self.chars, {
            yPercent: 55,
            rotate: rtl ? -6 : 6,
            autoAlpha: 0,
            duration: 1.3,
            ease: "expo.out",
            stagger: 0.035,
            scrollTrigger: { trigger: word, start: "top 95%", once: true },
          }),
      });
    }

  });
  await breathe();
  phase(() => {
    /* Parallax: data-speed (+ optional data-spin degrees) */
    gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
      const speed = parseFloat(el.dataset.speed ?? "0");
      const spin = parseFloat(el.dataset.spin ?? "0");
      gsap.fromTo(el, { yPercent: speed * 30, rotate: -spin }, {
        yPercent: speed * -30,
        rotate: spin,
        ease: "none",
        scrollTrigger: { trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    /* Marquee reacts to scroll velocity */
    const marquee = document.querySelector<HTMLElement>(".marquee__track")?.getAnimations()[0];
    if (marquee) {
      ScrollTrigger.create({
        onUpdate: (self) => {
          marquee.playbackRate = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 6);
          gsap.to(marquee, { playbackRate: 1, duration: 1.2, ease: "power2.out", overwrite: true });
        },
      });
    }

  });
  ScrollTrigger.sort();

  addEventListener("ff:layout", () => ScrollTrigger.refresh());
  // content-visibility sections report their real height once rendered: keep triggers in step.
  // Never while the page is scrolling: a refresh restores the scroll position, which cancels
  // smooth scrolls ("Back to top", menu chapter links) halfway.
  let t = 0;
  let lastScroll = 0;
  addEventListener("scroll", () => (lastScroll = performance.now()), { passive: true });
  const refresh = () => {
    if (performance.now() - lastScroll < 250) t = window.setTimeout(refresh, 250);
    else ScrollTrigger.refresh();
  };
  new ResizeObserver(() => {
    clearTimeout(t);
    t = window.setTimeout(refresh, 150);
  }).observe(document.querySelector("main")!);
}
