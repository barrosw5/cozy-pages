import type { Book } from "./books";
import {
  bindingOf,
  spineLook,
  type SpineHeight,
  type SpineThickness,
} from "./spine";

/** Sizes of the open shelves, in scene units (a tall book is about 1.95 high). */
export const SHELF = {
  /** How thick a plank is, and how far it sticks out of the wall. */
  plank: 0.3,
  depth: 1.5,
  /** The distance from one plank to the next. */
  pitch: 2.9,
  /** Space between a shelf's end and its first or last book, and at the top. */
  sidePad: 0.55,
  topPad: 0.3,
} as const;

/** The least shelves a wall has, so a small library still stands on a full wall of shelves. */
export const MIN_SHELVES = 3;

/** How thick a book is (the width of its spine). */
export const BOOK_THICKNESS: Record<SpineThickness, number> = {
  slim: 0.13,
  regular: 0.19,
  thick: 0.27,
};

/** How tall a book is. */
export const BOOK_HEIGHT: Record<SpineHeight, number> = {
  short: 1.6,
  regular: 1.8,
  tall: 2.0,
};

/**
 * How deep a book is, front to back: about two thirds of its height, like a real book.
 *
 * @param height - The book's height.
 */
export function bookDepth(height: number): number {
  return height * 0.68;
}

/** How wide a cover may be compared with its height: wider or narrower pictures are cropped to fit, never stretched. */
export const COVER_ASPECT = { min: 0.55, max: 0.85 } as const;

/**
 * The width divided by the height that a book's cover gets, from the picture
 * on it: the picture's own proportion, kept between sensible limits (a very
 * wide or very narrow picture would make an odd book).
 *
 * @param width - The picture's width in pixels.
 * @param height - The picture's height in pixels.
 * @returns A ratio between `COVER_ASPECT.min` and `COVER_ASPECT.max`.
 */
export function coverAspectOf(width: number, height: number): number {
  return Math.min(
    COVER_ASPECT.max,
    Math.max(COVER_ASPECT.min, width / Math.max(1, height)),
  );
}

/** The thickness of a cover board. */
export const BOARD = 0.022;

/** The space left between neighbouring books on a shelf. */
export const BOOK_GAP = 0.035;

/** How far a book leans (radians) when the shelf has room to spare. */
export const LEAN = 0.2;

/** The extra length a leaning book needs at the end of a shelf. */
export const LEAN_ROOM = Math.sin(LEAN) * BOOK_HEIGHT.regular + 0.06;

/**
 * How thick a book is, which is how wide its spine is on the shelf. It grows
 * with the page count (a 1000-page book is about three times as thick as a
 * 100-page one), so the shelf shows at a glance which books are long.
 *
 * @param book - The book. Without a page count, a thickness picked from its look is used.
 * @returns The thickness in scene units.
 */
export function bookThickness(
  book: Pick<Book, "title" | "authors" | "pageCount">,
): number {
  // Hard boards add a little to the thickness; a paperback is just its pages and a thin cover.
  const boards = bindingOf(book) === "hardcover" ? 0.03 : 0;
  if (book.pageCount === undefined) {
    return BOOK_THICKNESS[spineLook(book).thickness] + boards;
  }
  return (
    Math.min(0.5, Math.max(0.09, 0.07 + book.pageCount * 0.00029)) + boards
  );
}

/** One shelf: its books, and whether its last book leans on the one before. */
export type PackedShelf<T> = { books: T[]; leansLast: boolean };

/** What the shelves look like for some books and some width. */
export type ShelfPlan<T = Book> = {
  /** The shelves, top to bottom, with the books in order. */
  shelves: PackedShelf<T>[];
  /** The number of shelves (at least `MIN_SHELVES`, the empty ones included). */
  shelfCount: number;
  /** The length of every shelf, in scene units. */
  shelfWidth: number;
};

/**
 * Plans the shelves: wider screens get longer shelves, and the books are put
 * on them in order, a new shelf starting when the next book would not fit.
 * A shelf with room to spare has its last book lean on the one before.
 *
 * @param width - The width available, in px.
 * @param books - The books, in the order to show them.
 * @param aspect - The view's width divided by its height. On a wide screen the shelves grow
 *   to fill the width of the view (so they are not a narrow column in the middle); without it they
 *   have a fixed length.
 * @returns The plan, with at least `MIN_SHELVES` shelves.
 */
