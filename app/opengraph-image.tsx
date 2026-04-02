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
          display: "flex",
          width: "100%",
          height: "100%",
          padding: "56px",
          background:
            "radial-gradient(circle at top right, #7c3aed 0, rgba(124, 58, 237, 0.18) 28%, transparent 48%), linear-gradient(135deg, #050b17 0%, #0b1220 55%, #111827 100%)",
          color: "#f8fafc",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 28,
            padding: "44px 48px",
            background: "rgba(5, 11, 23, 0.45)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: "-0.04em",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 72,
                height: 72,
                borderRadius: 20,
                background:
                  "linear-gradient(135deg, rgba(59,130,246,0.9), rgba(124,58,237,0.9))",
                fontSize: 28,
              }}
            >
              1v1
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span>oneVoneStudios</span>
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 500,
                  opacity: 0.72,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                }}
              >
                Competitive Football Esports
              </span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                display: "flex",
                fontSize: 76,
                fontWeight: 800,
                lineHeight: 1.02,
                letterSpacing: "-0.06em",
                maxWidth: 880,
              }}
            >
              Play elite 1v1 football leagues, brackets, and live score matches.
            </div>
            <div
              style={{
                display: "flex",
                maxWidth: 820,
                fontSize: 28,
                lineHeight: 1.35,
                color: "rgba(226, 232, 240, 0.88)",
              }}
            >
              Skill-based tournaments, competitive rankings, and a platform built
              for serious football gamers.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 22,
              color: "rgba(226, 232, 240, 0.82)",
            }}
          >
            <div style={{ display: "flex", gap: 18 }}>
              <span>Leagues</span>
              <span>Champions League</span>
              <span>Live Scores</span>
            </div>
            <div style={{ display: "flex", fontWeight: 700 }}>onevonestudios.com</div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
