export const EMAIL = "contact@studio4by5.com";
export const PHONE = { display: "+91 73505 77474", href: "tel:+917350577474" };
// Swap for a Cal.com / Calendly link when you have one.
export const BOOK_URL = `mailto:${EMAIL}?subject=${encodeURIComponent("Let's talk")}`;

export type Project = {
  slug: string;
  name: string;
  services: string[];
  year: string;
  summary: string;
  link?: { label: string; href: string };
};

export const projects: Project[] = [
  {
    slug: "reql",
    name: "reql",
    services: ["Branding", "Website", "Product design"],
    year: "2026",
    summary:
      "A new identity, website and product UI for an AI regulatory-intelligence platform for Indian financial institutions. A CredAble company.",
    link: { label: "reql.ai", href: "https://reql.ai" },
  },
  {
    slug: "chairside",
    name: "Chairside",
    services: ["Product design", "Android", "Build"],
    year: "2026",
    summary: "My own app. Dental case photos that file themselves to Google Drive, so the phone gallery stays clean.",
    link: {
      label: "Google Play",
      href: "https://play.google.com/store/apps/details?id=io.github.shivam230.chairside&pcampaignid=web_share",
    },
  },
  {
    slug: "foyr-manage",
    name: "Foyr Manage",
    services: ["Website"],
    year: "2026",
    summary: "Launch site for Foyr's agentic project management platform for interior designers.",
    link: { label: "foyr.com", href: "https://foyr.com" },
  },
];

export type Store = "appstore" | "playstore" | "web" | "instagram" | null;

export type App = {
  name: string;
  line: string;
  store: Store;
  /** When an app is on more than one store: every mark, in order */
  stores?: Exclude<Store, null>[];
  href?: string;
  /** A detail page on this site; when set, the row opens it instead of the store. */
  page?: string;
};

// Every app opens its detail page; Chairside's is its case study.
/** One line under a section's name where the site points to the section itself (the Next block after a list's last page). */
export const BUILDS_LINE = "Apps and experiments I ship off the clock.";
export const FILM_LINE = "I shoot, edit, direct and script.";

export const apps: App[] = [
  { name: "Chairside", line: "Dental photos that file themselves to Drive", store: "playstore", stores: ["playstore", "appstore"], href: "https://play.google.com/store/apps/details?id=io.github.shivam230.chairside&pcampaignid=web_share", page: "/work/chairside" },
  { name: "Wind Chime", line: "A wind chime that lives on your desktop", store: "appstore", href: "https://apps.apple.com/in/app/windchime-widget/id6798361376?mt=12", page: "/apps/wind-chime" },
  { name: "Water Loop", line: "Ring toss, but you tilt to steer", store: "appstore", href: "https://apps.apple.com/in/app/water-ring-hoop/id6800396544", page: "/apps/water-loop" },
  { name: "Cursor Travel", line: "How far your cursor went in real life", store: "appstore", href: "https://apps.apple.com/in/app/cursor-travel/id6807822415?mt=12", page: "/apps/cursor-travel" },
  { name: "Pen Fight", line: "The last bench sport, on a cliff", store: "appstore", href: "https://apps.apple.com/in/app/pen-fight-ledge/id6804413432", page: "/apps/pen-fight" },
  { name: "ScriptFloww", line: "A writing tool with a 7-second reset", store: "appstore", href: "https://apps.apple.com/in/app/scriptfloww/id6807385527", page: "/apps/scriptfloww" },
  { name: "Commit Font", line: "Type a word, get contribution-graph art", store: "web", href: "https://shivam230.github.io/commit-art/", page: "/apps/commit-font" },
  { name: "Stamp Font", line: "Every letter, a postage stamp", store: "web", href: "https://shivam230.github.io/poste/", page: "/apps/stamp-font" },
  { name: "PSP Spidey", line: "A PSP 3004 turned desk buddy", store: "instagram", href: "https://www.instagram.com/reel/DbVVnLtIU-M/", page: "/apps/psp-spidey" },
  { name: "Clock It", line: "Work in progress", store: "web", href: "https://clockitcounter.netlify.app", page: "/apps/clock-it" },
];

export const services = ["Branding", "Websites", "Product design", "Apps", "Film"];

/** Film: three reels shown as thumbnails under @visualsby_shivam; each opens on Instagram.
 *  Covers come from the Figma Film frame, exported at 4× into public/film/. */
export type Film = { title: string; href: string; thumb: string };
export const films: Film[] = [
  { title: "Dry Phase Ep 3", href: "https://www.instagram.com/reel/DX9dzA-NszH/", thumb: "/film/dry-phase-ep-3.webp" },
  { title: "Claude Anthem", href: "https://www.instagram.com/reel/DYkJGauqZNH/", thumb: "/film/claude-anthem.webp" },
  { title: "Cinematic Trek", href: "https://www.instagram.com/reel/DgKIEHHoyJf/", thumb: "/film/cinematic-trek.webp" },
];

export const socials = {
  linkedin: "https://www.linkedin.com/in/shivam-itankar-40576218b",
  instagram: "https://www.instagram.com/visualsby_shivam/",
  x: "https://x.com/ShivamItankar02",
  studio: "https://www.studio4by5.com",
};
