"use client";

import type { ReactNode, Ref } from "react";
import { fx } from "@/lib/fx";

/*
 * "All work" returns to the Work list on /crown, the curved-nav version.
 * /crown reads the hash on load, so it opens straight on Work.
 */
export const ALL_WORK = "/crown#work";
export const ALL_APPS = "/crown#apps";

export default function BackLink({
  className,
  children,
  label,
  ref,
  href = ALL_WORK,
}: {
  className?: string;
  children: ReactNode;
  label?: string;
  ref?: Ref<HTMLAnchorElement>;
  href?: string;
}) {
  return (
    <a ref={ref} href={href} className={className} aria-label={label} onClick={() => fx("open")}>
      {children}
    </a>
  );
}
