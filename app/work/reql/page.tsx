import type { Metadata } from "next";
import BackToTop from "@/components/BackToTop";
import { ArrowUpRight } from "@/components/icons";
import BackLink from "@/components/case/BackLink";
import Carousel from "@/components/case/Carousel";
import Dial from "@/components/case/Dial";
import Flipbook from "@/components/case/Flipbook";
import SoundSwitch from "@/components/case/SoundSwitch";
import { socials } from "@/lib/data";
import { CHAPTERS, GUIDE_PAGES, GUIDE_SECTIONS, MARK_STEPS, PRODUCT, SOCIAL, WEBSITE } from "@/lib/reql";
import "../case.css";

const LEDE = "An AI regulatory-intelligence platform built for India’s financial institutions.";

export const metadata: Metadata = {
  title: "reql — Shivam Itankar",
  description: `${LEDE} Branding, website and product design.`,
  openGraph: { title: "reql — Shivam Itankar", description: LEDE, type: "article" },
};

/** The horizontal reql logo, reversed for Ink: Paper brackets and wordmark, the green node. */
function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="53 52 630 221" role="img" aria-label="reql">
      <path d="M100.886 73.9408C100.886 59.9097 107.901 52.8942 121.932 52.8942H156.133C170.164 52.8942 177.18 59.9097 177.18 73.9408V84.7929C177.18 98.824 170.164 105.84 156.133 105.84H127.194C113.163 105.84 106.148 112.855 106.148 126.886V171.61C106.148 185.641 99.132 192.657 85.1009 192.657H74.2488C60.2177 192.657 53.2021 185.641 53.2021 171.61V121.625C53.2021 107.593 60.2177 100.578 74.2488 100.578H79.8393C93.8703 100.578 100.886 93.5624 100.886 79.5313V73.9408Z" fill="#FEFEFE" />
      <path d="M186.387 227.186C186.387 241.217 179.371 248.232 165.34 248.232H131.139C117.108 248.232 110.093 241.217 110.093 227.186V216.334C110.093 202.303 117.108 195.287 131.139 195.287H160.078C174.11 195.287 181.125 188.272 181.125 174.241V129.516C181.125 115.485 188.141 108.47 202.172 108.47H213.024C227.055 108.47 234.07 115.485 234.07 129.516V179.502C234.07 193.533 227.055 200.549 213.024 200.549H207.433C193.402 200.549 186.387 207.564 186.387 221.595V227.186Z" fill="#FEFEFE" />
      <path d="M216.749 219.402H250.095C255.544 219.402 259.961 223.819 259.961 229.267V262.613C259.961 268.062 255.544 272.478 250.095 272.478H216.749C211.301 272.478 206.884 268.062 206.884 262.613V229.267C206.884 223.819 211.301 219.402 216.749 219.402Z" fill="#52B788" />
      <path d="M316.307 217.58V105.604H345.655V122.762C348.515 117.043 352.202 112.603 356.717 109.442C361.232 106.131 366.425 104.476 372.294 104.476H386.517V130.663H369.36C363.941 130.663 359.426 132.093 355.814 134.953C352.353 137.812 349.794 142.102 348.138 147.821C346.483 153.54 345.655 160.614 345.655 169.042V217.58H316.307Z" fill="#FEFEFE" />
      <path d="M445.226 220.289C433.788 220.289 423.704 217.881 414.975 213.065C406.246 208.098 399.398 201.326 394.431 192.747C389.464 184.017 386.981 173.934 386.981 162.495C386.981 150.906 389.389 140.597 394.205 131.567C399.172 122.536 406.02 115.538 414.749 110.571C423.478 105.454 433.638 102.895 445.226 102.895C456.364 102.895 466.147 105.303 474.575 110.12C483.003 114.936 489.55 121.483 494.216 129.76C499.032 138.038 501.44 147.445 501.44 157.98C501.44 159.485 501.44 161.141 501.44 162.947C501.44 164.753 501.289 166.634 500.988 168.591H408.202V150.53H471.866C471.414 143.306 468.705 137.511 463.738 133.147C458.772 128.782 452.676 126.6 445.452 126.6C440.034 126.6 435.067 127.804 430.552 130.212C426.037 132.62 422.425 136.232 419.716 141.048C417.157 145.714 415.878 151.734 415.878 159.109V165.43C415.878 171.751 417.157 177.245 419.716 181.91C422.274 186.576 425.736 190.188 430.101 192.747C434.465 195.155 439.432 196.359 445.001 196.359C450.72 196.359 455.536 195.08 459.449 192.521C463.362 189.962 466.372 186.576 468.479 182.362H498.279C496.172 189.436 492.635 195.907 487.669 201.777C482.853 207.496 476.832 212.011 469.608 215.322C462.384 218.634 454.257 220.289 445.226 220.289Z" fill="#FEFEFE" />
      <path d="M604.53 267.247V201.551C601.068 206.518 596.327 210.883 590.307 214.645C584.438 218.408 576.837 220.289 567.506 220.289C556.97 220.289 547.489 217.731 539.06 212.613C530.783 207.496 524.236 200.498 519.419 191.618C514.603 182.588 512.195 172.504 512.195 161.366C512.195 150.079 514.603 140.07 519.419 131.341C524.236 122.461 530.783 115.538 539.06 110.571C547.489 105.454 556.97 102.895 567.506 102.895C575.934 102.895 583.233 104.476 589.404 107.636C595.725 110.797 600.767 115.161 604.53 120.73V105.604H633.878V267.247H604.53ZM573.827 194.779C579.998 194.779 585.416 193.349 590.081 190.489C594.898 187.63 598.585 183.716 601.144 178.75C603.853 173.633 605.207 167.913 605.207 161.592C605.207 155.121 603.853 149.401 601.144 144.435C598.585 139.468 594.898 135.555 590.081 132.695C585.416 129.836 579.998 128.406 573.827 128.406C567.807 128.406 562.389 129.836 557.572 132.695C552.756 135.555 548.994 139.468 546.285 144.435C543.575 149.251 542.221 154.895 542.221 161.366C542.221 167.838 543.575 173.633 546.285 178.75C548.994 183.716 552.756 187.63 557.572 190.489C562.389 193.349 567.807 194.779 573.827 194.779Z" fill="#FEFEFE" />
      <path d="M652.517 217.58V55.0348H681.866V217.58H652.517Z" fill="#FEFEFE" />
    </svg>
  );
}

