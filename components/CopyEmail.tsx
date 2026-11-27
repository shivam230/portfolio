"use client";

import { useRef, useState } from "react";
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
 */
export default function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const t = useRef<number>(undefined);
  return (
    <button
      type="button"
      className="btn btn-ghost"
      data-copied={copied}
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
  );
}
