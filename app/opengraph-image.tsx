import { ImageResponse } from "next/og";
import { getFullLogoSvgDataUrl } from "@/lib/og-full-logo-data-url";

export const alt = "oneVoneStudios";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoSrc = await getFullLogoSvgDataUrl();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(180deg, #f8fafc 0%, #ffffff 55%, #f1f5f9 100%)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            padding: "48px 64px",
          }}
        >
          <img
            src={logoSrc}
            alt=""
            width={960}
            height={288}
            style={{
              width: "960px",
              height: "288px",
              objectFit: "contain",
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
