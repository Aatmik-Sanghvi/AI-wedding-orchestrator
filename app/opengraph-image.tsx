import { ImageResponse } from "next/og";

export const alt =
  "Vows & Hours — Indian Wedding Timeline, AI Studio & WhatsApp RSVPs";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f8f6f2",
          padding: "56px",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#ffffff",
            border: "2px solid #e5d8e1",
            borderRadius: "28px",
            padding: "48px 64px",
            gap: "28px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "24px",
            }}
          >
            <svg
              width="96"
              height="96"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="28" height="28" rx="8" fill="#59384F" />
              <circle
                cx="14"
                cy="10.25"
                r="4.25"
                stroke="#FCF2D9"
                strokeWidth="1.6"
              />
              <circle
                cx="14"
                cy="17.75"
                r="4.25"
                stroke="#FCF2D9"
                strokeWidth="1.6"
              />
              <circle cx="14" cy="14" r="1.25" fill="#F5E2AF" />
            </svg>
            <div
              style={{
                display: "flex",
                fontSize: "68px",
                fontWeight: 700,
                color: "#29232d",
                letterSpacing: "-0.02em",
              }}
            >
              Vows &amp; Hours
            </div>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "28px",
              fontWeight: 500,
              color: "#746c76",
              textAlign: "center",
              maxWidth: "820px",
              lineHeight: 1.4,
            }}
          >
            Indian Wedding Timeline, AI Studio &amp; WhatsApp RSVPs
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              marginTop: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: "999px",
                backgroundColor: "#fcf2d9",
                border: "1px solid #f5e2af",
                color: "#956718",
                fontSize: "18px",
                fontWeight: 600,
              }}
            >
              Ceremony &amp; Muhurat Schedule
            </div>
            <div
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: "999px",
                backgroundColor: "#eee6ec",
                border: "1px solid #e5d8e1",
                color: "#59384f",
                fontSize: "18px",
                fontWeight: 600,
              }}
            >
              AI Hashtags &amp; Posters
            </div>
            <div
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: "999px",
                backgroundColor: "#eaf4ee",
                border: "1px solid #cce3d5",
                color: "#27644b",
                fontSize: "18px",
                fontWeight: 600,
              }}
            >
              WhatsApp RSVPs &amp; Reminders
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
