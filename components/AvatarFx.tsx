"use client";

import { useEffect, useRef } from "react";
import { ImageGeneration, type ImageGenerationHandle } from "img-fx";

/**
 * Image FX (libraries.dev/image): a pixel mosaic churns for a beat, then
 * dissolves into the photo. Loaded on demand so three.js stays out of the
 * main bundle; the parent swaps in the real <img> once the reveal lands.
 */
// Warm tones sampled from the photo, light to dark, so the mosaic reads as the
// picture forming rather than a generic grey loader.
const PHOTO_TONES = ["#E8A27C", "#C48A6A", "#A07E62", "#806B56", "#5C4838", "#3C2C22", "#1E1612"];

export default function AvatarFx({ src, onDone }: { src: string; onDone: () => void }) {
  const ref = useRef<ImageGenerationHandle>(null);
  const done = useRef(false);
  const finish = () => {
    if (done.current) return;
    done.current = true;
    onDone();
  };

  useEffect(() => {
    // Let the identity row finish entering (700ms) and the mosaic churn for a
    // beat before it dissolves into the photo.
    const t = window.setTimeout(() => ref.current?.triggerReveal({ hold: "manual" }), 1300);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <ImageGeneration
      ref={ref}
      preset="pixels-organic"
      theme="dark"
      cardBg="#131315"
      pixelScale={0.3}
      colors={PHOTO_TONES}
      borderRadius={8}
      images={[src]}
      onCycle={(e) => {
        if (e.phase === "visible") finish();
      }}
    >
      <div style={{ width: 40, height: 40, borderRadius: 8 }} />
    </ImageGeneration>
  );
}
