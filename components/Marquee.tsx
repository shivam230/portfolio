import type { ComponentType, SVGProps } from "react";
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

/**
 * CSS-only loop (compositor-driven, keeps running while JS is busy).
 * Two identical sets slide by -50%; the second is hidden from assistive tech.
 * Each logo stacks a mono and a brand-colour layer and cross-fades on hover.
 */
export default function Marquee() {
  return (
    <div className="marquee" role="region" aria-label="Clients">
      <div className="marquee-track">
        {[0, 1].map((set) => (
          <ul className="marquee-set" key={set} aria-hidden={set === 1 ? true : undefined}>
            {clients.map((c) => (
              <li className="logo" key={c.name} title={c.name}>
                {"word" in c ? (
                  <span className={`wordmark ${c.cls}`} aria-label={set === 0 ? c.name : undefined}>
                    {c.word}
                  </span>
                ) : (
                  <>
                    <span className="logo-mono" role="img" aria-label={set === 0 ? c.name : undefined}>
                      <c.mono width={c.w} height={c.h} />
                    </span>
                    <span className="logo-color" aria-hidden="true">
                      <c.color width={c.w} height={c.h} gid={`apg-${set}`} />
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
