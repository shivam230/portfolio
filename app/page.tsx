import type { CSSProperties } from "react";
import Avatar from "@/components/Avatar";
import BackToTop from "@/components/BackToTop";
import BookCall from "@/components/BookCall";
import Clock from "@/components/Clock";
import EmailButton from "@/components/EmailButton";
import Marquee from "@/components/Marquee";
import TooltipGroup from "@/components/TooltipGroup";
import { AppRow, ProjectRow } from "@/components/Rows";
import Duo from "@/components/Duo";
import {
  IconEmail, IconInstagram, IconInstagramColor, IconLinkedIn, IconLinkedInColor, IconX,
  MarkClaude, MarkFigma, MarkFigmaColor, MarkFinalCut, MarkFinalCutColor,
} from "@/components/brand";
import { apps, EMAIL, projects, services, socials } from "@/lib/data";

/** Words blur in one after another, once, on load. */
function Words({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span className="word" key={i} style={{ "--i": from + i } as CSSProperties}>
          {w}
          {i < text.split(" ").length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/**
 * Section title split into words, so each word can blur in on reveal
 * (see Effects). Screen readers get the plain text from aria-label.
 */
function Title({ id, text }: { id: string; text: string }) {
  const words = text.split(" ");
  return (
    <h2 className="h2" id={id} aria-label={text}>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span className="tw" key={i}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </h2>
  );
}

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
// Single-colour marks just take their brand colour on hover (see .icon-btn in globals.css).
const brand = (c: string) => ({ "--brand": c }) as CSSProperties;

export default function Home() {
  const line1 = "I take SaaS products";
  const line2 = "from logo to launch.";
  return (
    <main className="page">
      <div className="col">
        {/* ——— Hero ——— */}
        <header className="hero">
          <div className="identity enter" style={d(0)}>
            <Avatar />
            <div className="who">
              <p className="name">Shivam Itankar</p>
              <p className="role">
                Creative Design <s className="strike">Engineer</s> · <Clock />
              </p>
            </div>
          </div>

          <div className="intro">
            <h1 className="h1" aria-label={`${line1} ${line2}`}>
              <span aria-hidden="true">
                <Words text={line1} />
                <br />
                <Words text={line2} from={line1.split(" ").length} />
              </span>
            </h1>
            <p className="lede enter" style={d(520)}>
              Brand Design, Product Design and Development.
              <br />
              Off the clock, I ship my own{" "}
              <a className="link" href="#apps">apps</a> and shoot{" "}
              <a className="link" href="#film">films</a>.
            </p>
          </div>

          <div className="trusted enter" style={d(620)}>
            <p className="trusted-label">Trusted by</p>
            <Marquee />
          </div>

          <div className="ctas enter" style={d(700)}>
            <BookCall />
            <EmailButton />
          </div>
        </header>

        {/* ——— Work ——— */}
        <section id="work" className="section" data-reveal aria-labelledby="work-h">
          <Title id="work-h" text="Selected Work" />
          <ul className="list" aria-label="Selected work">
            {projects.map((p) => (
              <ProjectRow key={p.slug} p={p} />
            ))}
          </ul>
        </section>

        {/* ——— Apps ——— */}
        <section id="apps" className="section" data-reveal aria-labelledby="apps-h">
          <Title id="apps-h" text="Apps & Experiments" />
          <ul className="list" aria-label="Apps and experiments">
            {apps.map((a) => (
              <AppRow key={a.name} a={a} />
            ))}
          </ul>
        </section>

        {/* ——— Film ——— */}
        <section id="film" className="section" data-reveal aria-labelledby="film-h">
          <Title id="film-h" text="Film" />
          <p className="body">I shoot, edit, direct and script.</p>
          <ul className="list" aria-label="Film">
            <AppRow a={{ name: "@visualsby_shivam", line: "Reels, vlogs and brand films", store: "instagram", href: socials.instagram }} />
          </ul>
        </section>

        {/* ——— Services + Stack ——— */}
        <div className="two" data-reveal>
          <section className="section" aria-labelledby="services-h">
            <Title id="services-h" text="Services" />
            <ul className="plain">
              {services.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
          <section className="section" aria-labelledby="stack-h">
            <Title id="stack-h" text="Stack" />
            <TooltipGroup className="icons icons-stack">
              <span className="icon-btn is-mark" data-tip="Figma" tabIndex={0} aria-label="Figma">
                <Duo mono={<MarkFigma width={20} height={20} />} color={<MarkFigmaColor width={20} height={20} />} />
              </span>
              <span className="icon-btn is-mark" style={brand("#D97757")} data-tip="Claude Code" tabIndex={0} aria-label="Claude Code">
                <MarkClaude width={20} height={20} />
              </span>
              <span className="icon-btn is-mark" data-tip="Final Cut Pro" tabIndex={0} aria-label="Final Cut Pro">
                <Duo mono={<MarkFinalCut width={20} height={20} />} color={<MarkFinalCutColor width={20} height={20} />} />
              </span>
            </TooltipGroup>
          </section>
        </div>

        {/* ——— Contact ——— */}
        <section id="contact" className="section" data-reveal aria-labelledby="contact-h">
          <Title id="contact-h" text="Contact" />
          <TooltipGroup className="icons icons-contact">
            <a className="icon-btn" style={brand("#3DD68C")} href={`mailto:${EMAIL}`} data-tip={`Copy ${EMAIL}`} data-copy aria-label={`Copy email ${EMAIL}`}>
              <IconEmail width={18} height={18} />
            </a>
            <a className="icon-btn" href={socials.linkedin} target="_blank" rel="noopener noreferrer" data-tip="LinkedIn" aria-label="LinkedIn">
              <Duo mono={<IconLinkedIn width={18} height={18} />} color={<IconLinkedInColor width={18} height={18} />} />
            </a>
            <a className="icon-btn" href={socials.instagram} target="_blank" rel="noopener noreferrer" data-tip="Instagram" aria-label="Instagram">
              <Duo mono={<IconInstagram width={18} height={18} />} color={<IconInstagramColor width={18} height={18} />} />
            </a>
            <a className="icon-btn" style={brand("#FFFFFF")} href={socials.x} target="_blank" rel="noopener noreferrer" data-tip="X" aria-label="X (Twitter)">
              <IconX width={18} height={18} />
            </a>
          </TooltipGroup>
        </section>

        {/* ——— Footer ——— */}
        <footer className="footer" data-reveal>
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
  );
}
