"use client";

import { useRef } from "react";
import { MetalFx, useMetalBend } from "metal-fx";
import BookCallLink from "./BookCallLink";

/**
 * Liquid Metal (libraries.dev/metal): a live chromatic ring around the pill
 * that dents toward the cursor.
 */
export default function MetalBookCall() {
  const ref = useRef<HTMLAnchorElement>(null);
  useMetalBend(ref);
  return (
    <MetalFx variant="button" preset="chromatic" theme="dark" strength={1}>
      <BookCallLink ref={ref} />
    </MetalFx>
  );
}
