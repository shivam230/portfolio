/** One image in a case study: a carousel item, a book page or a slide. */
export type Shot = { src: string; w: number; h: number; alt: string; srcSet?: string; sizes?: string };

/*
 * Wide screenshots (1680px) also come at 840px (`-840.webp` beside each file).
 * They show at most 840 CSS px wide, so a phone or a 1× screen takes the small
 * one and a 2× desktop the full one.
 */
export const wideSrcSet = (src: string, w: number) => `${src.replace(/\.webp$/, "-840.webp")} 840w, ${src} ${w}w`;
export const WIDE_SIZES = "(max-width: 900px) calc(100vw - 40px), 840px";