function VisitSite() {
  return (
    <a className="btn btn-ghost cs-visit" href="https://reql-website.vercel.app/" target="_blank" rel="noopener noreferrer">
      Visit Website
      <ArrowUpRight width={14} height={14} sw={2} />
    </a>
  );
}

export default function ReqlCase() {
  return (
    <div className="cs">
      <Dial chapters={CHAPTERS} />
      <SoundSwitch />
      <main className="cs-main">
        <div className="cs-col">
          {/* Overview */}
          <section id="overview" className="cs-top" aria-labelledby="cs-title">
            <div className="cs-head">
              <BackLink className="cs-back enter">
                <span aria-hidden="true">←</span> All work
              </BackLink>
              <div className="cs-titlerow enter" style={{ ["--d" as string]: "60ms" }}>
                <h1 id="cs-title" className="cs-title">
                  reql
                </h1>
                <VisitSite />
              </div>
              <p className="cs-p enter" style={{ ["--d" as string]: "140ms" }}>
                {LEDE}
              </p>
              <div className="case-meta cs-meta enter" style={{ ["--d" as string]: "200ms" }}>
                {["Branding", "Website", "Product Design"].map((s) => (
                  <span className="pill" key={s}>
                    {s}
                  </span>
                ))}
                <span className="row-year">2026</span>
              </div>
            </div>
            <div className="tile cs-hero enter" style={{ ["--d" as string]: "280ms" }}>
              <Logo className="cs-hero-logo" />
            </div>
          </section>

          {/* Brief */}
          <section id="brief" className="cs-sec cs-two" data-reveal aria-label="Brief">
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Brief</h2>
              <p className="cs-p">A new identity, website and product for an AI reg tech platform.</p>
            </div>
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Target Audience</h2>
              <p className="cs-p">Chartered accountants and compliance teams at banks and legal entities.</p>
            </div>
          </section>

          {/* Identity */}
          <section id="identity" className="cs-sec" data-reveal aria-labelledby="h-identity">
            <div className="cs-text cs-rise">
              <h2 id="h-identity" className="cs-h2">
                Identity
              </h2>
              <p className="cs-p">
                The mark is a lowercase r, repeated and turned into a Q: regulation and query in one shape. Together
                they frame the document like a search lens, and the green node marks the clause that matters.
              </p>
            </div>
            <div className="cs-stack">
              <figure className="tile mk cs-rise" aria-label="How the mark is built">
                <ol className="mk-steps">
                  {MARK_STEPS.map((s, i) => (
                    <li className="mk-step" key={s.label} data-result={"result" in s ? "" : undefined}>
                      {i > 0 && (
                        <span className="mk-op" aria-hidden="true">
                          {i === MARK_STEPS.length - 1 ? "=" : "+"}
                        </span>
                      )}
                      <span className="mk-item">
                        <img src={s.src} width={81} height={86} alt="" />
                        <span className="mk-label">{s.label}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </figure>
              <div className="cs-pair cs-rise">
                <div className="tile cs-logo">
                  <Logo className="cs-logo-svg" />
                </div>
                <Flipbook pages={GUIDE_PAGES} title="reql brand guidelines" label="Brand guidelines" sections={GUIDE_SECTIONS} />
              </div>
            </div>
          </section>

          {/* Social media */}
          <section id="social" className="cs-sec" data-reveal aria-labelledby="h-social">
            <div className="cs-text cs-rise">
              <h2 id="h-social" className="cs-h2">
                Social Media Assets
              </h2>
              <p className="cs-p">
                A launch kit that tells one story across LinkedIn, Instagram and X: teasers, the reveal, a four-part
                series on what reql does, and the CredAble partnership.
              </p>
            </div>
            <div className="cs-rise">
              <Carousel shots={SOCIAL} label="Social media assets" kind="posts" />
            </div>
          </section>

          {/* Product */}
          <section id="product" className="cs-sec" data-reveal aria-labelledby="h-product">
            <div className="cs-text cs-rise">
              <h2 id="h-product" className="cs-h2">
                Product &amp; Design System
              </h2>
              <p className="cs-p">
                A UX audit of the live product grew into a full redesign of Ask reql, regulations, obligations and the
                review flows between them.
              </p>
              <p className="cs-p">
                Underneath sits a rebuilt design system: every component in all its states, documented for handoff and
                as steady as the software these teams already trust.
              </p>
            </div>
            <div className="cs-rise" style={{ ["--car-gap" as string]: "48px" }}>
              <Carousel shots={PRODUCT} label="Product and design system" kind="wide" />
            </div>
          </section>

          {/* Website */}
          <section id="website" className="cs-sec" data-reveal aria-labelledby="h-website">
            <div className="cs-text cs-rise">
              <div className="cs-h2row">
                <h2 id="h-website" className="cs-h2">
                  Website
                </h2>
                <VisitSite />
              </div>
              <p className="cs-p">
                The homepage leads with the product itself: a working dashboard in the hero, then why reql exists, what
                every finding carries and how it beats the old way.
              </p>
            </div>
            <div className="cs-rise" style={{ ["--car-gap" as string]: "29px" }}>
              <Carousel shots={WEBSITE} label="Website" kind="wide" />
            </div>
          </section>

          {/* Next */}
          <section className="cs-next" data-reveal aria-label="Next project">
            <p className="cs-next-label cs-rise">Next project</p>
            <a className="cs-next-link cs-rise" href="/work/chairside">
              <span className="cs-next-name">Chairside</span>
              <span className="cs-next-arrow" aria-hidden="true">
                →
              </span>
            </a>
            <p className="cs-p cs-next-line cs-rise">
              A case-record app for dental postgraduates in India, built to keep patient photos out of the gallery.
            </p>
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
