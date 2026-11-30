import type { MetadataRoute } from "next";
import { DESCRIPTION, NAME, TITLE } from "@/lib/site";

/** Lets the site be added to a phone's home screen with the photo as its icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: TITLE,
    short_name: NAME,
    description: DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0b",
    theme_color: "#0a0a0b",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
