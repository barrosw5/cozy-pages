import {
  CanvasTexture,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from "three";
import { hexToRgb, readableTextOn, rgbToHex } from "./color";
import { fitTitle } from "./titleFit";

/** The text colours for spines and covers: `light` on dark ones, `dark` on light ones. */
export type Inks = { light: string; dark: string };

/** The font the app serves for titles (see `globals.css`). */
const TITLE_FONT = '"Lora Variable", Georgia, serif';

/**
 * Makes the browser load the title font, so canvases do not draw with a fallback.
 *
 * @returns A promise that settles when the font is ready (or could not load; the fallback serif is then used).
 */
export async function loadTitleFont(): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load(`700 32px ${TITLE_FONT}`),
      document.fonts.load(`italic 400 32px ${TITLE_FONT}`),
    ]);
  } catch {
    // The fallback serif is fine.
  }
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(2, Math.round(width));
  canvas.height = Math.max(2, Math.round(height));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("A 2D canvas is not available");
  return { canvas, context };
}

type TextureOptions = {
  /** Colour data (true) or data such as normals and roughness (false). */
  color?: boolean;
  repeat?: boolean;
  anisotropy?: number;
};

function toTexture(
  canvas: HTMLCanvasElement,
  { color = true, repeat = false, anisotropy = 8 }: TextureOptions = {},
): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  if (color) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

/** A small repeatable pseudo-random generator, so textures look the same every time. */
function random(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

/**
 * Mixes a colour towards white or black.
 *
 * @param hex - The colour, as `#rrggbb`.
 * @param amount - From -1 (black) to 1 (white); 0 changes nothing.
 * @returns The new colour, as `#rrggbb`.
 */
export function shade(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  const target = amount > 0 ? 255 : 0;
  const k = Math.abs(amount);
  return rgbToHex({
    r: r + (target - r) * k,
    g: g + (target - g) * k,
    b: b + (target - b) * k,
  });
}

/**
 * Turns a height picture (bright is high) into a normal map, which lets light
 * find the tiny bumps of cloth, wood and paper.
 */
function normalMapFrom(
  height: HTMLCanvasElement,
  strength: number,
): HTMLCanvasElement {
  const { width, height: h } = height;
  const source = height
    .getContext("2d", { willReadFrequently: true })!
    .getImageData(0, 0, width, h).data;
  const { canvas, context } = makeCanvas(width, h);
  const image = context.createImageData(width, h);
  const at = (x: number, y: number) =>
    source[(((y + h) % h) * width + ((x + width) % width)) * 4]! / 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < width; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const length = Math.hypot(dx, dy, 1);
      const i = (y * width + x) * 4;
      image.data[i] = ((-dx / length) * 0.5 + 0.5) * 255;
      image.data[i + 1] = ((dy / length) * 0.5 + 0.5) * 255;
      image.data[i + 2] = ((1 / length) * 0.5 + 0.5) * 255;
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

/** The maps that make a surface look like a real material. */
export type SurfaceMaps = { map: Texture; normalMap: Texture };

/**
 * The edge of the pages: many thin sheets, with a few lines a little different.
 *
 * @param paper - The paper colour (`#rrggbb`).
 * @returns The colour and the bumps, both repeating.
 * @throws Error if the browser has no 2D canvas.
 */
export function paperMaps(paper: string): SurfaceMaps {
  const size = 256;
  const color = makeCanvas(size, size);
  const bumps = makeCanvas(size, size);
  const next = random(3);
  color.context.fillStyle = paper;
  color.context.fillRect(0, 0, size, size);
  bumps.context.fillStyle = "#808080";
  bumps.context.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const grey = 110 + next() * 70;
    bumps.context.fillStyle = `rgb(${grey},${grey},${grey})`;
    bumps.context.fillRect(0, y, size, 1);
    color.context.fillStyle = shade(paper, (next() - 0.62) * 0.16);
    color.context.globalAlpha = 0.5;
    color.context.fillRect(0, y, size, 1);
  }
  color.context.globalAlpha = 1;
  return {
    map: toTexture(color.canvas, { repeat: true }),
    normalMap: toTexture(normalMapFrom(bumps.canvas, 1.4), {
      color: false,
      repeat: true,
    }),
  };
}

/**
 * A painted plaster wall: the colour with a very faint mottling, and a
 * slightly rough surface.
 *
 * @param base - The wall colour (`#rrggbb`).
 * @returns The colour and the bumps, both repeating.
 * @throws Error if the browser has no 2D canvas.
 */
export function plasterMaps(base: string): SurfaceMaps {
  const size = 512;
  const color = makeCanvas(size, size);
  const bumps = makeCanvas(size, size);
  const next = random(21);
  color.context.fillStyle = base;
  color.context.fillRect(0, 0, size, size);
  bumps.context.fillStyle = "#808080";
  bumps.context.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const x = next() * size;
    const y = next() * size;
    const radius = 8 + next() * 46;
    color.context.fillStyle = shade(base, next() > 0.5 ? 0.04 : -0.05);
    color.context.globalAlpha = 0.1 + next() * 0.16;
    color.context.beginPath();
    color.context.arc(x, y, radius, 0, Math.PI * 2);
    color.context.fill();
    const grey = 110 + next() * 40;
    bumps.context.fillStyle = `rgb(${grey},${grey},${grey})`;
    bumps.context.globalAlpha = 0.4;
    bumps.context.beginPath();
    bumps.context.arc(x, y, radius * 0.5, 0, Math.PI * 2);
    bumps.context.fill();
  }
  // Fine speckle, like sand in the paint.
  for (let i = 0; i < 9000; i++) {
    const grey = 90 + next() * 90;
    bumps.context.fillStyle = `rgb(${grey},${grey},${grey})`;
    bumps.context.globalAlpha = 0.5;
    bumps.context.fillRect(next() * size, next() * size, 1.2, 1.2);
  }
  color.context.globalAlpha = 1;
  return {
    map: toTexture(color.canvas, { repeat: true }),
    normalMap: toTexture(normalMapFrom(bumps.canvas, 1.2), {
      color: false,
      repeat: true,
    }),
  };
}

