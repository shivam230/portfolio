"use client";

import { useRef } from "react";
import { BOOK_URL } from "@/lib/data";

/**
 * A light magnet: the label leans up to 3px toward the cursor and eases
 * back on leave. Fine pointers only; the button itself keeps the press scale.
 */
export default function BookCall() {
  const ref = useRef<HTMLAnchorElement>(null);
  return (
    <a
      ref={ref}
      href={BOOK_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="btn btn-primary magnet"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--mx", (x * 6).toFixed(2) + "px");
        el.style.setProperty("--my", (y * 4).toFixed(2) + "px");
      }}
      onPointerLeave={() => {
        ref.current?.style.setProperty("--mx", "0px");
        ref.current?.style.setProperty("--my", "0px");
      }}
    >
      <span className="magnet-inner">Book a call</span>
    </a>
  );
}
