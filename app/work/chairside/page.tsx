import type { Metadata } from "next";
import BackToTop from "@/components/BackToTop";
import BeamButton from "@/components/BeamButton";
import BackLink from "@/components/case/BackLink";
import Carousel from "@/components/case/Carousel";
import Dial from "@/components/case/Dial";
import HeroShow from "@/components/case/HeroShow";
import NextUp from "@/components/case/NextUp";
import Flipbook from "@/components/case/Flipbook";
import SoundSwitch from "@/components/case/SoundSwitch";
import { projects, socials } from "@/lib/data";
import { caseJsonLd, ldJson, seoFor } from "@/lib/seo";
import { pageMeta } from "@/lib/site";
import { heroSlides } from "@/lib/hero-slides";
import {
  APP_STORE_URL,
  CHAPTERS,
  DECK,
  DECK_SECTIONS,
  LEDE,
  MARK_STEPS,
  PLAY,
  PLAY_URL,
  SCREENS,
  SOCIAL,
  SWATCHES,
} from "@/lib/chairside";
import "../case.css";
import "./chairside.css";

/** The hero: this cover, then every image on the page in order. */
const HERO = heroSlides(SCREENS, PLAY, SOCIAL, DECK);

export const metadata: Metadata = pageMeta({
  path: "/work/chairside",
  ...seoFor("/work/chairside"),
  socialTitle: "Chairside - Shivam Itankar",
  card: LEDE,
  image: "/og/chairside.jpg",
});

/** The Chairside lockup: the smile with its coral eye, and the wordmark in Host Grotesk. */
function Lockup({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 271 63" role="img" aria-label="Chairside">
      <path
        d="M10.1035 33.3303C13.0136 38.2178 17.4218 42.0371 22.6738 44.2219C27.926 46.4061 33.7424 46.8398 39.2602 45.4581C44.778 44.0759 49.7034 40.9522 53.3059 36.5501C56.9084 32.1479 58.9962 26.7018 59.2591 21.0195"
        fill="none"
        stroke="#F2EEE8"
        strokeWidth="8.68563"
        strokeLinecap="round"
      />
      <circle cx="4.343" cy="21.091" r="4.343" fill="#FF4D5A" />
      <text
        x="79"
        y="48.3"
        fill="#F2EEE8"
        fontSize="47"
        fontWeight="500"
        textLength="189.5"
        lengthAdjust="spacing"
        style={{ fontFamily: "var(--font-host), ui-sans-serif, system-ui, sans-serif" }}
      >
        Chairside
      </text>
    </svg>
  );
}

