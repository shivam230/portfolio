import type { Metadata } from "next";
import Crown, { type CrownItem, type CrownMark, type CrownSection } from "@/components/crown/Crown";
import Hero from "@/components/Hero";
import { apps, EMAIL, films, projects, services, socials } from "@/lib/data";
import "./crown.css";

export const metadata: Metadata = {
  title: "Shivam Itankar — Creative Design Engineer",
  description: "The crown version: one section at a time, turned like a watch crown.",
  // An alternate take on the same content; keep the main page as the one search shows.
  robots: { index: false, follow: true },
};

export default function CrownPage() {
  const sections: CrownSection[] = [
    { id: "intro", label: "Intro", items: [] },
    {
      id: "work",
      label: "Work",
      items: projects.map((p) => ({ name: p.name, href: `/work/${p.slug}`, pills: p.services, year: p.year, arrow: "right" })),
    },
    {
      id: "apps",
      label: "Apps",
      items: apps.map(
        (a): CrownItem => ({
          name: a.name,
          line: a.line,
          href: a.page ?? a.href,
          external: !a.page,
          mark: (a.store ?? undefined) as CrownMark | undefined,
          arrow: a.page ? "right" : a.href ? "upright" : undefined,
        }),
      ),
    },
    {
      id: "film",
      label: "Film",
      items: [
        { name: "@visualsby_shivam", line: "I shoot, edit, direct and script.", href: socials.instagram, external: true, mark: "instagram", arrow: "upright" },
      ],
      thumbs: films.filter((f) => f.thumb).map((f) => ({ href: f.href, src: f.thumb!, alt: f.alt })),
    },
    { id: "services", label: "Services", items: services.map((s) => ({ name: s })) },
    {
      id: "stack",
      label: "Stack",
      items: [
        { name: "Figma", line: "Design and prototypes", mark: "figma" },
        { name: "Claude Code", line: "Build and ship", mark: "claude" },
        { name: "Final Cut Pro", line: "Edit and grade", mark: "finalcut" },
      ],
    },
    {
      id: "contact",
      label: "Contact",
      items: [
        { name: "Email", line: EMAIL, href: `mailto:${EMAIL}`, mark: "email", arrow: "upright" },
        { name: "LinkedIn", line: "Shivam Itankar", href: socials.linkedin, external: true, mark: "linkedin", arrow: "upright" },
        { name: "Instagram", line: "@visualsby_shivam", href: socials.instagram, external: true, mark: "instagram", arrow: "upright" },
        { name: "X", line: "@ShivamItankar02", href: socials.x, external: true, mark: "x", arrow: "upright" },
      ],
    },
  ];
  return <Crown sections={sections} intro={<Hero />} />;
}
