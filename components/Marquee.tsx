import type { ComponentType, SVGProps } from "react";
import LogoLoop, { type LogoItem } from "./rb/LogoLoop";
import {
  LogoAsianPaints, LogoAsianPaintsColor, LogoFoyr, LogoFoyrColor, LogoUpGrad, LogoUpGradColor,
  LogoReql, LogoReqlColor, LogoFpx, LogoFpxColor,
} from "./brand";

type Svg = ComponentType<SVGProps<SVGSVGElement> & { gid?: string }>;
type Client =
  | { name: string; mono: Svg; color: Svg; w: number; h: number }
  | { name: string; file: string; w: number; h: number };

// Heights are optical, not equal: marks with a symbol sit taller than pure wordmarks.
const clients: Client[] = [
  { name: "Asian Paints", mono: LogoAsianPaints, color: LogoAsianPaintsColor, w: 76.6, h: 20 },
  { name: "Reckitt", file: "reckitt", w: 45.5, h: 24 },
  { name: "upGrad", mono: LogoUpGrad, color: LogoUpGradColor, w: 58.6, h: 15 },
  { name: "Foyr", mono: LogoFoyr, color: LogoFoyrColor, w: 42.5, h: 20 },
  { name: "reql", mono: LogoReql, color: LogoReqlColor, w: 45.8, h: 16 },
  { name: "Studio Vitamin-D", file: "svd", w: 99.2, h: 17 },
  { name: "Money Lancer", file: "moneylancer", w: 97.1, h: 15 },
  { name: "FPX Solutions", mono: LogoFpx, color: LogoFpxColor, w: 44.3, h: 14 },
  { name: "Talkies", file: "talkies", w: 45.8, h: 22 },
  { name: "Go Seeds", file: "goseeds", w: 69.2, h: 22 },
  { name: "Vanguard Energy", file: "vanguard", w: 85.7, h: 24 },
];

// Each logo stacks a mono and a brand-colour layer; CSS cross-fades them on hover.
const logos: LogoItem[] = clients.map((c) => ({
  title: c.name,
  ariaLabel: c.name,
  node:
    "file" in c ? (
      // Larger traced marks load as cached files instead of inline paths, so
      // the repeated loop copies don't bloat the page. The colour layer only
      // shows on hover, so it doesn't compete with the first paint.
      <span className="logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="logo-mono" src={`/logos/${c.file}-mono.svg`} alt="" style={{ width: c.w, height: c.h }} decoding="async" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="logo-color" src={`/logos/${c.file}.svg`} alt="" aria-hidden="true" style={{ width: c.w, height: c.h }} decoding="async" loading="lazy" />
      </span>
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
