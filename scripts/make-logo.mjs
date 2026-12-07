// Makes the logo files from the drawing in design/logo-source.jpg (a picture on a white background):
//
//   public/logo.png                      the logo with no background (transparent), trimmed to the drawing
//   public/icons/icon-192.png, -512.png  the app icon: the logo on a cream tile with rounded corners
//   public/icons/icon-maskable-512.png   the same, full-bleed with a safe margin (the phone cuts its own shape)
//   public/icons/apple-touch-icon.png    the iPhone home-screen icon (iOS fills transparency with black, so it is opaque)
//   src/app/favicon.ico                  the browser tab icon (16, 32 and 48 px, PNG inside)
//
// Run it again only when the drawing changes: `node scripts/make-logo.mjs`. It draws in Chromium (already installed for the
// tests), so it needs no image library.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const CREAM = "#f6f0e4";
const source = readFileSync("design/logo-source.jpg").toString("base64");

const browser = await chromium.launch();
const page = await browser.newPage();

/** Everything that draws happens in the page; the files are written here. */
const made = await page.evaluate(
  async ({ jpeg, cream }) => {
    const image = new Image();
    image.src = `data:image/jpeg;base64,${jpeg}`;
    await image.decode();
    const w = image.naturalWidth;
    const h = image.naturalHeight;

    // 1. Read the pixels.
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0);
    const picture = context.getImageData(0, 0, w, h);
    const px = picture.data;
    const lightest = (i) => Math.min(px[i], px[i + 1], px[i + 2]);

    // 2. The background is what white can reach from the edges of the picture (never the cream pages inside the books,
    //    which the dark outline closes off).
    const outside = new Uint8Array(w * h);
    const queue = [];
    const push = (x, y) => {
      const p = y * w + x;
      if (!outside[p] && lightest(p * 4) >= 215) {
        outside[p] = 1;
        queue.push(p);
      }
    };
    for (let x = 0; x < w; x += 1) {
      push(x, 0);
      push(x, h - 1);
    }
    for (let y = 0; y < h; y += 1) {
      push(0, y);
      push(w - 1, y);
    }
    while (queue.length) {
      const p = queue.pop();
      const x = p % w;
      const y = (p - x) / w;
      if (x > 0) push(x - 1, y);
      if (x < w - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < h - 1) push(x, y + 1);
    }

    //    White that the outline closes off from the edge (the gap between the leaning book and the next) is background too.
    //    The pages of the books are cream, never this white.
    for (let p = 0; p < w * h; p += 1)
      if (!outside[p] && lightest(p * 4) >= 238) outside[p] = 1;

    // 3. The edge of the drawing is a soft blend of the dark outline and the white: turn the white part of the blend into
    //    transparency, so the edge has no white halo on any colour.
    const OUTLINE = [30, 26, 24];
    const band = (x, y) => {
      for (let dy = -2; dy <= 2; dy += 1)
        for (let dx = -2; dx <= 2; dx += 1) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h && outside[ny * w + nx])
            return true;
        }
      return false;
    };
    for (let y = 0; y < h; y += 1)
      for (let x = 0; x < w; x += 1) {
        const p = y * w + x;
        const i = p * 4;
        if (outside[p]) {
          px[i + 3] = 0;
        } else if (band(x, y) && lightest(i) > 90) {
          const alpha = Math.max(
            0,
            Math.min(1, (255 - lightest(i)) / (255 - 35)),
          );
          px[i] = OUTLINE[0];
          px[i + 1] = OUTLINE[1];
          px[i + 2] = OUTLINE[2];
          px[i + 3] = Math.round(alpha * 255);
        }
      }
    context.putImageData(picture, 0, 0);

    // 4. Trim to the drawing.
    let x0 = w,
      y0 = h,
      x1 = 0,
      y1 = 0;
    for (let y = 0; y < h; y += 1)
      for (let x = 0; x < w; x += 1)
        if (px[(y * w + x) * 4 + 3] > 12) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    const pad = 6;
    x0 = Math.max(0, x0 - pad);
    y0 = Math.max(0, y0 - pad);
    x1 = Math.min(w - 1, x1 + pad);
    y1 = Math.min(h - 1, y1 + pad);
    const trimmed = document.createElement("canvas");
    trimmed.width = x1 - x0 + 1;
    trimmed.height = y1 - y0 + 1;
    trimmed
      .getContext("2d")
      .drawImage(
        canvas,
        x0,
        y0,
        trimmed.width,
        trimmed.height,
        0,
        0,
        trimmed.width,
        trimmed.height,
      );

    const png = (c) => c.toDataURL("image/png").split(",")[1];

    /** The logo on a square: transparent or on a colour, with a margin, and (for a tile) rounded corners. */
    const tile = (size, { background, margin, radius = 0 }) => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      if (background) {
        g.fillStyle = background;
        g.beginPath();
        g.roundRect(0, 0, size, size, size * radius);
        g.fill();
      }
      const room = size * (1 - 2 * margin);
      const scale = Math.min(room / trimmed.width, room / trimmed.height);
      const dw = trimmed.width * scale;
      const dh = trimmed.height * scale;
      g.drawImage(trimmed, (size - dw) / 2, (size - dh) / 2, dw, dh);
      return png(c);
    };

    // The logo itself: no more than 1024 px wide, as tight as the drawing.
    const longest = 1024;
    const k = Math.min(1, longest / Math.max(trimmed.width, trimmed.height));
    const master = document.createElement("canvas");
    master.width = Math.round(trimmed.width * k);
    master.height = Math.round(trimmed.height * k);
    const mg = master.getContext("2d");
    mg.imageSmoothingQuality = "high";
    mg.drawImage(trimmed, 0, 0, master.width, master.height);

    return {
      logo: png(master),
      size: [master.width, master.height],
      icon192: tile(192, { background: cream, margin: 0.13, radius: 0.22 }),
      icon512: tile(512, { background: cream, margin: 0.13, radius: 0.22 }),
      maskable: tile(512, { background: cream, margin: 0.2 }),
      apple: tile(180, { background: cream, margin: 0.14 }),
      fav16: tile(16, { background: cream, margin: 0.06, radius: 0.22 }),
      fav32: tile(32, { background: cream, margin: 0.08, radius: 0.22 }),
      fav48: tile(48, { background: cream, margin: 0.1, radius: 0.22 }),
    };
  },
  { jpeg: source, cream: CREAM },
);
await browser.close();

const bytes = (base64) => Buffer.from(base64, "base64");
mkdirSync("public/icons", { recursive: true });
writeFileSync("public/logo.png", bytes(made.logo));
writeFileSync("public/icons/icon-192.png", bytes(made.icon192));
writeFileSync("public/icons/icon-512.png", bytes(made.icon512));
writeFileSync("public/icons/icon-maskable-512.png", bytes(made.maskable));
writeFileSync("public/icons/apple-touch-icon.png", bytes(made.apple));

/** An .ico file that holds PNG pictures (every browser reads them). */
function ico(pictures) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(pictures.length, 4);
  let offset = 6 + 16 * pictures.length;
  const entries = pictures.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...pictures.map((p) => p.data)]);
}
writeFileSync(
  "src/app/favicon.ico",
  ico([
    { size: 16, data: bytes(made.fav16) },
    { size: 32, data: bytes(made.fav32) },
    { size: 48, data: bytes(made.fav48) },
  ]),
);
console.log(`Logo ${made.size.join("x")} px, icons and favicon written.`);
