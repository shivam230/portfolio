"use client";

import type { ReactNode, Ref } from "react";
import { fx } from "@/lib/fx";

/*
 * "All work" always returns to Selected Work on the home page (not /crown).
 * If you came from the home page, it goes back in history so you land exactly
 * where you left off; otherwise it opens the home page at Selected Work.
 */
export default function BackLink({
  className,
  children,
  label,
  ref,
}: {
  className?: string;
  children: ReactNode;
  label?: string;
  ref?: Ref<HTMLAnchorElement>;
}) {
  return (
    <a
      ref={ref}
      href="/#work"
      className={className}
      aria-label={label}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        fx("open");
        try {
          const from = new URL(document.referrer);
          if (from.origin === location.origin && from.pathname === "/" && history.length > 1) {
            e.preventDefault();
            history.back();
          }
        } catch {
          // No referrer: follow the link.
        }
      }}
    >
      {children}
    </a>
  );
}
