/*
 * The reql case study: chapters for the dial, and every piece of media on the page.
 * Media were exported from the Figma case study (Visualsby_shivam › Portfolio ›
 * v6 · Case study — reql · A) at 2–3× and the brand guidelines PDF, page by page.
 */

import { wideSrcSet, type Shot } from "./case";

export type { Shot };

export const LEDE = "An AI regulatory-intelligence platform built for India’s financial institutions.";

export const CHAPTERS = [
  { id: "overview", label: "Overview" },
  { id: "brief", label: "Brief" },
  { id: "identity", label: "Identity" },
  { id: "social", label: "Social media" },
  { id: "product", label: "Product" },
  { id: "website", label: "Website" },
] as const;

const R = "/work/reql";

export const MARK_STEPS = [
  { src: `${R}/mark/1-core-r.svg`, label: "Core Letterform r" },
  { src: `${R}/mark/2-q-formation.svg`, label: "Q Formation" },
  { src: `${R}/mark/3-scan-angles.svg`, label: "Scan Angles" },
  { src: `${R}/mark/4-search-icon.svg`, label: "Search Icon" },
  { src: `${R}/mark/5-conclusion.svg`, label: "Conclusion", result: true },
] as const;

/* Brand guidelines, 28 pages at 16:9. Small for the tile, large for the reader. */
export const GUIDE_PAGES: Shot[] = Array.from({ length: 28 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return {
    src: `${R}/guidelines/${n}-960.webp`,
    srcSet: `${R}/guidelines/${n}-960.webp 960w, ${R}/guidelines/${n}-2560.webp 2560w`,
    w: 2560,
    h: 1440,
    alt: `reql brand guidelines, page ${i + 1} of 28`,
  };
});

/** Which part of the guidelines a page belongs to (pages are 1-based). */
export function guideSection(page: number) {
  if (page >= 3 && page <= 10) return "Logo";
  if (page >= 11 && page <= 14) return "Colour";
  if (page >= 15 && page <= 18) return "Typography";
  if (page >= 19 && page <= 20) return "Graphic language";
  if (page >= 21 && page <= 27) return "Applications";
  if (page === 2) return "Contents";
  return "";
}

const post = (n: string, w: number, h: number, alt: string): Shot => ({ src: `${R}/social/${n}.webp`, w, h, alt });

export const SOCIAL: Shot[] = [
  post("01", 798, 998, "Launch post: Introducing. New identity. Same promise."),
  post("02", 798, 998, "Launch post: reql, now backed by CredAble."),
  post("03", 999, 999, "Launch post: New identity, new chapter. reql and CredAble are joining hands."),
  post("04", 798, 998, "Teaser: Regulation, in a new light. Our new identity is almost here."),
  post("05", 562, 999, "Story: a note from Aisha, founder and CEO of reql."),
  post("06", 562, 999, "Story: New identity, new chapter, backed by CredAble."),
  post("07", 999, 999, "Carousel cover: Introducing a new identity."),
  post("08", 999, 999, "Carousel: All regulators, one place. RBI, SEBI, IRDAI, IFSCA and more."),
  post("09", 999, 999, "Carousel: Ask any question. Get sourced answers."),
  post("10", 999, 999, "Carousel: Always scanning. Never miss a circular."),
  post("11", 999, 999, "Carousel: Down to the clause. Know exactly what applies."),
  post("12", 999, 999, "Carousel: the reql logo. New identity, same promise."),
  post("13", 999, 999, "Carousel close: reql, backed by CredAble."),
];

const wide = (dir: string, n: string, h: number, alt: string): Shot => ({
  src: `${R}/${dir}/${n}.webp`,
  srcSet: wideSrcSet(`${R}/${dir}/${n}.webp`, 1680),
  w: 1680,
  h,
  alt,
});

export const PRODUCT: Shot[] = [
  wide("product", "1", 1050, "Ask reql, start screen: ask about any RBI, SEBI or MCA rule."),
  wide("product", "2", 1050, "Ask reql, an answer: a direct answer, what to keep in mind and the regulations it comes from."),
  wide("product", "3", 1050, "A regulation's obligations, each with why it applies, an owner and evidence, beside the source document."),
  wide("product", "4", 1050, "Design system: buttons in every type, size and state."),
  wide("product", "5", 1050, "Design system: selects, toasts, badges and the Ask reql button."),
];

export const WEBSITE: Shot[] = [
  wide("web", "1", 919, "reql.ai homepage hero: Review policies against the regulations that apply, with the product inside."),
  wide("web", "2", 918, "reql.ai: every regulation you track, one workspace."),
  wide("web", "3", 918, "reql.ai: manage one organisation, or review many clients."),
  wide("web", "4", 918, "reql.ai closing call to action: see which clauses may need another look."),
];

/** The section of every guidelines page, in order, for the book's label. */
export const GUIDE_SECTIONS = GUIDE_PAGES.map((_, i) => guideSection(i + 1));