export function planShelves(
  width: number,
  books: Book[],
  aspect = 0,
): ShelfPlan {
  const inner =
    width >= 900
      ? aspect > 0
        ? Math.min(
            14,
            Math.max(5.6, aspect * FRAMED_HEIGHT * 0.8 - SHELF.sidePad * 2),
          )
        : 5.6
      : width >= 560
        ? 4.4
        : 3.2;
  const shelves: PackedShelf<Book>[] = [];
  let current: Book[] = [];
  let used = 0;
  for (const book of books) {
    const need = bookThickness(book) + BOOK_GAP;
    if (current.length > 0 && used + need > inner) {
      shelves.push({ books: current, leansLast: false });
      current = [];
      used = 0;
    }
    current.push(book);
    used += need;
  }
  if (current.length > 0) shelves.push({ books: current, leansLast: false });
  const packed =
    shelves.length > 0 ? shelves : [{ books: [], leansLast: false }];
  // A shelf with room for a leaning book (and three or more books) lets the last one lean.
  for (const shelf of packed) {
    const total = shelf.books.reduce(
      (sum, b) => sum + bookThickness(b) + BOOK_GAP,
      0,
    );
    shelf.leansLast = shelf.books.length >= 3 && inner - total >= LEAN_ROOM;
  }
  return {
    shelves: packed,
    shelfCount: Math.max(packed.length, MIN_SHELVES),
    shelfWidth: inner + SHELF.sidePad * 2,
  };
}

/** The size of the wall the shelves hang on, in scene units. */
export function wallSize({
  shelfCount,
  shelfWidth,
}: Pick<ShelfPlan, "shelfCount" | "shelfWidth">): {
  width: number;
  height: number;
} {
  return {
    width: shelfWidth,
    height: shelfCount * SHELF.pitch + SHELF.topPad * 2,
  };
}

/**
 * The height of the top of a shelf's plank (where its books stand), with the
 * wall centred on the origin. The first shelf is at the top.
 *
 * @param index - The shelf's number, from 0.
 * @param plan - The plan.
 */
export function floorY(
  index: number,
  plan: Pick<ShelfPlan, "shelfCount" | "shelfWidth">,
): number {
  const top = wallSize(plan).height / 2 - SHELF.topPad;
  return top - (index + 1) * SHELF.pitch + 0.6;
}

/** The camera's field of view, in degrees. */
export const FOV = 26;

/**
 * How far back the camera stands so the whole wall fits the view.
 *
 * @param wall - The size of the wall (scene units).
 * @param aspect - The view's width divided by its height.
 * @returns The camera's distance from the wall plane's front, in scene units.
 */
export function cameraDistance(
  wall: { width: number; height: number },
  aspect: number,
): number {
  const half = Math.tan((FOV * Math.PI) / 180 / 2);
  // The planks and books stand in front of the wall, so they look bigger than
  // it: stand back a little more, so they fit with some room around them.
  return (
    Math.max(
      wall.width / 2 / (half * Math.max(0.01, aspect)),
      wall.height / 2 / half,
    ) *
      1.04 +
    SHELF.depth / 2
  );
}

/** How many shelves the camera shows at once; the rest of a tall wall is reached by scrolling. */
export const VISIBLE_SHELVES = 3;

/** The extra height (scene units) kept above and below the shelves in view, for the buttons over the picture. */
const FRAME_MARGIN = 0.9;
/** The height of the wall that is in view when the wall is tall (about three shelves, and the margin). */
const FRAMED_HEIGHT =
  VISIBLE_SHELVES * SHELF.pitch + SHELF.topPad * 2 + FRAME_MARGIN;

/** How the camera frames the wall: how far back it stands, and how far it can scroll. */
export type CameraFrame = {
  /** The camera's distance from the wall plane's front. */
  distance: number;
  /** The height of the wall that fits the view (scene units, at the wall). */
  visibleHeight: number;
  /** How far the camera's middle can move down the wall (0 when the whole wall fits). */
  scrollRange: number;
};

