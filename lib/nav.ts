/** The site's sections, in order: the home page's wheel, and the phone menu on every page. */
export const NAV = [
  { id: "intro", label: "Intro" },
  { id: "work", label: "Work" },
  { id: "builds", label: "Builds" },
  { id: "film", label: "Film" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
] as const;

export type NavId = (typeof NAV)[number]["id"];

export const navLabel = (id: NavId) => NAV.find((n) => n.id === id)!.label;
