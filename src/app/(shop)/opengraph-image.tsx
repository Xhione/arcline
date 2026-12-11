import { ImageResponse } from "next/og";

export const alt = "Arcline — Gear that keeps up. Audio, peripherals and PCs.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PHOTO = "https://images.unsplash.com/photo-1520170350707-b2da59970118?auto=format&fit=crop&w=900&h=630&q=75";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#07080b", color: "#e8ecf4", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTO} alt="" width={640} height={630} style={{ position: "absolute", right: 0, top: 0, width: 640, height: 630, objectFit: "cover", opacity: 0.85 }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "linear-gradient(90deg, #07080b 45%, rgba(7,8,11,0.2) 80%), radial-gradient(50% 60% at 75% 50%, rgba(124,92,255,0.35), transparent 70%)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700, padding: 72, position: "relative" }}>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 4 }}>ARCLINE</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 104, lineHeight: 0.95, fontWeight: 800, letterSpacing: -4 }}>Gear that</div>
            <div style={{ fontSize: 104, lineHeight: 0.95, fontWeight: 800, letterSpacing: -4, color: "#2ee6d0" }}>keeps up.</div>
          </div>
          <div style={{ fontSize: 22, color: "rgba(226,232,245,0.65)", letterSpacing: 4, textTransform: "uppercase" }}>Audio · Peripherals · PCs · AI setup builder</div>
        </div>
      </div>
    ),
    size,
  );
}
