"use client";

import dynamic from "next/dynamic";
import BookCallLink from "./BookCallLink";

// The metal ring is WebGL and client-only: render the plain pill on the
// server (and while the effect loads), then swap the ring in around it.
const MetalBookCall = dynamic(() => import("./MetalBookCall"), {
  ssr: false,
  loading: () => <BookCallLink />,
});

export default function BookCall() {
  return <MetalBookCall />;
}
