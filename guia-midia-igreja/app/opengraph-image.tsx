import { ImageResponse } from "next/og";

export const alt = "Guia para Mídia da Igreja";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const petals = Array.from({ length: 8 });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#171b0f", color: "#f3f0df", padding: 64, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontSize: 26, letterSpacing: 6, color: "#b7b8a7" }}>FORMAÇÃO GRATUITA · PASCOM</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 260, fontWeight: 900, letterSpacing: -16, lineHeight: 0.8 }}>Guia.</div>
            <div style={{ fontSize: 56, fontWeight: 700, marginTop: 24 }}>para mídia da Igreja</div>
          </div>
          <div style={{ fontSize: 30, color: "#e6c83f" }}>A comunicação também é missão.</div>
        </div>
        <svg width="380" height="380" viewBox="-100 -100 200 200" style={{ position: "absolute", right: 60, top: 125 }}>
          <circle r="96" fill="#202a1b" stroke="#f3f0df" strokeWidth="4" />
          {petals.map((_, i) => (
            <path key={i} transform={`rotate(${i * 45})`} d="M0 -22 C 22 -40, 26 -64, 0 -80 C -26 -64, -22 -40, 0 -22Z" fill={["#e98b55", "#e6c83f", "#2877a8", "#e9a6a0"][i % 4]} stroke="#171b0f" strokeWidth="3" />
          ))}
          <circle r="24" fill="#f3f0df" />
          <circle r="13" fill="#171b0f" />
        </svg>
      </div>
    ),
    size,
  );
}
