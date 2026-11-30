import type { Metadata } from "next";
import BackToTop from "@/components/BackToTop";
import { ArrowUpRight } from "@/components/icons";
import BackLink, { ALL_APPS } from "@/components/case/BackLink";
import Carousel from "@/components/case/Carousel";
import Dial from "@/components/case/Dial";
import Reel from "@/components/case/Reel";
import SoundSwitch from "@/components/case/SoundSwitch";
import { socials } from "@/lib/data";
import { APP_STORE_URL, CHAPTERS, LEDE, LIQUIDS, NEXT_URL, REEL, REEL_URL, SHOTS } from "@/lib/water-loop";
import "../../work/case.css";
import "./water-loop.css";

export const metadata: Metadata = {
  title: "Water Loop Game — Shivam Itankar",
  description: `${LEDE} Seven liquids, each with its own physics. On the App Store as Water Ring Hoop.`,
  openGraph: { title: "Water Loop Game — Shivam Itankar", description: LEDE, type: "article", images: [{ url: REEL.poster, width: REEL.w, height: REEL.h }] },
};

// The carousels in Figma: 220 × 476 cards, 20px apart; 400px tall on phones.
const PHONES = { ["--car-h" as string]: "476px", ["--car-h-sm" as string]: "400px", ["--car-gap" as string]: "20px" };

export default function WaterLoopPage() {
  return (
    <div className="cs wl">
      <Dial chapters={CHAPTERS} />
      <SoundSwitch />
      <main className="cs-main">
        <div className="cs-col">
          {/* Overview */}
          <section id="overview" className="cs-top" aria-labelledby="cs-title">
            <div className="cs-head">
              <BackLink className="cs-back enter" href={ALL_APPS}>
                <span aria-hidden="true">←</span> All work
              </BackLink>
              <div className="cs-titlerow enter" style={{ ["--d" as string]: "60ms" }}>
                <h1 id="cs-title" className="cs-title">
                  Water Loop Game
                </h1>
                <a className="btn btn-ghost cs-visit" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
                  App Store
                  <ArrowUpRight width={14} height={14} sw={2} />
                </a>
              </div>
              <p className="cs-p enter" style={{ ["--d" as string]: "140ms" }}>
                {LEDE}
              </p>
              <div className="case-meta cs-meta enter" style={{ ["--d" as string]: "200ms" }}>
                {["iOS", "Game"].map((s) => (
                  <span className="pill" key={s}>
                    {s}
                  </span>
                ))}
                <span className="row-year">2026</span>
              </div>
            </div>
            <div className="enter" style={{ ["--d" as string]: "280ms" }}>
              <Reel {...REEL} label="Water Loop Game, the reel" instagram={REEL_URL} />
            </div>
          </section>

          {/* Concept */}
          <section id="concept" className="cs-sec cs-two" data-reveal aria-label="Concept">
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Concept</h2>
              <p className="cs-p">Rebuild the phone shaped water ring-toss toy for a real phone, but with a twist.</p>
            </div>
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Platform</h2>
              <p className="cs-p">iPhone on the App Store, and free to play in the browser.</p>
            </div>
          </section>

          {/* Liquids */}
          <section id="liquids" className="cs-sec" data-reveal aria-labelledby="h-liquids">
            <div className="cs-text cs-rise">
              <h2 id="h-liquids" className="cs-h2">
                Each score changes the game environment
              </h2>
              <p className="cs-p">
                Every ring you land turns the water into a new liquid, each with its own physics. Water is light and
                floaty, soda fizzy and chaotic, honey thick and slow, and so on.
              </p>
            </div>
            <div className="cs-rise" style={PHONES}>
              <Carousel shots={LIQUIDS} label="Seven liquids" kind="phones" />
            </div>
          </section>

          {/* Play */}
          <section id="play" className="cs-sec" data-reveal aria-labelledby="h-play">
            <div className="cs-text cs-rise">
              <h2 id="h-play" className="cs-h2">
                Pump &amp; Tilt it, like the actual one
              </h2>
              <p className="cs-p">
                Pump the jets to float all 8 rings onto the pegs, but mash too hard and the turbulence knocks landed
                rings back off. Switch on Tilt mode and lean the phone to steer, just like the real toy.
              </p>
            </div>
            <div className="cs-rise" style={PHONES}>
              <Carousel shots={SHOTS} label="App Store screenshots" kind="phones" />
            </div>
          </section>

          {/* Next: Cursor Travel has no page yet, so it opens on the App Store */}
          <section className="cs-next" data-reveal aria-label="Next project">
            <p className="cs-next-label cs-rise">Next project</p>
            <a className="cs-next-link cs-rise" href={NEXT_URL} target="_blank" rel="noopener noreferrer">
              <span className="cs-next-name">Cursor Travel</span>
              <span className="cs-next-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
            <p className="cs-p cs-next-line cs-rise">How far your cursor went in real life.</p>
          </section>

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
