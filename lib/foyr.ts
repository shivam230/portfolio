/*
 * The Foyr Manage case study: chapters for the dial, links, and every piece of
 * media on the page. Media were exported from Figma (Visualsby_shivam ›
 * Portfolio › v8 · Case study — Foyr Manage).
 */
import { wideSrcSet, type Shot } from "./case";

export const CHAPTERS = [
  { id: "overview", label: "Overview" },
  { id: "brief", label: "Brief" },
  { id: "desktop", label: "Desktop" },
  { id: "mobile", label: "Mobile" },
] as const;

export const SITE_URL = "https://marketing.foyr.com/manage";

export const LEDE = "Launch site for Foyr’s agentic project management platform for interior designers.";

const F = "/work/foyr-manage";

const desk = (n: number, alt: string): Shot => ({
  src: `${F}/desktop/${String(n).padStart(2, "0")}.webp`,
  srcSet: wideSrcSet(`${F}/desktop/${String(n).padStart(2, "0")}.webp`, 1680),
  w: 1680,
  h: 918,
  alt: `Foyr Manage site, desktop: ${alt}`,
});

export const DESKTOP: Shot[] = [
  desk(1, "hero. Your projects keep moving, even when you’re not, over the project schedule."),
  desk(2, "integrations. Works with what you already use."),
  desk(3, "the built-in AI agent. They work like a team, 24×7: agent powers, superpowers and superintelligence."),
  desk(4, "one workflow from leads to tracking. Turn inquiries into tracked leads."),
  desk(5, "three ways to work: UI mode, chat mode and voice mode."),
  desk(6, "the AI agents for projects and tasks, design, sourcing, email and scheduling."),
];

const phone = (n: number, alt: string): Shot => ({
  src: `${F}/mobile/${String(n).padStart(2, "0")}.webp`,
  w: 660,
  h: 1428,
  alt: `Foyr Manage site, mobile: ${alt}`,
});

export const MOBILE: Shot[] = [
  phone(1, "hero. Your projects keep moving, even when you’re not."),
  phone(2, "one connected workflow, from first inquiry to final payment."),
  phone(3, "the built-in AI agent. They work like a team, 24×7."),
  phone(4, "the website AI agent turns visitors into qualified leads, automatically."),
  phone(5, "AI that does the work: your 24/7 AI project team."),
  phone(6, "integrations. Works with what you already use."),
  phone(7, "three ways to work. Full project management, with AI when you want it."),
];
