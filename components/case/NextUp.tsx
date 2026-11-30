import { ChevronRight } from "@/components/icons";
import { nextAfter } from "@/lib/sequence";

/** The closing block of a case or build page: the next page, as it introduces itself. */
export default function NextUp({ from }: { from: string }) {
  const next = nextAfter(from);
  return (
    <section className="cs-next" data-reveal aria-label={next.label}>
      <p className="cs-next-label cs-rise">{next.label}</p>
      <a className="cs-next-link cs-rise" href={next.href}>
        <span className="cs-next-name">{next.name}</span>
        <ChevronRight className="cs-next-arrow" width={36} height={36} sw={2} />
      </a>
      <p className="cs-p cs-next-line cs-rise">{next.line}</p>
    </section>
  );
}
