import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BookCall from "@/components/BookCall";
import EmailButton from "@/components/EmailButton";
import { ChevronLeft, ChevronUpRight } from "@/components/icons";
import { projects } from "@/lib/data";

export function generateStaticParams() {
  // reql, Chairside and Foyr Manage have their own pages under /work.
  const own = ["reql", "chairside", "foyr-manage"];
  return projects.filter((p) => !own.includes(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.name} — Shivam Itankar`, description: p.summary } : {};
}

export default async function Case({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <main className="page">
      <div className="col">
        <div className="hero">
          <a className="back enter" href="/#work">
            <ChevronLeft width={14} height={14} /> All work
          </a>
          <div className="intro">
            <h1 className="h1 enter" style={{ ["--d" as string]: "60ms" }}>{p.name}</h1>
            <div className="case-meta enter" style={{ ["--d" as string]: "140ms" }}>
              {p.services.map((s) => (
                <span className="pill" key={s}>{s}</span>
              ))}
              <span className="row-year">{p.year}</span>
            </div>
            <p className="lede enter" style={{ ["--d" as string]: "220ms" }}>
              {p.summary}
            </p>
            {p.link && (
              <p className="lede enter" style={{ ["--d" as string]: "280ms" }}>
                <a className="link" href={p.link.href} target="_blank" rel="noopener noreferrer">
                  {p.link.label}
                </a>{" "}
                <ChevronUpRight width={12} height={12} style={{ display: "inline", color: "var(--text-3)" }} />
              </p>
            )}
          </div>
          <p className="body enter" style={{ ["--d" as string]: "340ms" }}>
            The full case study is being written. Want the story now? Let&apos;s talk.
          </p>
          <div className="ctas enter" style={{ ["--d" as string]: "400ms" }}>
            <BookCall />
            <EmailButton />
          </div>
        </div>
      </div>
    </main>
  );
}
