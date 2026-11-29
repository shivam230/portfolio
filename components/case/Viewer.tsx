"use client";

import { useEffect, useRef } from "react";
import type { Shot } from "@/lib/case";
import { ChevronLeft, ChevronRight, Close } from "@/components/icons";
import { fx } from "@/lib/fx";
import Pages, { usePreload } from "./Pages";
import { useSwipe } from "./useSwipe";

/*
 * Full-screen reader for a set of images: the brand guidelines, or a carousel.
 * A native modal <dialog>, so focus stays inside and Esc closes it.
 * Arrows, ← → keys and swipes move through; the page behind stays put.
 */
export default function Viewer({
  open,
  shots,
  index,
  onIndex,
  onClose,
  mode,
  title,
  section,
}: {
  open: boolean;
  shots: Shot[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  mode: "book" | "slide";
  title: string;
  section?: (i: number) => string;
}) {
  const dlg = useRef<HTMLDialogElement>(null);
  const last = shots.length - 1;
  const go = (i: number) => {
    if (i < 0 || i > last || i === index) return;
    fx("tick");
    onIndex(i);
  };

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // showModal focuses the first control; start on Close instead, so arrows read as the next step.
      d.querySelector<HTMLElement>(".vw-close")?.focus({ preventScroll: true });
      document.documentElement.classList.add("viewer-open");
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClosed = () => {
      document.documentElement.classList.remove("viewer-open");
      onClose();
    };
    d.addEventListener("close", onClosed);
    return () => d.removeEventListener("close", onClosed);
  }, [onClose]);

  const swipe = useSwipe({
    onLeft: () => go(index + 1),
    onRight: () => go(index - 1),
  });

  usePreload(shots, index, "92vw");

  const sec = section?.(index + 1);

  return (
    <dialog
      ref={dlg}
      className="vw"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(index + 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(index - 1);
        }
      }}
      onClick={(e) => {
        // A click on the dim backdrop (the dialog itself, not its content) closes.
        if (e.target === dlg.current) dlg.current?.close();
      }}
    >
      {open && (
        <div className="vw-inner">
          <div className="vw-stage" style={{ ["--ar" as string]: shots[index].w / shots[index].h }} {...swipe}>
            <Pages pages={shots} index={index} mode={mode} sizes="92vw" priority />
          </div>
          <div className="vw-bar">
            <p className="vw-title">
              {title}
              {sec ? <span> · {sec}</span> : null}
            </p>
            <div className="ctl">
              <p className="ctl-count" aria-live="polite">
                <span>{String(index + 1).padStart(2, "0")}</span> / {String(shots.length).padStart(2, "0")}
              </p>
              <button type="button" className="ctl-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous">
                <ChevronLeft width={16} height={16} />
              </button>
              <button type="button" className="ctl-btn" onClick={() => go(index + 1)} disabled={index === last} aria-label="Next">
                <ChevronRight width={16} height={16} />
              </button>
            </div>
          </div>
          <button type="button" className="ctl-btn vw-close" onClick={() => dlg.current?.close()} aria-label="Close">
            <Close width={16} height={16} />
          </button>
        </div>
      )}
    </dialog>
  );
}
