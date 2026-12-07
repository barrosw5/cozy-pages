import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Cozypages";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The logo, read once from the public folder and put in the image as a data address. */
const LOGO = `data:image/png;base64,${readFileSync(join(process.cwd(), "public", "logo.png")).toString("base64")}`;

/**
 * The image shown when the home page is shared: the name and the logo, on cream paper.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#f6f0e4",
        padding: 72,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div
          style={{
            fontSize: 110,
            fontWeight: 700,
            color: "#1f1a14",
            fontFamily: "serif",
          }}
        >
          Cozypages
        </div>
        <div
          style={{
            fontSize: 38,
            color: "#5a4f41",
            fontFamily: "serif",
            maxWidth: 460,
          }}
        >
          Your books, on a shelf of your own
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- this is an image for a share card, not a page */}
      <img src={LOGO} width={464} height={417} alt="" />
    </div>,
    size,
  );
}
