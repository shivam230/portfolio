"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const AvatarFx = dynamic(() => import("./AvatarFx"), { ssr: false });

const photos = ["/avatar.webp", "/avatar-2.webp"];

function canRunFx() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

/**
 * Enters with the Image FX mosaic-to-photo reveal, then behaves as before:
 * tilts on a spring and waves on hover, tap to switch photos.
 */
export default function Avatar() {
  const [i, setI] = useState(0);
  // pending → fx (mosaic running) → reveal (real photo fades in over the
  // effect's last frame) → done (effect unmounted)
  const [intro, setIntro] = useState<"pending" | "fx" | "reveal" | "done">("pending");

  useEffect(() => {
    if (intro !== "reveal") return;
    const t = window.setTimeout(() => setIntro("done"), 320);
    return () => window.clearTimeout(t);
  }, [intro]);

  useEffect(() => {
    if (!canRunFx()) {
      setIntro("done");
      return;
    }
    setIntro("fx");
    // Never leave the avatar blank if the effect can't load.
    const safety = window.setTimeout(() => setIntro((v) => (v === "fx" ? "reveal" : v)), 5000);
    return () => window.clearTimeout(safety);
  }, []);

  return (
    <button
      type="button"
      className="avatar"
      data-intro={intro}
      onClick={() => setI((v) => (v + 1) % photos.length)}
      aria-label="Photo of Shivam Itankar. Tap for another."
    >
      {photos.map((src, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt=""
          width={40}
          height={40}
          className="avatar-img"
          data-on={k === i}
          decoding="async"
          fetchPriority={k === 0 ? "high" : "low"}
        />
      ))}
      {(intro === "fx" || intro === "reveal") && (
        <span className="avatar-fx" aria-hidden="true">
          <AvatarFx src={photos[0]} onDone={() => setIntro("reveal")} />
        </span>
      )}
      <span className="wave" aria-hidden="true">👋</span>
    </button>
  );
}
