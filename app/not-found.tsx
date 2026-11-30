import { ChevronLeft } from "@/components/icons";

export default function NotFound() {
  return (
    <main className="page">
      <div className="col">
        <div className="hero">
          <h1 className="h1 enter">Nothing here.</h1>
          <p className="lede enter" style={{ ["--d" as string]: "80ms" }}>
            This page took the day off.
          </p>
          <a className="back enter" href="/" style={{ ["--d" as string]: "140ms" }}>
            <ChevronLeft width={14} height={14} /> Back home
          </a>
        </div>
      </div>
    </main>
  );
}