/**
 * Frames the wall for a full-screen view that shows `VISIBLE_SHELVES` shelves
 * at a time (or the whole wall when it is shorter), however many shelves it has.
 *
 * @param wall - The size of the wall (scene units).
 * @param aspect - The view's width divided by its height.
 * @returns The camera's distance, the height in view and how far the view can scroll.
 */
export function cameraFrame(
  wall: { width: number; height: number },
  aspect: number,
): CameraFrame {
  const framed = Math.min(
    wall.height,
    VISIBLE_SHELVES * SHELF.pitch + SHELF.topPad * 2,
  );
  const distance = cameraDistance(
    { width: wall.width, height: framed + FRAME_MARGIN },
    aspect,
  );
  const half = Math.tan((FOV * Math.PI) / 180 / 2);
  const visibleHeight = 2 * half * distance;
  return {
    distance,
    visibleHeight,
    scrollRange: Math.max(0, wall.height + FRAME_MARGIN - visibleHeight),
  };
}

/**
 * The height the camera looks at for a scroll position.
 *
 * @param wallHeight - The wall's height.
 * @param frame - The frame from `cameraFrame`.
 * @param scroll - 0 for the top of the wall, 1 for the bottom.
 * @returns The height (the wall is centred on 0), or 0 when the whole wall fits.
 */
export function lookHeight(
  wallHeight: number,
  frame: Pick<CameraFrame, "visibleHeight" | "scrollRange">,
  scroll: number,
): number {
  if (frame.scrollRange <= 0) return 0;
  const clamped = Math.min(1, Math.max(0, scroll));
  return (
    wallHeight / 2 +
    FRAME_MARGIN / 2 -
    frame.visibleHeight / 2 -
    clamped * frame.scrollRange
  );
}

/** The small imperfections that make a row of books look put there by a hand. */
export type BookJitter = {
  /** How far the book tilts (radians). */
  tilt: number;
  /** How far forward or back it sits (scene units). */
  forward: number;
  /** How much taller or shorter than its class it is (scene units). */
  height: number;
};

/**
 * Tiny, stable differences for a book: the same book always gets the same ones.
 *
 * @param book - The book. Its title and authors decide the numbers.
 * @returns A small tilt, a small forward or back shift and a small height change.
 */
export function bookJitter(book: Pick<Book, "title" | "authors">): BookJitter {
  const text = `${book.title}|${book.authors.join(",")}`;
  let hash = 2166136261;
  for (const char of text)
    hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619) >>> 0;
  const unit = (shift: number) => ((hash >>> shift) & 255) / 255 - 0.5;
  return {
    tilt: unit(0) * 0.05,
    forward: unit(8) * 0.07,
    height: unit(16) * 0.16,
  };
}

/** A book standing on a shelf. */
export type PlacedBook = {
  book: Book;
  /** The book's bottom-left corner, and the plank it stands on (scene units). */
  x: number;
  y: number;
  /** The middle of the book (where it is drawn), after its tilt. */
  cx: number;
  cy: number;
  /** How far forward (+) or back (-) the middle of the book sits. */
  z: number;
  thickness: number;
  height: number;
  depth: number;
  /** How far the book turns about its bottom-left corner (its lean or its small tilt), in radians. */
  rotZ: number;
  leaning: boolean;
};

/**
 * Works out where every book of a plan stands: side by side from the left end
 * of its shelf, backs to the wall, each a little different. A leaning book's
 * foot sits further out, so its top rests on the book before it.
 *
 * @param plan - The plan from `planShelves`.
 * @param referencePlan - The plan that decides the height of the wall, so the
 *   shelves stay where they are when fewer books are shown. Defaults to `plan`.
 * @returns Every book with its position, in reading order.
 */
