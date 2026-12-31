import type { Metadata } from "next";
import { EMAIL, socials } from "./data";

/** The site's one address. Every build on Vercel points canonicals, the sitemap and
 * social cards here; the bare domain and the old .vercel.app link redirect to it. */
export const DOMAIN = "www.visualsbyshivam.com";
export const SITE = process.env.VERCEL ? `https://${DOMAIN}` : "http://localhost:3000";

export const NAME = "Shivam Itankar";
/** The name and role, as shared (tab title for social cards). */
export const TITLE = "Shivam Itankar - Creative Design Engineer";
/** The home page's title in search results: what people actually search for. */
export const SEARCH_TITLE = "Shivam Itankar - SaaS Brand, Product & Web Designer, Pune";
export const DESCRIPTION =
  "Creative Design Engineer in Pune. I take SaaS products from logo to launch: brand identity, product design and websites, designed and built end to end.";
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
  socialTitle = title,
  description,
  card,
  image,
}: {
  path: string;
  /** For search results (lib/seo.ts) */
  title: string;
  /** On the shared card; defaults to the search title */
  socialTitle?: string;
  /** For search results: a little fuller than the card line */
  description: string;
  /** The line on the social card */
  card: string;
  /** 1200×630, in /public */
  image: string;
}): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: socialTitle }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", url: path, siteName: NAME, locale: "en_IN", title: socialTitle, description: card, images },
    twitter: { card: "summary_large_image", site: TWITTER, creator: TWITTER, title: socialTitle, description: card, images },
  };
}

/** Who this site is about, for search engines: the home page is his profile page
 * (schema.org ProfilePage), about him (Person), on this website (WebSite). */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${SITE}/#profile`,
        url: SITE,
        name: SEARCH_TITLE,
        description: DESCRIPTION,
        isPartOf: { "@id": `${SITE}/#website` },
        mainEntity: { "@id": `${SITE}/#person` },
        about: { "@id": `${SITE}/#person` },
        inLanguage: "en",
      },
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
        alternateName: ["Visuals by Shivam", "visualsby_shivam"],
        knowsAbout: [
          "Brand identity design", "Product design", "UI/UX design", "Web design", "Framer", "Webflow",
          "SaaS", "iOS app development", "macOS app development", "Motion design", "Filmmaking",
        ],
        sameAs: [socials.linkedin, socials.instagram, socials.x, socials.github, socials.studio, socials.producthunt],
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
