/*
 * The Water Loop app page: chapters for the dial, links, and every piece of
 * media on the page. Designed in Figma (Visualsby_shivam › Portfolio ›
 * v9 · App page — Water Loop).
 */
import type { Shot } from "./case";

export const CHAPTERS = [
  { id: "overview", label: "Overview" },
  { id: "concept", label: "Concept" },
  { id: "liquids", label: "Liquids" },
  { id: "play", label: "Play" },
] as const;

export const APP_STORE_URL = "https://apps.apple.com/in/app/water-ring-hoop/id6800396544";
export const REEL_URL = "https://www.instagram.com/reel/Da40FDjIV_n/";
export const NEXT_URL = "https://apps.apple.com/in/app/cursor-travel/id6807822415?mt=12";

export const LEDE = "The water-filled ring-toss toy from childhood, rebuilt for a real phone and taken somewhere new.";

const F = "/apps/water-loop";

export const REEL = { src: `${F}/reel.mp4`, poster: `${F}/reel-poster.webp`, w: 720, h: 1280 };

const card = (n: number, dir: string, alt: string): Shot => ({
  src: `${F}/${dir}/${String(n).padStart(2, "0")}.webp`,
  w: 660,
  h: 1428,
  alt,
});

export const LIQUIDS: Shot[] = [
  ["Water", "light and floaty"],
  ["Soda", "fizzy and chaotic"],
  ["Honey", "thick and slow"],
  ["Oil & Water", "two layers, two rules"],
  ["Space Gel", "near zero gravity"],
  ["Lava", "heavy and molten"],
  ["Mercury", "fast, heavy, wild"],
].map(([name, feel], i) => card(i + 1, "liquids", `${name}: ${feel}. The game with ${i} of 8 rings landed.`));

export const SHOTS: Shot[] = [
  "Toss rings through 7 living liquids",
  "Pump the jets and land all 8 rings",
  "Each liquid has its own physics",
  "You can tilt to steer as well",
].map((line, i) => card(i + 1, "shots", `App Store screenshot: ${line}.`));
