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
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.98) 52%, #ffffff 100%)",
          color: "#0f172a",
          fontFamily: "Arial, sans-serif",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 20% 20%, rgba(99,102,241,0.08), transparent 28%), radial-gradient(circle at 80% 22%, rgba(124,58,237,0.14), transparent 30%), radial-gradient(circle at 50% 82%, rgba(59,130,246,0.08), transparent 32%)",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            inset: 0,
            opacity: 0.06,
            backgroundImage:
              "linear-gradient(rgba(15,23,42,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.18) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            padding: "56px 72px",
            textAlign: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              marginBottom: 26,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "-0.03em",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 66,
                  height: 66,
                  borderRadius: 18,
                  background:
                    "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                  color: "#ffffff",
                  boxShadow: "0 18px 40px rgba(79,70,229,0.28)",
                  fontSize: 24,
                }}
              >
                1v1
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                }}
              >
                <span>oneVoneStudios</span>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "rgba(15, 23, 42, 0.65)",
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
                  }}
                >
                  Competitive Football Esports
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                fontSize: 88,
                fontWeight: 800,
                lineHeight: 0.88,
                letterSpacing: "-0.06em",
                textTransform: "uppercase",
                maxWidth: 960,
              }}
            >
              <span>Compete.</span>
              <span style={{ color: "#6d28d9" }}>Win. Stream.</span>
            </div>
            <div
              style={{
                display: "flex",
                maxWidth: 800,
                fontSize: 28,
                lineHeight: 1.35,
                color: "rgba(71, 85, 105, 0.92)",
              }}
            >
              Play skill-based EA Sports FC leagues, earn rewards, and stream
              live gameplay on Twitch and YouTube for extra revenue.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 34,
              padding: "18px 36px",
              borderRadius: 14,
              background: "#111827",
              color: "#ffffff",
              fontSize: 28,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              boxShadow: "0 16px 32px rgba(15, 23, 42, 0.14)",
            }}
          >
            Sign Up Free
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 36,
              gap: 18,
              padding: "16px 28px",
              borderRadius: 999,
              background: "#ffffff",
              border: "1px solid rgba(226, 232, 240, 1)",
              boxShadow: "0 14px 36px rgba(15, 23, 42, 0.08)",
            }}
          >
            <span
              style={{
                display: "flex",
                color: "#7c3aed",
                fontSize: 26,
                fontWeight: 800,
              }}
            >
              ✓
            </span>
            <span
              style={{
                display: "flex",
                fontSize: 20,
                fontWeight: 800,
                color: "#0f172a",
                textTransform: "uppercase",
                letterSpacing: "0.12em",
              }}
            >
              Certified Cross-Play
            </span>
            <div
              style={{
                display: "flex",
                width: 1,
                height: 24,
                background: "#e2e8f0",
              }}
            />
            <div
              style={{
                display: "flex",
                gap: 14,
                color: "#64748b",
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              <span>PS</span>
              <span>XB</span>
              <span>PC</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              position: "absolute",
              right: 48,
              bottom: 30,
              fontSize: 18,
              fontWeight: 700,
              color: "rgba(15, 23, 42, 0.5)",
              letterSpacing: "0.04em",
            }}
          >
            onevonestudios.com
          </div>
        </div>
      </div>
    ),
    size
  );
}
