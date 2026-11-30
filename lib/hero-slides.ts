import type { Shot } from "./case";

/** One image in a project hero's slideshow, as little as the browser needs to show it. */
export type Slide = { src: string; srcSet?: string; fit: "cover" | "contain" };

const HERO = 16 / 9;

/**
 * Every image a project page shows, in page order, for its hero. Images close to the
 * hero's 16:9 fill it; the rest (phone screens, posts) sit whole in the middle of it.
 */
export const heroSlides = (...sets: Shot[][]): Slide[] =>
  sets.flat().map((s) => ({
    src: s.src,
    ...(s.srcSet ? { srcSet: s.srcSet } : {}),
    fit: Math.abs(s.w / s.h - HERO) / HERO < 0.12 ? "cover" : "contain",
  }));
