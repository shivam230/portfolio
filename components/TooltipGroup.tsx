"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { copyEmail } from "./CopyEmail";

/**
 * One tooltip per group. The first one waits 300ms so a passing cursor
 * doesn't trigger it; once open, neighbours switch instantly with no
 * animation (Emil's tooltip rule). Items opt in with data-tip.
 * Items with data-copy copy the email and confirm in the same tooltip.
 */
export default function TooltipGroup({ children, className }: { children: ReactNode; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = wrap.current;
    const t = tip.current;
    if (!root || !t) return;
    let open = false;
    let showT = 0;
    let coolT = 0;
    let lockT = 0;
    let locked = false;

    // Tooltips sit below the icons (the section title lives above them) and are
    // clamped so a long label never hangs past the column's left edge.
    const position = (el: HTMLElement, text: string, instant: boolean) => {
      t.textContent = text;
      const half = t.offsetWidth / 2;
      const center = el.offsetLeft + el.offsetWidth / 2;
      const minCenter = el.parentElement ? half - 11 : center;
      t.style.left = `${Math.max(center, minCenter)}px`;
      t.style.top = `${el.offsetTop + el.offsetHeight + 4}px`;
      t.dataset.instant = instant ? "true" : "false";
      t.dataset.on = "true";
    };
    const show = (el: HTMLElement, instant: boolean) => position(el, el.dataset.tip ?? "", instant);
    const hide = () => {
      if (locked) return;
      t.dataset.on = "false";
    };

    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || locked) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-tip]");
      if (!el) return;
      window.clearTimeout(coolT);
      if (open) {
        show(el, true);
      } else {
        window.clearTimeout(showT);
        showT = window.setTimeout(() => {
          show(el, false);
          open = true;
        }, 300);
      }
    };
    const leave = () => {
      window.clearTimeout(showT);
      hide();
      coolT = window.setTimeout(() => (open = false), 400);
    };
    const focus = (e: FocusEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-tip]");
      if (el && el.matches(":focus-visible")) show(el, open);
    };
    const click = async (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-copy]");
      if (!el) return;
      e.preventDefault();
      if (await copyEmail()) {
        locked = true;
        position(el, "Copied ✓", false);
        window.clearTimeout(lockT);
        lockT = window.setTimeout(() => {
          locked = false;
          t.dataset.on = "false";
        }, 1400);
      }
    };

    root.addEventListener("pointerover", over);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusin", focus);
    root.addEventListener("focusout", hide);
    root.addEventListener("click", click);
    return () => {
      root.removeEventListener("pointerover", over);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusin", focus);
      root.removeEventListener("focusout", hide);
      root.removeEventListener("click", click);
    };
  }, []);

  return (
    <div className={`tip-group ${className ?? ""}`} ref={wrap}>
      {children}
      <span className="tip" ref={tip} role="status" aria-live="polite" data-on="false" />
    </div>
  );
}
