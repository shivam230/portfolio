"use client";

import { useEffect, useRef, useState } from "react";
import { IconInstagram } from "@/components/brand";
import { fx, prefersReducedMotion } from "@/lib/fx";

/*
 * A reel, self-hosted so it starts fast: no third-party player. Vertical by
 * default; a landscape video fills the column at 16:9.
 *
 * Loading: the poster is the first paint. The video file isn't requested until
 * the page has finished loading and the browser is idle, so it never competes
 * with the page itself; a tap before then fetches it straight away.
 *
 * It plays muted and looped while it is on screen, like a reel in a feed, and
 * pauses off screen. A tap turns the sound on. With reduced motion or Save-Data
 * it waits for a tap instead. The poster stays underneath until the first
 * frame is ready, then the video fades in over it.
 */
export default function Reel({
  src,
  poster,
  w,
  h,
  label,
  instagram,
  className,
}: {
  src: string;
  poster: string;
  w: number;
  h: number;
  label: string;
  instagram?: string;
  className?: string;
}) {
  const box = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false); // first frame painted
  const [waiting, setWaiting] = useState(false); // autoplay off: show a play button
  const started = useRef(false);
  const loaded = useRef(false);
  const visible = useRef(false);
  const wide = w > h;

  // Attach the file once; safe to call more than once.
  const load = () => {
    const v = video.current;
    if (!v || loaded.current) return;
    loaded.current = true;
    v.src = src;
    v.load();
  };

  useEffect(() => {
    const v = video.current!;
    const el = box.current!;
    // React leaves the muted attribute out, and iOS only autoplays muted video.
    v.muted = true;
    v.defaultMuted = true;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const auto = !prefersReducedMotion() && !saveData;
    if (!auto) setWaiting(true);

    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (e.isIntersecting) {
          if (loaded.current && (auto || started.current)) v.play().catch(() => setWaiting(true));
        } else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);

    // Fetch the video only after the page has loaded and the main thread is free.
    let idle = 0;
    let timer = 0;
    const w8 = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const start = () => {
      const go = () => {
        if (!auto) return; // tap to load
        load();
        if (visible.current) v.play().catch(() => setWaiting(true));
      };
      if (w8.requestIdleCallback) idle = w8.requestIdleCallback(go, { timeout: 1500 });
      else timer = window.setTimeout(go, 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    // A 2px progress line, driven per frame while playing.
    let raf = 0;
    const tick = () => {
      if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      raf = requestAnimationFrame(tick);
    };
    const onPlay = () => {
      started.current = true;
      setWaiting(false);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const onPause = () => cancelAnimationFrame(raf);
    const onReady = () => setReady(true);
    v.addEventListener("playing", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("loadeddata", onReady);
    if (v.readyState >= 2) setReady(true);
    return () => {
      io.disconnect();
      window.removeEventListener("load", start);
      if (idle && w8.cancelIdleCallback) w8.cancelIdleCallback(idle);
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      v.removeEventListener("playing", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("loadeddata", onReady);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    const v = video.current!;
    fx("toggle");
    load();
    if (v.paused) {
      // A tap is a gesture, so the reel may play with sound from here.
      v.muted = false;
      setMuted(false);
      v.play().catch(() => {});
      return;
    }
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const action = waiting ? "Play the reel" : muted ? "Turn the reel’s sound on" : "Turn the reel’s sound off";

  return (
    <figure ref={box} className={`tile reel${wide ? " reel-wide" : ""}${className ? ` ${className}` : ""}`} data-ready={ready || undefined}>
      <img className="reel-poster" src={poster} width={w} height={h} alt="" fetchPriority="high" decoding="async" />
      <video ref={video} className="reel-video" width={w} height={h} loop playsInline muted preload="none" aria-label={label} />
      <button type="button" className="reel-hit" onClick={toggle} aria-label={action} aria-pressed={waiting ? undefined : !muted}>
        {waiting ? (
          <span className="reel-play" aria-hidden="true">
            <svg viewBox="0 0 20 22" width="20" height="22">
              <path d="M2 1.5v19l17-9.5z" fill="currentColor" />
            </svg>
          </span>
        ) : (
          <span className="reel-sound" aria-hidden="true">
            {muted ? (
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2.5 6v4h2.5l3.5 3V3L5 6z" fill="currentColor" stroke="none" />
                <path d="M11 6.25 14 9.75M14 6.25l-3 3.5" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2.5 6v4h2.5l3.5 3V3L5 6z" fill="currentColor" stroke="none" />
                <path d="M10.75 5.75a3.2 3.2 0 0 1 0 4.5M12.75 3.75a6 6 0 0 1 0 8.5" />
              </svg>
            )}
          </span>
        )}
      </button>
      {instagram && (
        <a className="reel-ig" href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Watch the reel on Instagram" onClick={() => fx("open")}>
          <IconInstagram width={14} height={14} />
        </a>
      )}
      <span className="reel-bar" aria-hidden="true">
        <span ref={bar} />
      </span>
    </figure>
  );
}
