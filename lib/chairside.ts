/*
 * The Chairside case study: chapters for the dial, links, and every piece of
 * media on the page. Media were exported from Figma (Visualsby_shivam ›
 * Portfolio › v7 · Case study - Chairside, and the ChairSide file itself).
 */
import type { Shot } from "./case";

export const CHAPTERS = [
  { id: "overview", label: "Overview" },
  { id: "brief", label: "Brief" },
  { id: "identity", label: "Identity" },
  { id: "product", label: "Product" },
  { id: "screenshots", label: "Screenshots" },
  { id: "social", label: "Social media" },
  { id: "pitch", label: "Pitch" },
] as const;

export const PLAY_URL = "https://play.google.com/store/apps/details?id=io.github.shivam230.chairside&pcampaignid=web_share";
export const APP_STORE_URL = "https://apps.apple.com/app/chairside-dental-records/id6825776560";
/** The Chairside site (support, privacy, terms); the pitch deck points here too. */
export const SITE_URL = "https://shivam230.github.io/chairside-site/";

export const LEDE =
  "A case-record app for dental postgraduates in India, built to keep patient photos out of the gallery.";

const C = "/work/chairside";

/** The mark, built up: smile + dental chair + patient + camera click. */
export const MARK_STEPS = [
  { src: `${C}/mark/1-smile.svg`, label: "Smile" },
  { src: `${C}/mark/2-dental-chair.svg`, label: "Dental Chair" },
  { src: `${C}/mark/3-patient.svg`, label: "Patient" },
  { src: `${C}/mark/4-camera-click.svg`, label: "Camera Click" },
] as const;

export const SWATCHES = [
  { name: "Navy", hex: "#0F0053" },
  { name: "Navy top", hex: "#160A5E" },
  { name: "Glow", hex: "#4A35FF" },
  { name: "Coral", hex: "#FF4D5A" },
  { name: "Paper", hex: "#F2EEE8" },
] as const;

/*
 * The phone and post strips show each picture at a fixed height (see the
 * --car-h values on the page), so a picture's width there is known. Each one
 * also comes as a smaller copy beside it (-540 or -640), and phones and 1x
 * screens take that one; the full-size file stays for the full-screen reader.
 */
const strip = (src: string, w: number, h: number, small: number, tall: number, tallSm: number) => ({
  srcSet: `${src.replace(/\.webp$/, `-${small}.webp`)} ${small}w, ${src} ${w}w`,
  sizes: `(max-width: 639px) ${Math.round((tallSm * w) / h)}px, ${Math.round((tall * w) / h)}px`,
});

const screen = (n: number, alt: string): Shot => ({
  src: `${C}/screens/${String(n).padStart(2, "0")}.webp`,
  ...strip(`${C}/screens/${String(n).padStart(2, "0")}.webp`, 780, 1688, 540, 476, 400),
  w: 780,
  h: 1688,
  alt: `Chairside app, ${alt} (demo data).`,
});

export const SCREENS: Shot[] = [
  screen(1, "Home: recent cases and Drive backup status"),
  screen(2, "camera with the shot list and pre-op overlay"),
  screen(3, "new patient details"),
  screen(4, "patient page, every photo backed up to Drive"),
  screen(5, "case report"),
  screen(6, "visit compared with the pre-op"),
  screen(7, "cases and the log book"),
  screen(8, "exporting the log book as PDF or Excel"),
];

const play = (n: number, alt: string): Shot => ({
  src: `${C}/play/${String(n).padStart(2, "0")}.webp`,
  ...strip(`${C}/play/${String(n).padStart(2, "0")}.webp`, 1080, 1920, 640, 473, 420),
  w: 1080,
  h: 1920,
  alt: `Play Store screenshot ${n} of 5: ${alt}`,
});

export const PLAY: Shot[] = [
  play(1, "Your dental photos. Automatically organised on Drive."),
  play(2, "Every photo. Organised automatically."),
  play(3, "Generate report and log book in one tap."),
  play(4, "Compare with pre-op, before and after."),
  play(5, "Reminders, so you never miss a follow-up."),
];

const post = (n: number, alt: string): Shot => ({
  src: `${C}/social/${String(n).padStart(2, "0")}.webp`,
  ...strip(`${C}/social/${String(n).padStart(2, "0")}.webp`, 1080, 1350, 640, 333, 300),
  w: 1080,
  h: 1350,
  alt: `Social post: ${alt}`,
});

export const SOCIAL: Shot[] = [
  post(1, "the Chairside logo. Keep patients out of your gallery."),
  post(2, "clinical photos, automatically backed up to your own Google Drive."),
  post(3, "POV: mom asks you to show Diwali pics, but you’re a dentist."),
  post(4, "designed and built for UG and PG dentists."),
  post(5, "every weekend: 60 photos of teeth, 12 patients, zero names."),
  post(6, "files every photo itself into your own Drive."),
  post(7, "Sunday, 1:30 am: 14 cases, 200+ photos and multiple reports."),
  post(8, "generate case reports in just one tap."),
  post(9, "20 patients in the OPD? Shoot first, name later."),
  post(10, "no signal in the OPD? Your photos stay safe."),
  post(11, "log book due on Monday? It’s already done."),
  post(12, "missed the mandibular again? The checklist didn’t."),
  post(13, "POV: HOD asks for the pre-op."),
  post(14, "POV: your gallery made a memory."),
];

export const DECK_SECTIONS = [
  "Cover",
  "Problem · privacy",
  "Problem · time",
  "Solution",
  "Product",
  "Google AI",
  "Architecture",
  "Impact",
  "Market",
  "Business model",
  "Competition",
  "Traction and roadmap",
  "Team",
  "Ask",
];

/* The pitch deck, 14 slides at 16:9. Small for the page, large for the reader. */
export const DECK: Shot[] = DECK_SECTIONS.map((name, i) => {
  const n = String(i + 1).padStart(2, "0");
  return {
    src: `${C}/deck/${n}-960.webp`,
    srcSet: `${C}/deck/${n}-960.webp 960w, ${C}/deck/${n}-1920.webp 1920w`,
    w: 1920,
    h: 1080,
    alt: `Chairside pitch deck, slide ${i + 1} of 14: ${name}.`,
  };
});
