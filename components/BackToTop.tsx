"use client";

import { ChevronUp } from "./icons";

export default function BackToTop() {
  return (
    <button
      type="button"
      className="to-top"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    >
      Back to top <ChevronUp width={12} height={12} sw={1.5} />
    </button>
  );
}
