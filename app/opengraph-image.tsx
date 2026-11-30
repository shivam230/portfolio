import { ImageResponse } from "next/og";

export const alt = "Shivam Itankar - I take SaaS products from logo to launch.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function font() {
  try {
    const css = await (
      await fetch("https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400&display=swap", {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; og)" },
      })
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

export default async function Image() {
  const data = await font();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0A0A0B",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 88,
          color: "#EDEDEF",
          fontFamily: data ? "Host Grotesk" : "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#7C7C84" }}>
          <div style={{ width: 12, height: 12, borderRadius: 999, background: "#3DD68C" }} />
          Shivam Itankar · Creative Design Engineer
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, lineHeight: 1.05, letterSpacing: -2 }}>
          <span>I take SaaS products</span>
          <span>from logo to launch.</span>
        </div>
      </div>
    ),
    { ...size, fonts: data ? [{ name: "Host Grotesk", data, weight: 400, style: "normal" }] : [] },
  );
}
