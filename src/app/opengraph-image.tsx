import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const size = {
  width: 1200,
  height: 630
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
          position: "relative",
          overflow: "hidden",
          background:
            "linear-gradient(180deg, rgb(247, 241, 232) 0%, rgb(234, 224, 210) 100%)",
          color: "rgb(23, 23, 26)",
          fontFamily: "sans-serif"
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.9), transparent 24%), radial-gradient(circle at 78% 18%, rgba(33,55,45,0.18), transparent 20%), radial-gradient(circle at 72% 82%, rgba(159,113,71,0.18), transparent 22%)"
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 72,
            top: 60,
            width: 360,
            height: 510,
            borderRadius: 40,
            border: "1px solid rgba(255,255,255,0.5)",
            background:
              "linear-gradient(180deg, rgba(31,34,41,0.98), rgba(17,19,24,0.98))",
            boxShadow: "0 28px 70px rgba(16,18,21,0.28)"
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 158,
            top: 118,
            width: 184,
            height: 280,
            borderRadius: "34% 34% 20% 20% / 22% 22% 16% 16%",
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.12), transparent 18%), linear-gradient(180deg, rgb(58,61,68) 0%, rgb(20,22,26) 48%, rgb(6,7,8) 100%)",
            boxShadow: "0 20px 36px rgba(4,5,6,0.3)"
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 204,
            top: 86,
            width: 92,
            height: 64,
            borderRadius: "16px 16px 40px 40px",
            background: "linear-gradient(180deg, rgb(53,56,65) 0%, rgb(13,15,19) 100%)"
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 332,
            top: 156,
            width: 78,
            height: 188,
            borderRadius: 34,
            transform: "rotate(18deg)",
            background: "linear-gradient(180deg, rgb(50,53,60) 0%, rgb(13,15,18) 100%)"
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 88,
            top: 156,
            width: 78,
            height: 188,
            borderRadius: 34,
            transform: "rotate(-18deg)",
            background: "linear-gradient(180deg, rgb(50,53,60) 0%, rgb(13,15,18) 100%)"
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 74,
            top: 70,
            display: "flex",
            flexDirection: "column",
            gap: 28,
            width: 660
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              fontSize: 28,
              letterSpacing: "0.35em",
              textTransform: "uppercase"
            }}
          >
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: 999,
                background: "linear-gradient(135deg, rgb(35,56,47), rgb(138,99,61))"
              }}
            />
            <span>{siteConfig.name}</span>
          </div>
          <div
            style={{
              fontSize: 108,
              lineHeight: 0.9,
              letterSpacing: "-0.06em",
              maxWidth: 760
            }}
          >
            Modern armor for cold cities.
          </div>
          <div
            style={{
              fontSize: 34,
              lineHeight: 1.4,
              color: "rgba(23,23,26,0.7)",
              maxWidth: 650
            }}
          >
            Editorial outerwear, restrained commerce, and a cleaner release-page experience.
          </div>
          <div style={{ display: "flex", gap: 14 }}>
            {["Limited drops", "Editorial product pages", "Fast preorder flow"].map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  minHeight: 42,
                  padding: "0 18px",
                  borderRadius: 999,
                  border: "1px solid rgba(23,23,26,0.08)",
                  background: "rgba(255,255,255,0.58)",
                  color: "rgba(23,23,26,0.68)",
                  fontSize: 22
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size
  );
}
