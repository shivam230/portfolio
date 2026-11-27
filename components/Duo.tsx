import type { ReactNode } from "react";

/**
 * Stacks a monochrome icon over its brand-colour twin. CSS cross-fades the
 * two when the parent .icon-btn is hovered or focused, the same way the
 * client logos do.
 */
export default function Duo({ mono, color }: { mono: ReactNode; color: ReactNode }) {
  return (
    <span className="duo">
      <span className="duo-mono">{mono}</span>
      <span className="duo-color" aria-hidden="true">
        {color}
      </span>
    </span>
  );
}
