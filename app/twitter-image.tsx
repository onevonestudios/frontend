import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function TwitterImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: "56px",
          background:
            "radial-gradient(circle at top left, rgba(59,130,246,0.28) 0, transparent 36%), linear-gradient(135deg, #050b17 0%, #101826 100%)",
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
            borderRadius: 28,
            padding: "44px 48px",
            background:
              "linear-gradient(180deg, rgba(15,23,42,0.9) 0%, rgba(5,11,23,0.72) 100%)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 68,
                  height: 68,
                  borderRadius: 18,
                  background:
                    "linear-gradient(135deg, rgba(59,130,246,0.95), rgba(16,185,129,0.9))",
                }}
              >
                1v1
              </div>
              <span>oneVoneStudios</span>
            </div>
            <div
              style={{
                display: "flex",
                padding: "10px 18px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.12)",
                fontSize: 18,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "rgba(226,232,240,0.84)",
              }}
            >
              Skill-Based Esports
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                display: "flex",
                maxWidth: 860,
                fontSize: 74,
                fontWeight: 800,
                letterSpacing: "-0.06em",
                lineHeight: 1.02,
              }}
            >
              Compete, rank up, and follow live football esports results.
            </div>
            <div
              style={{
                display: "flex",
                maxWidth: 760,
                fontSize: 28,
                lineHeight: 1.35,
                color: "rgba(226,232,240,0.82)",
              }}
            >
              oneVoneStudios brings together 1v1 leagues, Champions League
              brackets, and high-signal match tracking in one platform.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 22,
              color: "rgba(226,232,240,0.82)",
            }}
          >
            <div style={{ display: "flex", gap: 18 }}>
              <span>Leagues</span>
              <span>Scores</span>
              <span>Tournaments</span>
            </div>
            <div style={{ display: "flex", fontWeight: 700 }}>@oneVonestudios</div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