/**
 * A soft dark patch, bright in the middle and fading to nothing, used as the
 * shadow a book casts on the plank right under it.
 *
 * @returns A grey texture (alpha comes from the brightness).
 * @throws Error if the browser has no 2D canvas.
 */
export function contactShadowTexture(): Texture {
  const size = 128;
  const { canvas, context } = makeCanvas(size, size);
  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.05,
    size / 2,
    size / 2,
    size / 2,
  );
  gradient.addColorStop(0, "rgba(0,0,0,0.9)");
  gradient.addColorStop(0.55, "rgba(0,0,0,0.35)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return toTexture(canvas, { color: false });
}

/** The maps of one book's spine. */
export type SpineMaps = {
  /** The colour, with the title and the lines in ink. */
  map: Texture;
  /** Roughness (green) and metalness (blue) in one: the gold foil is shiny and metal. */
  orm: Texture;
};

/**
 * The spine of a book: its colour, a hinge groove at each edge, raised bands
 * near the ends in gold foil, and the whole title turned a quarter turn,
 * reading downwards, as small as it needs to be to fit.
 *
 * @param title - The book title.
 * @param color - The spine colour (`#rrggbb`).
 * @param ratio - The spine's height divided by its width.
 * @param inks - The text colours to use on a dark and on a light spine.
 * @param foil - The colour of the gold foil lines (`#rrggbb`).
 * @param maxHeight - The tallest texture allowed (px), from the graphics card.
 * @param volume - The number in its series, if it has one: shown upright at the foot of the spine.
 * @returns The colour and the foil mask (roughness and metalness).
 * @throws Error if the browser has no 2D canvas.
 */
