import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

// Lucide paths. Stroke is set in rendered pixels via non-scaling-stroke,
// so 1.5px sits beside regular text and 2px beside medium text (better-ui).
function Stroke({ children, sw = 1.5, ...p }: P & { sw?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      {children}
    </svg>
  );
}

const nss = { vectorEffect: "non-scaling-stroke" as const };

export const ArrowRight = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <path {...nss} d="M5 12h14" />
    <path {...nss} d="m13 6 6 6-6 6" />
  </Stroke>
);

export const ArrowUpRight = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <path {...nss} d="M7 7h10v10" />
    <path {...nss} d="M7 17 17 7" />
  </Stroke>
);

export const ArrowUp = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <path {...nss} d="m5 12 7-7 7 7" />
    <path {...nss} d="M12 19V5" />
  </Stroke>
);

export const ArrowLeft = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <path {...nss} d="M19 12H5" />
    <path {...nss} d="m11 18-6-6 6-6" />
  </Stroke>
);

export const Copy = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <rect {...nss} width="13" height="13" x="9" y="9" rx="2" />
    <path {...nss} d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </Stroke>
);

export const Check = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <path {...nss} d="M20 6 9 17l-5-5" />
  </Stroke>
);

export const Globe = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <circle {...nss} cx="12" cy="12" r="10" />
    <path {...nss} d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
    <path {...nss} d="M2 12h20" />
  </Stroke>
);

export const ChevronLeft = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <path {...nss} d="m15 18-6-6 6-6" />
  </Stroke>
);

export const ChevronRight = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <path {...nss} d="m9 18 6-6-6-6" />
  </Stroke>
);

export const Expand = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <path {...nss} d="M15 3h6v6" />
    <path {...nss} d="M9 21H3v-6" />
    <path {...nss} d="m21 3-7 7" />
    <path {...nss} d="m3 21 7-7" />
  </Stroke>
);

export const Close = (p: P & { sw?: number }) => (
  <Stroke {...p}>
    <path {...nss} d="M18 6 6 18" />
    <path {...nss} d="m6 6 12 12" />
  </Stroke>
);
