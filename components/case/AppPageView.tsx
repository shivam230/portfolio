import BackToTop from "@/components/BackToTop";
import { ArrowUpRight, Globe } from "@/components/icons";
import BackLink, { ALL_APPS } from "@/components/case/BackLink";
import Carousel from "@/components/case/Carousel";
import Dial from "@/components/case/Dial";
import Reel from "@/components/case/Reel";
import SoundSwitch from "@/components/case/SoundSwitch";
import { socials } from "@/lib/data";
import type { AppPage, Mark } from "@/lib/app-pages";

// Carousels as drawn in Figma: phone cards 476px tall and 20px apart (400px on
// phones); wide screens one at a time, 24px apart.
const PHONES = { ["--car-h" as string]: "476px", ["--car-h-sm" as string]: "400px", ["--car-gap" as string]: "20px" };
const WIDE = { ["--car-gap" as string]: "24px" };

// The App Store "A", from the single-colour mark
const APP_STORE_A =
  "M8.8086 14.9194l6.1107-11.0368c.0837-.1513.1682-.302.2437-.4584.0685-.142.1267-.2854.1646-.4403.0803-.3259.0588-.6656-.066-.9767-.1238-.3095-.3417-.5678-.6201-.7355a1.4175 1.4175 0 0 0-.921-.1924c-.3207.043-.6135.1935-.8443.4288-.1094.1118-.1996.2361-.2832.369-.092.1463-.175.2979-.259.4492l-.3864.6979-.3865-.6979c-.0837-.1515-.1667-.303-.2587-.4492-.0837-.1329-.1739-.2572-.2835-.369-.2305-.2353-.5233-.3857-.844-.429a1.4181 1.4181 0 0 0-.921.1926c-.2784.1677-.4964.426-.6203.7355-.1246.311-.1461.6508-.066.9767.038.155.0962.2984.1648.4403.0753.1564.1598.307.2437.4584l1.248 2.2543-4.8625 8.7825H2.0295c-.1676 0-.3351-.0007-.5026.0092-.1522.009-.3004.0284-.448.0714-.3108.0906-.5822.2798-.7783.548-.195.2665-.3006.5929-.3006.9279 0 .3352.1057.6612.3006.9277.196.2683.4675.4575.7782.548.1477.043.296.0623.4481.0715.1675.01.335.009.5026.009h13.0974c.0171-.0357.059-.1294.1-.2697.415-1.4151-.6156-2.843-2.0347-2.843zM3.113 18.5418l-.7922 1.5008c-.0818.1553-.1644.31-.2384.4705-.067.1458-.124.293-.1611.452-.0785.3346-.0576.6834.0645 1.0029.1212.3175.3346.583.607.7549.2727.172.5891.2416.9013.1975.3139-.044.6005-.1986.8263-.4402.1072-.1148.1954-.2424.2772-.3787.0902-.1503.1714-.3059.2535-.4612L6 19.4636c-.0896-.149-.9473-1.4704-2.887-.9218m20.5861-3.0056a1.4707 1.4707 0 0 0-.779-.5407c-.1476-.0425-.2961-.0616-.4483-.0705-.1678-.0099-.3352-.0091-.503-.0091H18.648l-4.3891-7.817c-.6655.7005-.9632 1.485-1.0773 2.1976-.1655 1.0333.0367 2.0934.546 3.0004l5.2741 9.3933c.084.1494.167.299.2591.4435.0837.131.1739.2537.2836.364.231.2323.5238.3809.8449.4232.3192.0424.643-.0244.9217-.1899.2784-.1653.4968-.4204.621-.7257.1246-.3072.146-.6425.0658-.9641-.0381-.1529-.0962-.2945-.165-.4346-.0753-.1543-.1598-.303-.2438-.4524l-1.216-2.1662h1.596c.1677 0 .3351.0009.5029-.009.1522-.009.3007-.028.4483-.0705a1.4707 1.4707 0 0 0 .779-.5407A1.5386 1.5386 0 0 0 24 16.452a1.539 1.539 0 0 0-.3009-.9158Z";

/** A coloured platform tile, as in Figma: App Store blue, Web green */
function PlatformTile({ m }: { m: Mark }) {
  return (
    <a className={`ap-mark ap-mark-${m.kind}`} href={m.href} target="_blank" rel="noopener noreferrer" aria-label={m.label} title={m.label}>
      {m.kind === "appstore" ? (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d={APP_STORE_A} fill="#fff" />
        </svg>
      ) : (
        <Globe width={22} height={22} sw={2} aria-hidden="true" />
      )}
    </a>
  );
}

export default function AppPageView({ app }: { app: AppPage }) {
  const chapters = [
    { id: "overview", label: "Overview" },
    { id: "concept", label: "Concept" },
    ...app.chapters.map((c) => ({ id: c.id, label: c.label })),
  ];
  const external = /^https?:/.test(app.next.href);
  return (
    <div className="cs ap">
      <Dial chapters={chapters} />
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
                  {app.title}
                </h1>
                <a className="btn btn-ghost cs-visit" href={app.cta.href} target="_blank" rel="noopener noreferrer">
                  {app.cta.label}
                  <ArrowUpRight width={14} height={14} sw={2} />
                </a>
              </div>
              <p className="cs-p enter" style={{ ["--d" as string]: "140ms" }}>
                {app.lede}
              </p>
              <div className="case-meta cs-meta enter" style={{ ["--d" as string]: "200ms" }}>
                {app.pills.map((s) => (
                  <span className="pill" key={s}>
                    {s}
                  </span>
                ))}
                <span className="row-year">{app.year}</span>
              </div>
            </div>
            <div className="enter" style={{ ["--d" as string]: "280ms" }}>
              <Reel {...app.reel} label={`${app.title}, the reel`} />
            </div>
          </section>

          {/* Concept + Platform */}
          <section id="concept" className="cs-sec cs-two" data-reveal aria-label="Concept">
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Concept</h2>
              <p className="cs-p">{app.concept}</p>
            </div>
            <div className="cs-text cs-rise">
              <h2 className="cs-h2">Platform</h2>
              {typeof app.platform === "string" ? (
                <p className="cs-p">{app.platform}</p>
              ) : (
                <div className="ap-marks">
                  {app.platform.map((m) => (
                    <PlatformTile m={m} key={m.kind} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {app.chapters.map((c) => (
            <section key={c.id} id={c.id} className="cs-sec" data-reveal aria-labelledby={`h-${c.id}`}>
              <div className="cs-text cs-rise">
                <h2 id={`h-${c.id}`} className="cs-h2">
                  {c.h}
                </h2>
                <p className="cs-p">{c.p}</p>
              </div>
              <div className="cs-rise" style={c.kind === "phones" ? PHONES : WIDE}>
                <Carousel shots={c.shots} label={c.h} kind={c.kind} />
              </div>
            </section>
          ))}

          {/* Next */}
          <section className="cs-next" data-reveal aria-label="Next project">
            <p className="cs-next-label cs-rise">Next project</p>
            <a className="cs-next-link cs-rise" href={app.next.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <span className="cs-next-name">{app.next.name}</span>
              <span className="cs-next-arrow" aria-hidden="true">
                {external ? "↗" : "→"}
              </span>
            </a>
            <p className="cs-p cs-next-line cs-rise">{app.next.line}</p>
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
