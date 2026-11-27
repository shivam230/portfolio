"use client";

import { useState } from "react";
import { BorderBeam } from "border-beam";
import { EMAIL } from "@/lib/data";

/**
 * Opens the visitor's mail app with the studio address filled in.
 * Border Beam (libraries.dev/beam): a soft light sweeps along the bottom edge
 * while the pointer is on it.
 */
export default function EmailButton() {
  const [hover, setHover] = useState(false);
  return (
    <BorderBeam className="beam" size="line" theme="dark" colorVariant="mono" active={hover} brightness={2} duration={2.4}>
      <a
        href={`mailto:${EMAIL}`}
        className="btn btn-ghost"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => setHover(false)}
      >
        Email
      </a>
    </BorderBeam>
  );
}
