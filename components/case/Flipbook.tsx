"use client";

import { useCallback, useState } from "react";
import type { Shot } from "@/lib/case";
import { ChevronLeft, ChevronRight, Expand } from "@/components/icons";
import { fx } from "@/lib/fx";
import Pages, { usePreload } from "./Pages";
import Viewer from "./Viewer";
import { useSwipe } from "./useSwipe";

/*
 * A document as a little book: one page at a time, turned with the arrows,
 * ← → keys or a swipe. Click the page to read it full screen; closing the
 * reader leaves the book open where you stopped. Used for reql's brand
 * guidelines and Chairside's pitch deck.
 */
export default function Flipbook({
  pages,
  title,
  label,
  sections,
  sizes = "(max-width: 1023px) 92vw, 420px",
  className,
}: {
  pages: Shot[];
  /** Names the book for screen readers and the reader's title bar. */
  title: string;
  /** Shown under the page when the page has no section of its own. */
  label: string;
  /** The part of the document each page belongs to, one entry per page ("" for none). */
  sections?: readonly string[];
  sizes?: string;
  className?: string;
}) {
  const last = pages.length - 1;
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);

  const go = (n: number) => {
    if (n < 0 || n > last || n === i) return;
    fx("tick");
    setI(n);
  };
  const show = () => {
    fx("open");
    setOpen(true);
  };
  const onClose = useCallback(() => setOpen(false), []);

  const swipe = useSwipe({ onLeft: () => go(i + 1), onRight: () => go(i - 1), onTap: show });
  usePreload(pages, i, sizes);

  // A plain list crosses the server/client boundary; the reader wants a lookup.
  const section = useCallback((page: number) => sections?.[page - 1] ?? "", [sections]);
  const sec = section(i + 1);
  const total = String(pages.length).padStart(2, "0");

  return (
    <div className={className ? `fb ${className}` : "fb"}>
      <div
        className="tile fb-page"
        role="button"
        tabIndex={0}
        aria-roledescription="book"
        aria-label={`${title}, page ${i + 1} of ${pages.length}. Open full screen.`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            show();
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            go(i + 1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(i - 1);
          }
        }}
        {...swipe}
      >
        <Pages pages={pages} index={i} mode="book" sizes={sizes} />
        <span className="fb-open" aria-hidden="true">
          <Expand width={14} height={14} />
        </span>
      </div>
      <div className="ctl-row">
        <p className="ctl-label">{sec || label}</p>
        <div className="ctl">
          <p className="ctl-count" aria-live="polite">
            <span>{String(i + 1).padStart(2, "0")}</span> / {total}
          </p>
          <button type="button" className="ctl-btn" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous page">
            <ChevronLeft width={16} height={16} />
          </button>
          <button type="button" className="ctl-btn" onClick={() => go(i + 1)} disabled={i === last} aria-label="Next page">
            <ChevronRight width={16} height={16} />
          </button>
        </div>
      </div>
      <Viewer
        open={open}
        shots={pages}
        index={i}
        onIndex={setI}
        onClose={onClose}
        mode="book"
        title={title}
        section={section}
      />
    </div>
  );
}
