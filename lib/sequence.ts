/*
 * The order a visitor walks through pages with "Next": the Work list, then the
 * Builds list, the same order as on the home page. Each Next block shows the page it
 * opens exactly as that page introduces itself (its title and lede). After the
 * last page of a list, Next opens the following section instead of looping.
 */
import { appPage } from "./app-pages";
import { LEDE as CHAIRSIDE_LEDE } from "./chairside";
import { apps, BUILDS_LINE, FILM_LINE, projects } from "./data";
import { LEDE as FOYR_LEDE } from "./foyr";
import { LEDE as REQL_LEDE } from "./reql";

export type Next = { label: string; name: string; line: string; href: string };

/** Lists on the home page that have their own pages, by section id. */
export type ListId = "work" | "builds";

const WORK_LEDE: Record<string, string> = {
  reql: REQL_LEDE,
  chairside: CHAIRSIDE_LEDE,
  "foyr-manage": FOYR_LEDE,
};

const WORK = projects.map((p) => `/work/${p.slug}`);
const BUILDS = apps.flatMap((a) => (a.page ? [a.page] : []));

/** The last path segment: the key the home page uses for a row (/apps/scriptfloww → scriptfloww). */
export const pageKey = (href: string) => href.split("/").filter(Boolean).pop() ?? "";

/** How a page introduces itself: its title and the line under it. */
function intro(href: string): { name: string; line: string } {
  const key = pageKey(href);
  if (href.startsWith("/work/")) {
    const p = projects.find((x) => x.slug === key);
    return { name: p?.name ?? key, line: WORK_LEDE[key] ?? p?.summary ?? "" };
  }
  const a = appPage(key);
  return { name: a?.title ?? key, line: a?.lede ?? "" };
}

/** Which list a page belongs to. Chairside sits in both; it's a Work case study first. */
export const listOf = (href: string): ListId => (WORK.includes(href) ? "work" : "builds");

export function nextAfter(href: string): Next {
  const list = listOf(href);
  const order = list === "work" ? WORK : BUILDS;
  const at = order.indexOf(href);
  const to = order[at + 1];
  if (to) return { label: list === "work" ? "Next project" : "Next build", href: to, ...intro(to) };
  return list === "work"
    ? { label: "Next section", name: "Builds", line: BUILDS_LINE, href: "/#builds" }
    : { label: "Next section", name: "Film", line: FILM_LINE, href: "/#film" };
}
