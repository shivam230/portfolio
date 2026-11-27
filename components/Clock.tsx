"use client";

import { useEffect, useState } from "react";

function now() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const h = parts.find((p) => p.type === "hour")?.value ?? "00";
  const m = parts.find((p) => p.type === "minute")?.value ?? "00";
  return { h, m, night: +h >= 23 || +h < 7 };
}

/** Live Pune time. Ticks on the minute boundary, colon breathes once a second. */
export default function Clock() {
  const [t, setT] = useState<ReturnType<typeof now> | null>(null);

  useEffect(() => {
    let timer: number;
    const tick = () => {
      setT(now());
      timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <time
      className="clock"
      data-ready={t ? "true" : "false"}
      title={t?.night ? "Pune, India · probably asleep" : "Pune, India"}
    >
      {t ? t.h : "00"}
      <span className="colon" aria-hidden="true">:</span>
      <span className="sr-only">:</span>
      {t ? t.m : "00"} IST
    </time>
  );
}
