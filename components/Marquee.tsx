import type { ComponentType, SVGProps } from "react";
import LogoLoop, { type LogoItem } from "./rb/LogoLoop";
import {
  LogoAsianPaints, LogoAsianPaintsColor, LogoFoyr, LogoFoyrColor, LogoUpGrad, LogoUpGradColor,
  LogoReql, LogoReqlColor, LogoFpx, LogoFpxColor,
} from "./brand";

type Svg = ComponentType<SVGProps<SVGSVGElement> & { gid?: string }>;
type Client =
  | { name: string; mono: Svg; color: Svg; w: number; h: number }
  | { name: string; word: string; cls: string };

// Heights are optical, not equal: marks with a symbol sit taller than pure wordmarks.
const clients: Client[] = [
  { name: "Asian Paints", mono: LogoAsianPaints, color: LogoAsianPaintsColor, w: 76.6, h: 20 },
  { name: "Foyr", mono: LogoFoyr, color: LogoFoyrColor, w: 42.5, h: 20 },
  { name: "upGrad", mono: LogoUpGrad, color: LogoUpGradColor, w: 58.6, h: 15 },
  { name: "reql", mono: LogoReql, color: LogoReqlColor, w: 45.8, h: 16 },
  { name: "SVD", word: "SVD", cls: "wm-svd" },
  { name: "FPX Solutions", mono: LogoFpx, color: LogoFpxColor, w: 44.3, h: 14 },
  { name: "Money Lancer", word: "Money Lancer", cls: "wm-ml" },
];

// Each logo stacks a mono and a brand-colour layer; CSS cross-fades them on hover.
const logos: LogoItem[] = clients.map((c) => ({
  title: c.name,
  ariaLabel: c.name,
  node:
    "word" in c ? (
      <span className={`wordmark ${c.cls}`}>{c.word}</span>
    ) : (
      <span className="logo">
        <span className="logo-mono">
          <c.mono width={c.w} height={c.h} />
        </span>
        <span className="logo-color" aria-hidden="true">
          <c.color width={c.w} height={c.h} gid="apg" />
        </span>
      </span>
    ),
}));

/**
 * React Bits LogoLoop: rAF-driven, never pauses on hover, can be flung with
 * a drag (or swiped on touch) and picks up speed while the page scrolls.
 */
export default function Marquee() {
  return (
    <LogoLoop
      className="marquee"
      logos={logos}
      speed={26}
      gap={44}
      logoHeight={20}
      pauseOnHover={false}
      scaleOnHover
      fadeOut
      fadeOutWidth={0.1}
      scrollBoost={0.18}
      intro={false}
      ariaLabel="Clients"
    />
  );
}
