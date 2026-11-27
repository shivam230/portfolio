"use client";

import { useRef, useState } from "react";
import { BorderBeam } from "border-beam";
import { EMAIL } from "@/lib/data";
import { Check, Copy } from "./icons";

export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(EMAIL);
    return true;
  } catch {
    window.location.href = `mailto:${EMAIL}`;
    return false;
  }
}

/**
 * Both labels share one grid cell, so the button keeps the width of the
 * longer one and never jumps. The swap is a 200ms blur cross-fade.
 * Border Beam (libraries.dev/beam): a soft light sweeps along the bottom edge
 * while the pointer is on it, and turns green for the moment the email is copied.
 */
export default function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const [hover, setHover] = useState(false);
  const t = useRef<number>(undefined);
  return (
    <BorderBeam
      className="beam"
      size="line"
      theme="dark"
      colorVariant={copied ? "forest" : "mono"}
      active={hover || copied}
      brightness={2}
      duration={2.4}
    >
    <button
      type="button"
      className="btn btn-ghost"
      data-copied={copied}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onClick={async () => {
        if (await copyEmail()) {
          setCopied(true);
          window.clearTimeout(t.current);
          t.current = window.setTimeout(() => setCopied(false), 1600);
        }
      }}
    >
      <span className="swap">
        <span className="swap-a">
          Copy email <Copy width={16} height={16} sw={2} />
        </span>
        <span className="swap-b" aria-hidden={!copied}>
          Copied <Check width={16} height={16} sw={2} />
        </span>
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? `${EMAIL} copied to clipboard` : ""}
      </span>
    </button>
    </BorderBeam>
  );
}
