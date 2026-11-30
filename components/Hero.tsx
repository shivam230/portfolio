import type { CSSProperties } from "react";
import Avatar from "@/components/Avatar";
import BookCall from "@/components/BookCall";
import Clock from "@/components/Clock";
import EmailButton from "@/components/EmailButton";
import Marquee from "@/components/Marquee";
import Strike from "@/components/Strike";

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

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** The intro block: identity, headline, lede, client strip and CTAs: the home page's first screen. */
export default function Hero({ appsHref = "#builds", filmHref = "#film" }: { appsHref?: string; filmHref?: string }) {
  const line1 = "I take SaaS products";
  const line2 = "from logo to launch.";
  return (
    <header className="hero">
      <div className="identity enter" style={d(0)}>
        <Avatar />
        <div className="who">
          <p className="name">Shivam Itankar</p>
          <p className="role">
            Creative Design <Strike>Engineer</Strike> · <Clock />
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
          <a className="link" href={appsHref}>apps</a> and shoot{" "}
          <a className="link" href={filmHref}>films</a>.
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
  );
}
