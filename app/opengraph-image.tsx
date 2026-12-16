import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Palate: four honest verdicts instead of stars, and the dishes regulars order";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BARS = [
  { label: "Skip", color: "#737985", share: 4 },
  { label: "Okay-ish", color: "#e07a3f", share: 12 },
  { label: "Get It", color: "#38b373", share: 33 },
  { label: "Must Try", color: "#f2b33d", share: 51 },
];

export default async function OpengraphImage() {
  // Bricolage Grotesque Bold (OFL), bundled in /assets because the image renderer cannot read woff2
  const bold = await readFile(join(process.cwd(), "assets/BricolageGrotesque-Bold.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0d0e13",
          color: "#f2eee4",
          padding: "72px 80px",
          fontFamily: "Bricolage",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -1.5 }}>palate</div>
          <div style={{ display: "flex", gap: 6 }}>
            {BARS.map((b, i) => (
              <div key={b.label} style={{ width: i === 3 ? 40 : 22, height: 18, borderRadius: 6, background: b.color }} />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: -6, lineHeight: 0.95, display: "flex" }}>
            <span>Worth&nbsp;</span>
            <span style={{ color: "#f2b33d" }}>it?</span>
          </div>
          <div style={{ fontSize: 36, color: "#c7c3b8", letterSpacing: -0.5, marginTop: 24, maxWidth: 900 }}>
            Four honest verdicts instead of stars, and the exact dishes regulars order.
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", height: 22, borderRadius: 11, overflow: "hidden", gap: 4 }}>
            {BARS.map((b) => (
              <div key={b.label} style={{ width: `${b.share}%`, background: b.color, borderRadius: 11 }} />
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 28, fontSize: 23, color: "#8b8f99" }}>
            {BARS.map((b) => (
              <span key={b.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, background: b.color }} />
                {b.label} {b.share}%
              </span>
            ))}
            <span style={{ marginLeft: "auto" }}>Fictional demo data</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Bricolage", data: bold, weight: 700, style: "normal" }] },
  );
}
