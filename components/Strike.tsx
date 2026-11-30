"use client";

import { useRef, useState, type ReactNode } from "react";

/**
 * A word that gets struck through while the pointer is on it (CSS hover).
 * Touch has no hover, so a tap toggles the line instead.
 */
export default function Strike({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  const touch = useRef(false);
  return (
    <span
      className="strike"
      data-on={on || undefined}
      onPointerDown={(e) => {
        touch.current = e.pointerType !== "mouse";
      }}
      onClick={() => {
        if (touch.current) setOn((v) => !v);
      }}
    >
      {children}
    </span>
  );
}
