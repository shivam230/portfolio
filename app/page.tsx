import type { Metadata } from "next";
import Crown, { type CrownItem, type CrownSection } from "@/components/crown/Crown";
import Hero from "@/components/Hero";
import { apps, EMAIL, FILM_LINE, films, PHONE, projects, services, socials } from "@/lib/data";
import { navLabel } from "@/lib/nav";
import { personJsonLd } from "@/lib/site";
import "./crown.css";

// Title, description and social cards come from the root layout.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** The site: one section at a time, turned like a watch crown. */
export default function Home() {
  const sections: CrownSection[] = [
    { id: "intro", label: navLabel("intro"), items: [] },
    {
      id: "work",
      label: navLabel("work"),
      items: projects.map((p) => ({ name: p.name, href: `/work/${p.slug}`, pills: p.services, year: p.year, arrow: "right" })),
    },
    {
      id: "builds",
      label: navLabel("builds"),
      items: apps.map(
        (a): CrownItem => ({
          name: a.name,
          line: a.line,
          href: a.page ?? a.href,
          external: !a.page,
          mark: (a.stores ?? a.store ?? undefined) as CrownItem["mark"],
          arrow: a.page ? "right" : a.href ? "upright" : undefined,
        }),
      ),
    },
    {
      id: "film",
      label: navLabel("film"),
      items: [
        { name: "@visualsby_shivam", line: FILM_LINE, href: socials.instagram, external: true, mark: "instagram", arrow: "upright" },
      ],
      thumbs: films.map((f) => ({ href: f.href, src: f.thumb, title: f.title })),
    },
    { id: "services", label: navLabel("services"), items: services.map((s) => ({ name: s })) },
    {
      id: "contact",
      label: navLabel("contact"),
      items: [
        { name: "Email", line: EMAIL, href: `mailto:${EMAIL}`, arrow: "upright" },
        { name: "Phone", line: PHONE.display, href: PHONE.href, arrow: "upright" },
        { name: "LinkedIn", line: "Shivam Itankar", href: socials.linkedin, external: true, arrow: "upright" },
        { name: "Instagram", line: "@visualsby_shivam", href: socials.instagram, external: true, arrow: "upright" },
        { name: "X", line: "@ShivamItankar02", href: socials.x, external: true, arrow: "upright" },
      ],
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }} />
      <Crown sections={sections} intro={<Hero />} />
    </>
  );
}