export function placeBooks(
  plan: ShelfPlan,
  referencePlan: Pick<ShelfPlan, "shelfCount" | "shelfWidth"> = plan,
): PlacedBook[] {
  return plan.shelves.flatMap((shelf, shelfIndex) => {
    let cursor = -plan.shelfWidth / 2 + SHELF.sidePad;
    return shelf.books.map((book, bookIndex) => {
      const thickness = bookThickness(book);
      const jitter = bookJitter(book);
      const leaning = shelf.leansLast && bookIndex === shelf.books.length - 1;
      if (leaning) cursor += LEAN_ROOM;
      const x = cursor;
      cursor += thickness + BOOK_GAP;
      // Hardcovers are a little taller than paperbacks.
      const height =
        BOOK_HEIGHT[spineLook(book).height] +
        jitter.height +
        (bindingOf(book) === "hardcover" ? 0.12 : 0);
      const depth = bookDepth(height);
      const y = floorY(shelfIndex, referencePlan);
      const rotZ = leaning ? LEAN : jitter.tilt;
      // The book turns about its bottom-left corner, so its middle moves with the turn.
      const cx =
        x + (thickness / 2) * Math.cos(rotZ) - (height / 2) * Math.sin(rotZ);
      const cy =
        y + (thickness / 2) * Math.sin(rotZ) + (height / 2) * Math.cos(rotZ);
      return {
        book,
        x,
        y,
        cx,
        cy,
        // Backs 0.12 from the wall, so the fronts differ with the depth of each book.
        z: -SHELF.depth / 2 + 0.12 + depth / 2 + jitter.forward,
        thickness,
        height,
        depth,
        rotZ,
        leaning,
      };
    });
  });
}

/**
 * Gives the books that have a cover picture the proportion of that picture, so
 * the cover is neither stretched nor cut. The back of the book stays where it
 * was (against the wall), so the front moves.
 *
 * @param placed - Books placed by `placeBooks`.
 * @param aspects - The cover proportion (width divided by height, see `coverAspectOf`) of each book that has a picture, by id.
 * @returns The same books, each with its own depth and place.
 */
export function withCoverAspects(
  placed: readonly PlacedBook[],
  aspects: ReadonlyMap<string, number>,
): PlacedBook[] {
  return placed.map((spot) => {
    const aspect = aspects.get(spot.book.id);
    if (aspect === undefined) return spot;
    const depth = spot.height * aspect;
    return { ...spot, depth, z: spot.z + (depth - spot.depth) / 2 };
  });
}

/**
 * Where an open book comes to: in front of the shelves, close to the camera,
 * which stays where it is. On wide screens it sits on the left, leaving the
 * right for its card; on phones it sits in the upper part, leaving the bottom.
 * It is always in front of the other books (so with one close shelf it is
 * drawn bigger instead of going behind them).
 *
 * @param cameraZ - The camera's distance (see `cameraDistance`).
 * @param aspect - The view's width divided by its height.
 * @param bookHeight - The book's height.
 * @param wide - True on wide screens.
 * @returns The middle of the open book in scene units, and how much to scale it
 *   (below 1 when it would fill too much of the view).
 */
export function openPose(
  cameraZ: number,
  aspect: number,
  bookHeight: number,
  wide: boolean,
): { x: number; y: number; z: number; scale: number } {
  const half = Math.tan((FOV * Math.PI) / 180 / 2);
  // Close enough for the book to fill about half the height of the view...
  const wanted = Math.max(1, bookHeight / 0.5 / (2 * half));
  // ...but always in front of the plank and the books on it, and not touching the camera.
  const frontOfShelf = SHELF.depth / 2 + 0.55;
  const z = Math.min(cameraZ - 2.5, Math.max(frontOfShelf, cameraZ - wanted));
  const away = cameraZ - z;
  const visibleHeight = 2 * away * half;
  return {
    x: wide ? -visibleHeight * aspect * 0.22 : 0,
    y: wide ? 0 : visibleHeight * 0.2,
    z,
    // On a phone the card covers the bottom, so the book is smaller and stays clear of the menu at the top.
    scale: Math.min(1, ((wide ? 0.58 : 0.4) * visibleHeight) / bookHeight),
  };
}

/** How a book is placed in 3D: its middle, how it turns and how big it is. */
export type Pose = {
  x: number;
  y: number;
  z: number;
  /** Tip forward (positive) or back about the horizontal axis; a book falling off the shelf. */
  rotX: number;
  /** Turn about the vertical axis. -PI/2 shows the front cover to the camera. */
  rotY: number;
  rotZ: number;
  scale: number;
};
