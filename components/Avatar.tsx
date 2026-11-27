"use client";

import { useState } from "react";

const photos = ["/avatar.webp", "/avatar-2.webp"];

/** Tilts on a spring and waves on hover. Tap to switch photos (blur cross-fade). */
export default function Avatar() {
  const [i, setI] = useState(0);
  return (
    <button
      type="button"
      className="avatar"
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
      <span className="wave" aria-hidden="true">👋</span>
    </button>
  );
}
