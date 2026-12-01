import type { Metadata } from "next";
import { EMAIL, socials } from "./data";

/** The site's one address. Every build on Vercel points canonicals, the sitemap and
 * social cards here; the bare domain and the old .vercel.app link redirect to it. */
export const DOMAIN = "www.visualsbyshivam.com";
export const SITE = process.env.VERCEL ? `https://${DOMAIN}` : "http://localhost:3000";

export const NAME = "Shivam Itankar";
export const TITLE = "Shivam Itankar - Creative Design Engineer";
export const DESCRIPTION =
  "I take SaaS products from logo to launch. Brand design, product design and development, from Pune. Off the clock, I ship my own apps and shoot films.";
export const TWITTER = "@ShivamItankar02";

/**
 * A page's own metadata: its canonical address, and the social card that shows
 * when the link is shared (title, line and a 1200×630 picture of the work).
 * Next replaces nested objects rather than merging them, so every page sets the
 * whole card here instead of inheriting half of the root's.
 */
export function pageMeta({
  path,
  title,
  description,
  card,
  image,
}: {
  path: string;
  title: string;
  /** For search results: a little fuller than the card line */
  description: string;
  /** The line on the social card */
  card: string;
  /** 1200×630, in /public */
  image: string;
}): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", url: path, siteName: NAME, locale: "en_IN", title, description: card, images },
    twitter: { card: "summary_large_image", site: TWITTER, creator: TWITTER, title, description: card, images },
  };
}

/** Who this site is about, for search engines (schema.org Person + WebSite). */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE}/#person`,
        name: NAME,
        url: SITE,
        image: `${SITE}/icon-512.png`,
        jobTitle: "Creative Design Engineer",
        description: DESCRIPTION,
        email: `mailto:${EMAIL}`,
        address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
        worksFor: { "@type": "Organization", name: "Studio 4by5", url: socials.studio },
        knowsAbout: ["Brand design", "Product design", "Web design", "App development", "Film"],
        sameAs: [socials.linkedin, socials.instagram, socials.x, socials.studio],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: SITE,
        name: NAME,
        description: DESCRIPTION,
        publisher: { "@id": `${SITE}/#person` },
        inLanguage: "en",
      },
    ],
  };
}
