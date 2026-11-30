/*
 * The sound switch's only content: a speaker (Lucide volume-2) that lights up
 * white when sound is on, and a speaker with a slash (volume-off) in the muted
 * colour when it's off. The two cross-fade; the parent's data-state picks one.
 */
import type { ReactNode } from "react";

const nss = { vectorEffect: "non-scaling-stroke" as const };

function Speaker({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export default function SoundIcon() {
  return (
    <span className="snd-ic" aria-hidden="true">
      <Speaker className="snd-ic-on">
        <path {...nss} d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
        <path {...nss} className="snd-wave" d="M16 9a5 5 0 0 1 0 6" />
        <path {...nss} className="snd-wave" d="M19.364 18.364a9 9 0 0 0 0-12.728" />
      </Speaker>
      <Speaker className="snd-ic-off">
        <path {...nss} d="M16 9a5 5 0 0 1 .95 2.293" />
        <path {...nss} d="M19.364 5.636a9 9 0 0 1 1.889 9.96" />
        <path {...nss} d="m2 2 20 20" />
        <path {...nss} d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11" />
        <path {...nss} d="M9.828 4.172A.686.686 0 0 1 11 4.657v.686" />
      </Speaker>
    </span>
  );
}
