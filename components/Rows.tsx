import type { CSSProperties } from "react";
import type { App, Project } from "@/lib/data";
import Duo from "./Duo";
import { MarkAppStore, MarkAppStoreColor, MarkGooglePlay, MarkGooglePlayColor, IconInstagram, IconInstagramColor } from "./brand";
import { ChevronRight, ChevronUpRight, Globe } from "./icons";

export function ProjectRow({ p }: { p: Project }) {
  return (
    <li data-row>
      <a className="row" href={`/work/${p.slug}`}>
        <span className="row-name">{p.name}</span>
        <span className="pills" aria-hidden="true">
          {p.services.map((s, i) => (
            <span className="pill" key={s} style={{ "--i": i } as CSSProperties}>
              {s}
            </span>
          ))}
        </span>
        <span className="row-fill" />
        <span className="row-year">{p.year}</span>
        <ChevronRight className="row-arrow" width={16} height={16} />
        <span className="sr-only">: {p.services.join(", ")}</span>
      </a>
    </li>
  );
}

const storeLabel = { appstore: "App Store", playstore: "Google Play", web: "Web", instagram: "Instagram" } as const;

function StoreMark({ store }: { store: App["store"] }) {
  if (!store) return null;
  return (
    <span className="row-mark" title={storeLabel[store]}>
      {/* Mono at rest, brand colour while the row is hovered */}
      {store === "appstore" && <Duo mono={<MarkAppStore width={16} height={16} />} color={<MarkAppStoreColor width={16} height={16} />} />}
      {store === "playstore" && <Duo mono={<MarkGooglePlay width={14} height={14} />} color={<MarkGooglePlayColor width={14} height={14} />} />}
      {store === "web" && <Duo mono={<Globe width={16} height={16} />} color={<Globe width={16} height={16} style={{ color: "#3B9EFF" }} />} />}
      {store === "instagram" && <Duo mono={<IconInstagram width={15} height={15} />} color={<IconInstagramColor width={15} height={15} />} />}
      <span className="sr-only">{storeLabel[store]}</span>
    </span>
  );
}

export function AppRow({ a }: { a: App }) {
  const inner = (
    <>
      <span className="row-name">{a.name}</span>
      <span className="row-line">{a.line}</span>
      <StoreMark store={a.store} />
      {a.page ? (
        <ChevronRight className="row-arrow" width={16} height={16} />
      ) : (
        a.href && <ChevronUpRight className="row-arrow row-arrow-up" width={16} height={16} />
      )}
    </>
  );
  return (
    <li data-row>
      {a.page ? (
        <a className="row row-app" href={a.page}>
          {inner}
        </a>
      ) : a.href ? (
        <a className="row row-app" href={a.href} target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ) : (
        <div className="row row-app is-static">{inner}</div>
      )}
    </li>
  );
}
