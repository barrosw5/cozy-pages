import { BufferGeometry, PlaneGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * A rounded box: a slab with softly rounded edges, so light catches the edges
 * like on a real cover or plank.
 *
 * @param width - Size along x.
 * @param height - Size along y.
 * @param depth - Size along z.
 * @param radius - How round the edges are (kept below half the thinnest side).
 * @returns The geometry. Its six faces keep the order of a plain box (+x, -x, +y, -y, +z, -z), so a material list works.
 */
export function roundedSlab(
  width: number,
  height: number,
  depth: number,
  radius: number,
): BufferGeometry {
  const limit = Math.min(width, height, depth) / 2 - 0.0005;
  return new RoundedBoxGeometry(
    width,
    height,
    depth,
    3,
    Math.max(0.0005, Math.min(radius, limit)),
  );
}

/**
 * The spine of a book: not a flat board but a surface that bulges outwards a
 * little in the middle, as a real spine does.
 *
 * @param width - The width of the spine (the thickness of the book).
 * @param height - The height of the spine.
 * @param bulge - How far the middle sticks out beyond the edges.
 * @returns A plane facing +z, curved along x.
 */
export function curvedSpine(
  width: number,
  height: number,
  bulge: number,
): BufferGeometry {
  const geometry = new PlaneGeometry(width, height, 14, 1);
  const position = geometry.attributes.position!;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) / (width / 2);
    position.setZ(i, bulge * (1 - x * x));
  }
  geometry.computeVertexNormals();
  return geometry;
}