export function spineMaps(
  title: string,
  color: string,
  ratio: number,
  inks: Inks,
  foil: string,
  maxHeight = 2048,
  volume?: number,
): SpineMaps {
  const height = Math.min(maxHeight, 1280);
  const width = Math.max(48, Math.round(height / ratio));
  const paint = makeCanvas(width, height);
  const orm = makeCanvas(width, height);
  const ink = readableTextOn(color) === "light" ? inks.light : inks.dark;
  const c = paint.context;

  c.fillStyle = color;
  c.fillRect(0, 0, width, height);
  orm.context.fillStyle = "rgb(0,200,0)"; // rough cloth, no metal
  orm.context.fillRect(0, 0, width, height);

  // Hinge grooves: a thin dark line and a light one at each edge, where the spine meets the boards.
  for (const x of [width * 0.06, width * 0.94]) {
    c.fillStyle = shade(color, -0.5);
    c.globalAlpha = 0.55;
    c.fillRect(x - 1.5, 0, 3, height);
  }
  c.globalAlpha = 1;

  // Raised bands of gold foil near both ends: shiny and metal.
  const bands = [0.045, 0.062, 0.938, 0.955].map((p) => p * height);
  const lineHeight = Math.max(3, height * 0.004);
  for (const y of bands) {
    c.fillStyle = foil;
    c.fillRect(width * 0.1, y, width * 0.8, lineHeight);
    orm.context.fillStyle = "rgb(0,60,255)";
    orm.context.fillRect(width * 0.1, y, width * 0.8, lineHeight);
  }

  // The title, the whole of it, turned a quarter turn and reading downwards.
  // A volume number takes a little of the foot, so the title is a bit shorter.
  const usable = height * (1 - 0.22 - (volume === undefined ? 0 : 0.07));
  const layout = fitTitle(title, {
    length: usable,
    thickness: width * 0.7,
    maxSize: width * 0.34,
    measure: (text, size) => {
      c.font = `700 ${size}px ${TITLE_FONT}`;
      return c.measureText(text).width;
    },
  });
  c.save();
  c.translate(
    width / 2,
    height / 2 - (volume === undefined ? 0 : height * 0.035),
  );
  c.rotate(Math.PI / 2);
  c.fillStyle = ink;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `700 ${layout.size}px ${TITLE_FONT}`;
  const gap = layout.size * 1.15;
  layout.lines.forEach((line, i) => {
    const offset = (i - (layout.lines.length - 1) / 2) * gap;
    c.fillText(line, 0, offset);
  });
  c.restore();

  // The number in the series, upright, between the title and the foot bands.
  if (volume !== undefined) {
    const size = Math.min(width * 0.46, height * 0.045);
    for (const [context, fill] of [
      [c, ink],
      [orm.context, "rgb(0,90,255)"],
    ] as const) {
      if (context === orm.context && readableTextOn(color) !== "light")
        continue;
      context.fillStyle = fill;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = `700 ${size}px ${TITLE_FONT}`;
      context.fillText(String(volume), width / 2, height * 0.9);
    }
  }

  // The title is stamped in foil on dark spines, so the ink is shiny too.
  if (readableTextOn(color) === "light") {
    const o = orm.context;
    o.save();
    o.translate(width / 2, height / 2);
    o.rotate(Math.PI / 2);
    o.fillStyle = "rgb(0,90,255)";
    o.textAlign = "center";
    o.textBaseline = "middle";
    o.font = `700 ${layout.size}px ${TITLE_FONT}`;
    layout.lines.forEach((line, i) => {
      o.fillText(line, 0, (i - (layout.lines.length - 1) / 2) * gap);
    });
    o.restore();
  }

  return {
    map: toTexture(paint.canvas, { anisotropy: 8 }),
    orm: toTexture(orm.canvas, { color: false }),
  };
}

/** Cuts a title short with "…" so it fits in a width (px). */
function fit(
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
): string {
  if (context.measureText(text).width <= width) return text;
  let cut = text;
  while (cut.length > 1 && context.measureText(`${cut}…`).width > width) {
    cut = cut.slice(0, -1);
  }
  return `${cut.trimEnd()}…`;
}

/**
 * A plain cover for a book with no cover image: its colour, the title and the
 * author. No ornaments.
 *
 * @param title - The book title.
 * @param authors - The authors.
 * @param color - The cover colour (`#rrggbb`).
 * @param inks - The text colours to use on a dark and on a light cover.
 * @returns The texture.
 * @throws Error if the browser has no 2D canvas.
 */
export function fallbackCoverTexture(
  title: string,
  authors: readonly string[],
  color: string,
  inks: Inks,
): CanvasTexture {
  const width = 400;
  const height = 600;
  const { canvas, context } = makeCanvas(width, height);
  const ink = readableTextOn(color) === "light" ? inks.light : inks.dark;
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
  context.fillStyle = ink;
  context.textAlign = "center";
  context.textBaseline = "top";
  context.font = `700 40px ${TITLE_FONT}`;
  let y = 70;
  let line = "";
  const lines: string[] = [];
  for (const word of title.split(" ")) {
    const attempt = line ? `${line} ${word}` : word;
    if (context.measureText(attempt).width > width - 80 && line) {
      lines.push(line);
      line = word;
    } else {
      line = attempt;
    }
  }
  lines.push(line);
  for (const text of lines.slice(0, 5)) {
    context.fillText(text, width / 2, y);
    y += 50;
  }
  context.font = `italic 400 24px ${TITLE_FONT}`;
  context.textBaseline = "bottom";
  context.fillText(
    fit(context, authors.join(", "), width - 80),
    width / 2,
    height - 50,
  );
  return toTexture(canvas);
}

