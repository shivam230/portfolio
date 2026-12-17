/*
 * What each page says to search engines: a title written for what people search
 * (kept under ~60 characters so Google shows it whole), a description of ~140-160
 * characters, and the structured data that tells Google what the page is about.
 * Social cards keep the shorter "<name> - Shivam Itankar" titles (lib/site pageMeta).
 */
import { NAME, SITE } from "./site";

export type Seo = { title: string; description: string };

export const SEO: Record<string, Seo> = {
  "/work/reql": {
    title: "reql: Brand, Website & Product Design for an AI RegTech",
    description:
      "Case study: a new brand identity, marketing website and product UI for reql, an AI regulatory-intelligence platform for India's financial institutions.",
  },
  "/work/chairside": {
    title: "Chairside: Dental Case-Record App, Brand & Product Design",
    description:
      "Case study: Chairside, a case-record app for dental postgraduates in India. Branding, product design and build, live on Google Play and the App Store.",
  },
  "/work/foyr-manage": {
    title: "Foyr Manage: Launch Website Designed & Built in Framer",
    description:
      "Case study: the launch website for Foyr Manage, Foyr's agentic project management platform for interior designers, designed and developed in Framer.",
  },
  "/apps/wind-chime": {
    title: "Wind Chime: A Desktop Wind Chime Widget for Mac",
    description:
      "A wind chime that sits on your Mac's desktop and rings softly while you work. A tiny widget, designed and built by Shivam Itankar. On the Mac App Store.",
  },
  "/apps/water-loop": {
    title: "Water Loop: The Water Ring Toss Game for iPhone",
    description:
      "The water-filled ring-toss toy from childhood, rebuilt for the phone: pump the water to float the rings onto two pegs. An iOS game on the App Store.",
  },
  "/apps/cursor-travel": {
    title: "Cursor Travel: How Far Your Mouse Moves, in Real Distance",
    description:
      "A Mac menu-bar app that measures how far your cursor travels in real centimetres, not pixels, and maps the route it took. On the Mac App Store.",
  },
  "/apps/pen-fight": {
    title: "Pen Fight: The School Bench Pen Fight Game, for iPhone",
    description:
      "A cinematic take on the pen fight game we played on school benches, now fought on the edge of a cliff. An iOS game, designed and built by Shivam Itankar.",
  },
  "/apps/scriptfloww": {
    title: "ScriptFloww: The Writing App That Wipes Your Page",
    description:
      "A text editor that wipes the page if you stop typing for 7 seconds. No backspace, no copy-paste: just keep writing. An iOS writing app on the App Store.",
  },
  "/apps/commit-font": {
    title: "Commit Font: Turn Words into GitHub Contribution Graph Art",
    description:
      "Type a word and it becomes a GitHub contribution graph that spells it out. A web tool inspired by GitHub's commit calendar, by Shivam Itankar.",
  },
  "/apps/stamp-font": {
    title: "Stamp Font: An Alphabet Made of Real Postage Stamps",
    description:
      "A font where every letter is a real postage stamp from a country that starts with it, like I for India. Type a word and see it stamped, in the browser.",
  },
  "/apps/psp-spidey": {
    title: "PSP Spidey: An Old PSP 3004 Turned Desk Companion",
    description:
      "An old PSP 3004 revived as a desk pet, with giant expressive eyes and moods of its own. Running a Lua script, prototyped in the browser first.",
  },
  "/apps/clock-it": {
    title: "Clock It: A Camera Counter for the Gen Z Clock It Move",
    description:
      "Counts how many times you tap your index finger to your thumb in 30 seconds, using your camera. A web app for the Gen Z clock it move, in progress.",
  },
};

export const seoFor = (path: string): Seo => {
  const s = SEO[path];
  if (!s) throw new Error(`No SEO entry for ${path}`);
  return s;
};

/** How an app is filed for search engines (schema.org SoftwareApplication). */
export const APP_KIND: Record<string, { category: string; os: string } | null> = {
  "wind-chime": { category: "LifestyleApplication", os: "macOS" },
  "water-loop": { category: "GameApplication", os: "iOS" },
  "cursor-travel": { category: "UtilitiesApplication", os: "macOS" },
  "pen-fight": { category: "GameApplication", os: "iOS" },
  scriptfloww: { category: "ProductivityApplication", os: "iOS" },
  "commit-font": { category: "DesignApplication", os: "Web" },
  "stamp-font": { category: "DesignApplication", os: "Web" },
  "clock-it": { category: "EntertainmentApplication", os: "Web" },
  // A hardware experiment, not something to download
  "psp-spidey": null,
};

const PERSON = { "@id": `${SITE}/#person` };

/** "Shivam Itankar › <page>": the trail Google can show above the result. */
function breadcrumb(path: string, name: string) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${SITE}${path}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: NAME, item: SITE },
      { "@type": "ListItem", position: 2, name, item: `${SITE}${path}` },
    ],
  };
}

/** A case study: the work itself, who made it, and for whom. */
export function caseJsonLd(p: {
  path: string;
  name: string;
  description: string;
  image: string;
  year: string;
  services: string[];
  client?: { name: string; url?: string };
}) {
  const url = `${SITE}${p.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: seoFor(p.path).title,
        description: p.description,
        isPartOf: { "@id": `${SITE}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        primaryImageOfPage: `${SITE}${p.image}`,
        mainEntity: { "@id": `${url}#work` },
        inLanguage: "en",
      },
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name: p.name,
        headline: seoFor(p.path).title,
        description: p.description,
        image: `${SITE}${p.image}`,
        url,
        dateCreated: p.year,
        creator: PERSON,
        author: PERSON,
        keywords: p.services.join(", "),
        ...(p.client ? { about: { "@type": "Organization", name: p.client.name, ...(p.client.url ? { url: p.client.url } : {}) } } : {}),
      },
      breadcrumb(p.path, p.name),
    ],
  };
}

/** An app or experiment page: the software itself where there is one to get. */
export function appJsonLd(a: {
  slug: string;
  name: string;
  description: string;
  year: string;
  /** Where to get it: the store or the live site */
  getUrl?: string;
}) {
  const path = `/apps/${a.slug}`;
  const url = `${SITE}${path}`;
  const kind = APP_KIND[a.slug];
  const image = `${SITE}/og/apps/${a.slug}.jpg`;
  const work = kind
    ? {
        "@type": "SoftwareApplication",
        "@id": `${url}#app`,
        name: a.name,
        description: a.description,
        applicationCategory: kind.category,
        operatingSystem: kind.os,
        image,
        url,
        ...(a.getUrl ? { installUrl: a.getUrl, sameAs: a.getUrl } : {}),
        dateCreated: a.year,
        creator: PERSON,
        author: PERSON,
      }
    : {
        "@type": "CreativeWork",
        "@id": `${url}#app`,
        name: a.name,
        description: a.description,
        image,
        url,
        dateCreated: a.year,
        creator: PERSON,
        author: PERSON,
      };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: seoFor(path).title,
        description: a.description,
        isPartOf: { "@id": `${SITE}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        primaryImageOfPage: image,
        mainEntity: { "@id": `${url}#app` },
        inLanguage: "en",
      },
      work,
      breadcrumb(path, a.name),
    ],
  };
}

/** Structured data goes in a script tag; "<" is escaped so the JSON can never close it. */
export const ldJson = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
