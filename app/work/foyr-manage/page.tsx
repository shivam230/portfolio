import type { Metadata } from "next";
import BackToTop from "@/components/BackToTop";
import BeamButton from "@/components/BeamButton";
import BackLink from "@/components/case/BackLink";
import Carousel from "@/components/case/Carousel";
import Dial from "@/components/case/Dial";
import HeroShow from "@/components/case/HeroShow";
import NextUp from "@/components/case/NextUp";
import SoundSwitch from "@/components/case/SoundSwitch";
import { projects, socials } from "@/lib/data";
import { caseJsonLd, ldJson, seoFor } from "@/lib/seo";
import { pageMeta } from "@/lib/site";
import { heroSlides } from "@/lib/hero-slides";
import { CHAPTERS, DESKTOP, LEDE, MOBILE, SITE_URL } from "@/lib/foyr";
import "../case.css";
import "./foyr.css";

/** The hero: this cover, then every image on the page in order. */
const HERO = heroSlides(DESKTOP, MOBILE);

export const metadata: Metadata = pageMeta({
  path: "/work/foyr-manage",
  ...seoFor("/work/foyr-manage"),
  socialTitle: "Foyr Manage - Shivam Itankar",
  card: LEDE,
  image: "/og/foyr-manage.jpg",
});

function VisitSite() {
  return (
    <BeamButton className="cs-visit" href={SITE_URL} external>
      Visit Website
    </BeamButton>
  );
}

const PROJECT = projects.find((p) => p.slug === "foyr-manage")!;
const LD = caseJsonLd({
  path: "/work/foyr-manage",
  name: "Foyr Manage",
  description: seoFor("/work/foyr-manage").description,
  image: "/og/foyr-manage.jpg",
  year: PROJECT.year,
  services: PROJECT.services,
  client: { name: "Foyr", url: "https://foyr.com" },
});

export default function FoyrManageCase() {
  return (
    <div className="cs fm">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(LD)} />
      <Dial chapters={CHAPTERS} back={{ list: "work", item: "foyr-manage" }} />
      <SoundSwitch />
      <main className="cs-main">
        <div className="cs-col">
          {/* Overview */}
          <section id="overview" className="cs-top" aria-labelledby="cs-title">
            <div className="cs-head">
              <BackLink className="cs-back enter" list="work" item="foyr-manage" />
              <div className="cs-titlerow enter" style={{ ["--d" as string]: "60ms" }}>
                <h1 id="cs-title" className="cs-title">
                  Foyr Manage
                </h1>
                <VisitSite />
              </div>
              <p className="cs-p enter" style={{ ["--d" as string]: "140ms" }}>
                {LEDE}
              </p>
              <div className="case-meta cs-meta enter" style={{ ["--d" as string]: "200ms" }}>
                {["Website", "Framer"].map((s) => (
                  <span className="pill" key={s}>
                    {s}
                  </span>
                ))}
                <span className="row-year">2026</span>
              </div>
            </div>
            <HeroShow className="tile cs-hero enter" style={{ ["--d" as string]: "280ms" }} slides={HERO}>
              <img className="fm-hero-logo" src="/work/foyr-manage/brand/foyr-manage.svg" width={339} height={53} alt="Foyr Manage" />
            </HeroShow>
          </section>

          {/* Brief */}
          <section id="brief" className="cs-sec cs-two" data-reveal aria-label="Brief">
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Brief</h2>
              <p className="cs-p">
                Design and build the launch site for Foyr Manage, an AI project manager for interior designers.
              </p>
            </div>
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Target Audience</h2>
              <p className="cs-p">Interior designers and contractors.</p>
            </div>
          </section>

          {/* The site, on desktop then on mobile */}
          <section id="desktop" className="cs-sec" data-reveal aria-labelledby="h-site">
            <div className="cs-text cs-rise">
              <h2 id="h-site" className="cs-h2">
                Design &amp; Framer Development
              </h2>
              <p className="cs-p">
                Designed and developed in Framer, the site turns an AI product into a designer’s day: the cost of
                chasing approvals, one workflow from first inquiry to final payment, and AI agents that handle the
                follow-ups while the designer approves every step. Every section is laid out for desktop and mobile.
              </p>
            </div>
            <div className="cs-rise" style={{ ["--car-gap" as string]: "24px" }}>
              <Carousel shots={DESKTOP} label="Website on desktop" kind="wide" />
            </div>
            <div
              id="mobile"
              className="fm-mobile cs-rise"
              style={{ ["--car-h" as string]: "476px", ["--car-h-sm" as string]: "400px", ["--car-gap" as string]: "20px" }}
            >
              <Carousel shots={MOBILE} label="Website on mobile" kind="phones" />
            </div>
          </section>

          <NextUp from="/work/foyr-manage" />

          <footer className="footer cs-foot" data-reveal>
            <p>
              © 2026 Shivam Itankar ·{" "}
              <a className="link" href={socials.studio} target="_blank" rel="noopener noreferrer">
                Studio 4by5
              </a>
              , Pune
            </p>
            <BackToTop />
          </footer>
        </div>
      </main>
    </div>
  );
}