function Star() {
  return (
    <svg className="ch-hl-star" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <defs>
        <linearGradient id="ch-star" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FCE38A" />
          <stop offset="1" stopColor="#E0A526" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.45l-5.81 3.05 1.11-6.47L2.6 9.45l6.5-.95L12 2.6z"
        fill="url(#ch-star)"
        stroke="#FCE38A"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The shortlist, as a highlight bar above the title. It jumps to the Pitch chapter. */
function Highlight() {
  return (
    <a className="ch-hl enter" href="#pitch" style={{ ["--d" as string]: "30ms" }}>
      <span className="ch-hl-tag">
        <Star />
        Shortlisted
      </span>
      <span className="ch-hl-text">Google Startup Buildathon India 2026</span>
      <span className="ch-hl-div" aria-hidden="true" />
      <span className="ch-hl-logos">
        <img src="/work/chairside/brand/google-deepmind.webp" width={96} height={13} alt="Google DeepMind" />
        <i aria-hidden="true" />
        <img src="/work/chairside/brand/google-cloud.webp" width={74} height={12} alt="Google Cloud" />
      </span>
    </a>
  );
}

/** Chairside is on both stores: one button each, Play Store first. */
function StoreLinks() {
  return (
    <div className="cs-ctas">
      <BeamButton href={PLAY_URL} external>
        Play Store
      </BeamButton>
      <BeamButton href={APP_STORE_URL} external>
        App Store
      </BeamButton>
    </div>
  );
}

const PROJECT = projects.find((p) => p.slug === "chairside")!;
const LD = caseJsonLd({
  path: "/work/chairside",
  name: "Chairside",
  description: seoFor("/work/chairside").description,
  image: "/og/chairside.jpg",
  year: PROJECT.year,
  services: PROJECT.services,
});

export default function ChairsideCase() {
  return (
    <div className="cs ch">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(LD)} />
      <Dial chapters={CHAPTERS} back={{ list: "work", item: "chairside" }} />
      <SoundSwitch />
      <main className="cs-main">
        <div className="cs-col">
          {/* Overview */}
          <section id="overview" className="cs-top" aria-labelledby="cs-title">
            <div className="cs-head">
              <BackLink className="cs-back enter" list="work" item="chairside" />
              <Highlight />
              <div className="cs-titlerow enter" style={{ ["--d" as string]: "60ms" }}>
                <h1 id="cs-title" className="cs-title">
                  Chairside
                </h1>
                <StoreLinks />
              </div>
              <p className="cs-p enter" style={{ ["--d" as string]: "140ms" }}>
                {LEDE}
              </p>
              <div className="case-meta cs-meta enter" style={{ ["--d" as string]: "200ms" }}>
                {["Branding", "Product Design", "Development"].map((s) => (
                  <span className="pill" key={s}>
                    {s}
                  </span>
                ))}
                <span className="row-year">2026</span>
              </div>
            </div>
            <HeroShow className="tile cs-hero ch-hero enter" style={{ ["--d" as string]: "280ms" }} slides={HERO}>
              <Lockup className="ch-hero-lockup" />
              <div className="ch-stores">
                <a className="ch-store" href={PLAY_URL} target="_blank" rel="noopener noreferrer">
                  <img src="/work/chairside/brand/google-play-badge.webp" width={162} height={54} alt="Live on Google Play" />
                </a>
                <a className="ch-store" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
                  <img src="/work/chairside/brand/app-store-badge.svg" width={162} height={54} alt="Download on the App Store" />
                </a>
              </div>
            </HeroShow>
          </section>

          {/* Brief */}
          <section id="brief" className="cs-sec cs-two" data-reveal aria-label="Brief">
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Brief</h2>
              <p className="cs-p">
                To build an App which automatically saves and organises dental case pictures in dentist’s drive.
              </p>
            </div>
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Target Audience</h2>
              <p className="cs-p">MDS residents in dental colleges, plus BDS interns and clinicians.</p>
            </div>
          </section>

          {/* Identity */}
          <section id="identity" className="cs-sec" data-reveal aria-labelledby="h-identity">
            <div className="cs-text cs-rise">
              <h2 id="h-identity" className="cs-h2">
                Identity
              </h2>
              <p className="cs-p">
                The curve is a smile and the seat of a dental chair at once; the dot above it is the patient leaning
                back; and the dot turns coral for the camera click that puts the case on record.
              </p>
            </div>
            <div className="cs-stack">
              <figure className="tile ch-mk cs-rise" aria-label="How the mark is built">
                <ol className="ch-mk-steps">
                  {MARK_STEPS.map((s, i) => (
                    <li className="ch-mk-step" key={s.label}>
                      {i > 0 && (
                        <span className="ch-mk-op" aria-hidden="true">
                          +
                        </span>
                      )}
                      <span className="ch-mk-item">
                        <img src={s.src} width={160} height={135} alt="" />
                        <span className="ch-mk-label">{s.label}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </figure>
              <div className="cs-pair cs-rise">
                <div className="tile ch-lockup-tile">
                  <Lockup className="ch-lockup-svg" />
                </div>
                <div className="tile ch-tc" aria-label="Typefaces and colours">
                  <div className="ch-tc-type">
                    <p className="ch-tc-face">
                      <span className="ch-tc-aa ch-tc-host" aria-hidden="true">
                        Aa
                      </span>
                      <span className="ch-tc-cap">Host Grotesk · Primary</span>
                    </p>
                    <p className="ch-tc-face">
                      <span className="ch-tc-aa ch-tc-inter" aria-hidden="true">
                        Aa
                      </span>
                      <span className="ch-tc-cap">Inter · Secondary</span>
                    </p>
                  </div>
                  <ul className="ch-tc-colours">
                    {SWATCHES.map((c) => (
                      <li key={c.name}>
                        <span className="ch-tc-sw" style={{ background: c.hex }} title={c.hex} />
                        <span className="ch-tc-name">{c.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Product */}
          <section id="product" className="cs-sec" data-reveal aria-labelledby="h-product">
            <div className="cs-text cs-rise">
              <h2 id="h-product" className="cs-h2">
                Product
              </h2>
              <p className="cs-p">
                Every photo files itself by patient and visit in the dentist’s own Drive, and the case report and log
                book (PDF or Excel) take one tap.
              </p>
            </div>
            <div
              className="cs-rise"
              style={{ ["--car-h" as string]: "476px", ["--car-h-sm" as string]: "400px", ["--car-gap" as string]: "20px" }}
            >
              <Carousel shots={SCREENS} label="Product screens" kind="phones" />
            </div>
          </section>

          {/* App screenshots */}
          <section id="screenshots" className="cs-sec" data-reveal aria-labelledby="h-screenshots">
            <div className="cs-text cs-rise">
              <h2 id="h-screenshots" className="cs-h2">
                App Screenshots
              </h2>
              <p className="cs-p">
                Five Play Store screenshots drawn as one panorama, so the story runs from frame to frame: photos
                organised on Drive, filed automatically, a report and log book in one tap, before and after, and
                follow-up reminders.
              </p>
            </div>
            <div
              className="cs-rise"
              style={{
                ["--car-h" as string]: "473px",
                ["--car-h-sm" as string]: "420px",
                ["--car-gap" as string]: "0px",
                ["--car-gap-sm" as string]: "0px",
              }}
            >
              <Carousel shots={PLAY} label="Play Store screenshots" kind="panorama" />
            </div>
          </section>

          {/* Social media */}
          <section id="social" className="cs-sec" data-reveal aria-labelledby="h-social">
            <div className="cs-text cs-rise">
              <h2 id="h-social" className="cs-h2">
                Social Media Assets
              </h2>
              <p className="cs-p">
                A launch kit for Instagram, LinkedIn and WhatsApp built on one idea: patient photos belong in the case
                file, not the gallery. POVs from the OPD, small wins at the chair, and the playbook that sequenced
                them.
              </p>
            </div>
            <div className="cs-rise">
              <Carousel shots={SOCIAL} label="Social media assets" kind="posts" />
            </div>
          </section>

          {/* Pitch */}
          <section id="pitch" className="cs-sec" data-reveal aria-labelledby="h-pitch">
            <div className="cs-text cs-rise">
              <h2 id="h-pitch" className="cs-h2">
                Pitch
              </h2>
              <p className="cs-p">
                Shortlisted for the City Buildathon at Startup Buildathon India 2026, run with Google DeepMind and
                Google Cloud.
              </p>
            </div>
            <div className="cs-rise">
              <Flipbook
                className="ch-deck"
                pages={DECK}
                title="Chairside pitch deck"
                label="Pitch deck"
                sections={DECK_SECTIONS}
                sizes="(max-width: 1023px) 92vw, 840px"
              />
            </div>
          </section>

          <NextUp from="/work/chairside" />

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