/**
 * The printed spine of a paperback: a flat colour with the title and the
 * author in ink, sometimes a second colour block or thin stripes, a small
 * publisher mark, and the wear of a book that has been read: light creases
 * along the hinges, a pale line where the spine was bent, and print speckle.
 * It is matte paper, so there is no foil and no shine.
 *
 * @param title - The book title.
 * @param author - The first author (may be empty).
 * @param color - The spine colour (`#rrggbb`).
 * @param ratio - The spine's height divided by its width.
 * @param inks - The text colours to use on a dark and on a light spine.
 * @param variant - A number that picks the layout (the same book always gets the same one).
 * @param maxHeight - The tallest texture allowed (px), from the graphics card.
 * @param volume - The number in its series, if it has one: it takes the place of the publisher's ring at the foot.
 * @returns The colour map.
 * @throws Error if the browser has no 2D canvas.
 */
export function paperbackSpineMap(
  title: string,
  author: string,
  color: string,
  ratio: number,
  inks: Inks,
  variant: number,
  maxHeight = 2048,
  volume?: number,
): Texture {
  const height = Math.min(maxHeight, 1280);
  const width = Math.max(48, Math.round(height / ratio));
  const { canvas, context: c } = makeCanvas(width, height);
  const next = random(variant * 7919 + 13);
  const ink = readableTextOn(color) === "light" ? inks.light : inks.dark;
  const layout = variant % 4;

  c.fillStyle = color;
  c.fillRect(0, 0, width, height);

  // A second block of colour at the foot, or thin stripes, depending on the layout.
  if (layout === 1) {
    c.fillStyle = shade(
      color,
      readableTextOn(color) === "light" ? 0.16 : -0.22,
    );
    c.fillRect(0, height * 0.74, width, height * 0.26);
  } else if (layout === 2) {
    c.fillStyle = ink;
    c.globalAlpha = 0.85;
    for (const y of [0.035, 0.05, 0.95, 0.965]) {
      c.fillRect(0, y * height, width, Math.max(2, height * 0.0035));
    }
    c.globalAlpha = 1;
  }

  const set = (text: string, size: number, weight: number) => {
    c.font = `${weight} ${size}px ${TITLE_FONT}`;
    return c.measureText(text).width;
  };
  const along = (draw: () => void, y: number) => {
    c.save();
    c.translate(width / 2, y);
    c.rotate(Math.PI / 2);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = ink;
    draw();
    c.restore();
  };

  // The title, the whole of it, in the upper part (or the middle).
  const titleCentre =
    layout === 1 ? height * 0.38 : layout === 3 ? height * 0.36 : height * 0.45;
  const titleRoom = layout === 1 ? height * 0.66 : height * 0.72;
  const fitted = fitTitle(title, {
    length: titleRoom,
    thickness: width * 0.78,
    maxSize: width * 0.4,
    measure: (text, size) => set(text, size, 700),
  });
  const lineGap = fitted.size * 1.12;
  along(() => {
    c.font = `700 ${fitted.size}px ${TITLE_FONT}`;
    fitted.lines.forEach((line, i) => {
      c.fillText(line, 0, (i - (fitted.lines.length - 1) / 2) * lineGap);
    });
  }, titleCentre);

  // The author, small, near the foot.
  if (author) {
    const room = height * 0.28;
    const size = Math.min(width * 0.2, room / Math.max(1, set(author, 1, 500)));
    along(
      () => {
        c.font = `500 ${size}px ${TITLE_FONT}`;
        c.fillText(author, 0, 0);
      },
      height * (layout === 1 ? 0.87 : 0.8),
    );
  }

  // The publisher's mark: a small ring at the very foot, with the number of the volume in it when there is one.
  c.strokeStyle = ink;
  c.lineWidth = Math.max(1.5, width * 0.03);
  const ring = volume === undefined ? 0.17 : 0.3;
  c.beginPath();
  c.arc(width / 2, height * 0.945, width * ring, 0, Math.PI * 2);
  c.stroke();
  if (volume !== undefined) {
    c.fillStyle = ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `700 ${width * (String(volume).length > 2 ? 0.26 : 0.4)}px ${TITLE_FONT}`;
    c.fillText(String(volume), width / 2, height * 0.945);
  }

  // Wear: the hinges go pale, there is a bent line across the spine, and the print has speckle.
  c.fillStyle = "#ffffff";
  for (const x of [0.04, 0.07, 0.93, 0.96]) {
    c.globalAlpha = 0.1 + next() * 0.12;
    c.fillRect(width * x - 1, 0, 1.5, height);
  }
  c.globalAlpha = 0.14;
  c.fillRect(width * 0.18, height * (0.3 + next() * 0.4), width * 0.64, 1.5);
  c.globalAlpha = 0.07;
  for (let i = 0; i < 1400; i++) {
    c.fillStyle = next() > 0.5 ? "#ffffff" : "#000000";
    c.fillRect(next() * width, next() * height, 1.2, 1.2);
  }
  c.globalAlpha = 1;
  return toTexture(canvas, { anisotropy: 8 });
}
