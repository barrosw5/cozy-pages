import { ImageResponse } from "next/og";

export const alt = "Cozypages";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Spines for the share image: colour, height and width, like the shelf on the home page. */
const SPINES = [
  ["#2d5a3d", 330, 54],
  ["#a5452d", 380, 70],
  ["#d6a23e", 300, 48],
  ["#2f6b70", 360, 62],
  ["#25405e", 320, 84],
  ["#8aa08a", 290, 50],
  ["#6b4a2f", 350, 60],
] as const;

/**
 * The image shown when the home page is shared: the name over a wooden shelf
 * with a row of books, on cream paper.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#f6f0e4",
        padding: 72,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div
          style={{
            fontSize: 96,
            fontWeight: 700,
            color: "#1f1a14",
            fontFamily: "serif",
          }}
        >
          Cozypages
        </div>
        <div style={{ fontSize: 36, color: "#5a4f41", fontFamily: "serif" }}>
          Your books, on a shelf of your own
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 6,
            paddingLeft: 24,
          }}
        >
          {SPINES.map(([color, height, width]) => (
            <div
              key={color}
              style={{ background: color, height, width, borderRadius: 3 }}
            />
          ))}
        </div>
        <div style={{ height: 28, background: "#7a5638", borderRadius: 4 }} />
      </div>
    </div>,
    size,
  );
}
