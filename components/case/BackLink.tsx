"use client";

import type { ReactNode, Ref } from "react";
import { fx } from "@/lib/fx";

/*
 * "All work" returns to the Work list on /crown, the curved-nav version.
 * /crown reads the hash on load, so it opens straight on Work.
 */
export const ALL_WORK = "/crown#work";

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
    <a ref={ref} href={ALL_WORK} className={className} aria-label={label} onClick={() => fx("open")}>
      {children}
    </a>
  );
}
