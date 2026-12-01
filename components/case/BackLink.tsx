"use client";

import { useEffect, useState, type Ref } from "react";
import { ChevronLeft } from "@/components/icons";
import { fx } from "@/lib/fx";

export type BackList = "work" | "builds";

const LABEL: Record<BackList, string> = { work: "All work", builds: "All builds" };

/** Set by the home page when a row opens a page: the section and row the visitor came in from. */
export const CROWN_FROM = "crown-from";

/*
 * Back to the list on the home page, landing on this page's own row: /#builds/scriptfloww
 * opens Builds with ScriptFloww centred. A page that sits in two lists (Chairside is in
 * Work and Builds) goes back to whichever one the visitor opened it from.
 */
/** The list this page belongs to for this visit: its own, or the one it was opened from. */
export function useBackList(list: BackList, item: string): BackList {
  const [to, setTo] = useState<BackList>(list);
  useEffect(() => {
    try {
      const from = JSON.parse(sessionStorage.getItem(CROWN_FROM) ?? "null") as { sec?: string; key?: string } | null;
      if (from?.key === item && (from.sec === "work" || from.sec === "builds")) setTo(from.sec);
    } catch {
      /* storage blocked: the page's own list it is */
    }
  }, [item]);
  return to;
}

export default function BackLink({
  className,
  arrowClassName,
  list,
  item,
  ref,
}: {
  className?: string;
  arrowClassName?: string;
  list: BackList;
  item: string;
  ref?: Ref<HTMLAnchorElement>;
}) {
  const to = useBackList(list, item);
  return (
    <a ref={ref} href={`/#${to}/${item}`} className={className} onClick={() => fx("open")}>
      <span className={arrowClassName} aria-hidden="true">
        <ChevronLeft width={14} height={14} />
      </span>
      {LABEL[to]}
    </a>
  );
}
