"use client";

import type { ReactNode, Ref } from "react";
import { fx } from "@/lib/fx";

/*
 * "All work". If you came from this site's work list (the home page or /crown),
 * it goes back in history so you land exactly where you left off. Otherwise it
 * opens the work list on the home page.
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
          if (from.origin === location.origin && (from.pathname === "/" || from.pathname === "/crown") && history.length > 1) {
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
