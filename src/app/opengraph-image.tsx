import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #141618 0%, #1f2326 55%, #181b1d 100%)",
          color: "#F1F1EF",
          padding: "56px 64px",
          fontFamily: "Arial, sans-serif",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", inset: 0, display: "flex" }}>
          <div style={{ position: "absolute", right: -80, top: -80, width: 360, height: 360, borderRadius: 999, background: "rgba(79,163,255,0.16)" }} />
          <div style={{ position: "absolute", right: 220, bottom: -120, width: 320, height: 320, borderRadius: 999, background: "rgba(233,120,50,0.14)" }} />
          <div style={{ position: "absolute", left: 64, top: 56, width: 280, height: 2, background: "rgba(255,255,255,0.08)" }} />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: "#1B1D1F",
                border: "1px solid #4FA3FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#4FA3FF",
                fontSize: 34,
                fontWeight: 700,
              }}
            >
              ₹
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 28, color: "#D5D6D7", letterSpacing: 1 }}>ARTHSUTRA</div>
              <div style={{ fontSize: 16, color: "#A9ACAF" }}>India financial calculator suite</div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 16px",
              borderRadius: 999,
              border: "1px solid #494C4F",
              color: "#D5D6D7",
              fontSize: 18,
              background: "rgba(255,255,255,0.03)",
            }}
          >
            Privacy-first • Client-side
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 920 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5 }}>
            Estimate beyond guesswork.
          </div>
          <div style={{ fontSize: 30, color: "#D5D6D7", lineHeight: 1.35 }}>
            Clear Indian money decisions with transparent assumptions.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", gap: 14, fontSize: 24, color: "#F1F1EF" }}>
            <span style={{ color: "#4FA3FF" }}>Tax</span>
            <span style={{ color: "#74777A" }}>•</span>
            <span>SIP</span>
            <span style={{ color: "#74777A" }}>•</span>
            <span>Loan</span>
            <span style={{ color: "#74777A" }}>•</span>
            <span>Retirement</span>
            <span style={{ color: "#74777A" }}>•</span>
            <span>Budget</span>
            <span style={{ color: "#A9ACAF" }}>(INR)</span>
          </div>
          <div style={{ fontSize: 20, color: "#A9ACAF" }}>FY 2025-26 New vs Old regime</div>
        </div>
      </div>
    ),
    size
  );
}
