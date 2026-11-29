"use client";

import { useCallback, useState } from "react";
import { GUIDE_PAGES, guideSection } from "@/lib/reql";
import { ChevronLeft, ChevronRight, Expand } from "@/components/icons";
import { fx } from "@/lib/fx";
import Pages, { usePreload } from "./Pages";
import Viewer from "./Viewer";
import { useSwipe } from "./useSwipe";

/*
 * The brand guidelines as a little book: one page at a time, turned with the
 * arrows, ← → keys or a swipe. Click the page to read it full screen; closing
 * the reader leaves the book open where you stopped.
 */
export default function Flipbook() {
  const pages = GUIDE_PAGES;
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
  usePreload(pages, i, "(max-width: 1023px) 92vw, 420px");

  const sec = guideSection(i + 1);

  return (
    <div className="fb">
      <div
        className="tile fb-page"
        role="button"
        tabIndex={0}
        aria-roledescription="book"
        aria-label={`Brand guidelines, page ${i + 1} of ${pages.length}. Open full screen.`}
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
        <Pages pages={pages} index={i} mode="book" sizes="(max-width: 1023px) 92vw, 420px" />
        <span className="fb-open" aria-hidden="true">
          <Expand width={14} height={14} />
        </span>
      </div>
      <div className="ctl-row">
        <p className="ctl-label">{sec || "Brand guidelines"}</p>
        <div className="ctl">
          <p className="ctl-count" aria-live="polite">
            <span>{String(i + 1).padStart(2, "0")}</span> / {pages.length}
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
        title="reql brand guidelines"
        section={guideSection}
      />
    </div>
  );
}
