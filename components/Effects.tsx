"use client";

import { useEffect } from "react";

/** Page-level details: scroll reveals, tab title, and a hello for people who open devtools. */
export default function Effects() {
  useEffect(() => {
    // Reveal sections once as they enter, reql-style but quieter: the title
    // blurs in word by word, then the rows rise in one after another.
    // Web Animations with fill "backwards" leave nothing behind once they
    // finish, so hover and press transitions on rows and icons stay intact.
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    const items =
      ":scope .body, :scope .list > li, :scope .plain > li, :scope .icons > :not(.tip), :scope .cs-rise";

    const reveal = (el: HTMLElement) => {
      el.setAttribute("data-in", "true");
      if (reduce) return; // CSS still fades the section in
      // Anything already on screen at load waits for the hero to finish.
      const lead = Math.max(0, 700 - (performance.now() - t0));
      el.querySelectorAll<HTMLElement>(".h2").forEach((h, hi) => {
        h.querySelectorAll<HTMLElement>(".tw").forEach((w, wi) => {
          w.animate(
            [
              { opacity: 0, filter: "blur(8px)", transform: "translateY(-10px)" },
              { opacity: 0.6, filter: "blur(3px)", transform: "translateY(2px)", offset: 0.55 },
              { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
            ],
            { duration: 800, delay: lead + hi * 120 + wi * 80, easing: "ease-out", fill: "backwards" },
          );
        });
      });
      const rows = el.matches("footer")
        ? Array.from(el.children)
        : Array.from(el.querySelectorAll(items));
      rows.forEach((r, i) => {
        r.animate(
          [
            { opacity: 0, transform: "translateY(14px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 900,
            delay: lead + 140 + Math.min(i, 9) * 60,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          },
        );
      });
    };

    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            reveal(e.target as HTMLElement);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));

    // Tab title while away.
    const title = document.title;
    const vis = () => {
      document.title = document.hidden ? "Come back ✦" : title;
    };
    document.addEventListener("visibilitychange", vis);

    // Devtools hello.
    console.log(
      "%cHey, you inspect things too.%c\nThis site was designed in Figma and built with Claude Code.\nLet's make something: contact@studio4by5.com",
      "font: 500 14px/1.6 system-ui; color: #EDEDEF",
      "font: 12px/1.6 system-ui; color: #A0A0A6",
    );

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  return null;
}
