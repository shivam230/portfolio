import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AppPageView from "@/components/case/AppPageView";
import { APP_PAGES, appPage } from "@/lib/app-pages";
import { appJsonLd, ldJson, seoFor } from "@/lib/seo";
import { pageMeta } from "@/lib/site";
import "../../work/case.css";
import "../apps.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return APP_PAGES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = appPage(slug);
  if (!a) return {};
  return pageMeta({
    path: `/apps/${a.slug}`,
    ...seoFor(`/apps/${a.slug}`),
    socialTitle: `${a.title} - Shivam Itankar`,
    card: a.lede,
    image: `/og/apps/${a.slug}.jpg`,
  });
}

export default async function AppDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = appPage(slug);
  if (!a) notFound();
  const get = Array.isArray(a.platform) ? a.platform[0]?.href : undefined;
  const ld = appJsonLd({ slug: a.slug, name: a.title, description: seoFor(`/apps/${a.slug}`).description, year: a.year, getUrl: get });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <AppPageView app={a} />
    </>
  );
}
