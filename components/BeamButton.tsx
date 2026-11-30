"use client";

import { useState, type ReactNode } from "react";
import { BorderBeam } from "border-beam";

/**
 * The site's secondary CTA: a ghost pill with a Border Beam (libraries.dev/beam)
 * light that sweeps along the bottom edge while the pointer is on it. Used for
 * Email on the intro and for every case and app page's outbound link.
 */
export default function BeamButton({
  href,
  children,
  external = false,
  className,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <BorderBeam
      className={className ? `beam ${className}` : "beam"}
      size="line"
      theme="dark"
      colorVariant="mono"
      active={hover}
      brightness={2}
      duration={2.4}
    >
      <a
        href={href}
        className="btn btn-ghost"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => setHover(false)}
      >
        {children}
      </a>
    </BorderBeam>
  );
}
