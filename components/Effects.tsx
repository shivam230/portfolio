"use client";

import { useEffect } from "react";

/** Page-level details: scroll reveals, tab title, and a hello for people who open devtools. */
export default function Effects() {
  useEffect(() => {
    // Reveal sections once as they enter (opacity + 12px rise, ease-out).
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "true");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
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
