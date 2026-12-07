import { describe, expect, it } from "vitest";
import type { Book } from "./books";
import {
  bookThickness,
  cameraDistance,
  COVER_ASPECT,
  coverAspectOf,
  cameraFrame,
  MIN_SHELVES,
  lookHeight,
  openPose,
  placeBooks,
  floorY,
  LEAN_ROOM,
  planShelves,
  wallSize,
  withCoverAspects,
} from "./shelfLayout";

function book(id: string, pageCount?: number): Book {
  return {
    id,
    title: `Book ${id}`,
    authors: [],
    status: "owned",
    pageCount,
    createdAt: 1,
    updatedAt: 1,
  };
}

const many = (count: number, pages = 300) =>
  Array.from({ length: count }, (_, i) => book(String(i), pages));

describe("bookThickness", () => {
  it("grows with the page count", () => {
    expect(bookThickness(book("a", 100))).toBeLessThan(
      bookThickness(book("a", 300)),
    );
    expect(bookThickness(book("a", 300))).toBeLessThan(
      bookThickness(book("a", 900)),
    );
  });

  it("makes a 1000-page book about three times as thick as a 100-page one", () => {
    const ratio =
      bookThickness(book("a", 1000)) / bookThickness(book("a", 100));
    expect(ratio).toBeGreaterThan(2.5);
    expect(ratio).toBeLessThan(4.5);
  });

  it("keeps extreme page counts in a sensible range", () => {
    expect(bookThickness(book("a", 1))).toBeGreaterThanOrEqual(0.09);
    expect(bookThickness(book("a", 100000))).toBeLessThanOrEqual(0.5);
  });

  it("still gives a book with no page count a thickness", () => {
    expect(bookThickness(book("a"))).toBeGreaterThan(0.1);
  });
});

describe("planShelves", () => {
  it("gives longer shelves to wider screens", () => {
    expect(planShelves(1200, many(4)).shelfWidth).toBeGreaterThan(
      planShelves(390, many(4)).shelfWidth,
    );
  });

  it("starts a new shelf when the next book would not fit, keeping the order", () => {
    const plan = planShelves(390, many(30));
    expect(plan.shelfCount).toBeGreaterThan(1);
    expect(plan.shelves.flatMap((s) => s.books.map((b) => b.id))).toEqual(
      many(30).map((b) => b.id),
    );
  });

  it("fits fewer thick books than thin ones on a shelf", () => {
    const thin = planShelves(1200, many(60, 120));
    const thick = planShelves(1200, many(60, 900));
    expect(thick.shelfCount).toBeGreaterThan(thin.shelfCount);
  });

  it("never lets the books run past the end of a shelf", () => {
    const plan = planShelves(390, many(20, 600));
    const inner = plan.shelfWidth - 1;
    for (const shelf of plan.shelves) {
      const used = shelf.books.reduce(
        (sum, b) => sum + bookThickness(b) + 0.015,
        0,
      );
      expect(shelf.books.length === 1 || used <= inner + 1e-9).toBe(true);
    }
  });

  it("lets the last book of a shelf with room to spare lean, and only then", () => {
    const sparse = planShelves(1200, many(4));
    expect(sparse.shelves[0]?.leansLast).toBe(true);
    const total = sparse.shelves[0]!.books.reduce(
      (s, b) => s + bookThickness(b) + 0.015,
      0,
    );
    expect(sparse.shelfWidth - 1 - total).toBeGreaterThanOrEqual(LEAN_ROOM);
    // Two books are not enough to lean on each other.
    expect(planShelves(1200, many(2)).shelves[0]?.leansLast).toBe(false);
  });

  it("makes the shelves of a wide view as long as the view is, up to a limit", () => {
    const wide = planShelves(1280, many(4), 1.8);
    expect(wide.shelfWidth).toBeGreaterThan(
      planShelves(1280, many(4)).shelfWidth,
    );
    expect(planShelves(2560, many(4), 5).shelfWidth).toBeLessThanOrEqual(15.1);
    // A phone keeps its own length.
    expect(planShelves(390, many(4), 0.5).shelfWidth).toBe(
      planShelves(390, many(4)).shelfWidth,
    );
  });

  it("always has a few shelves, even with no books", () => {
    expect(planShelves(1000, [])).toMatchObject({ shelfCount: MIN_SHELVES });
  });
});

describe("floorY", () => {
  it("puts later shelves lower, one pitch apart", () => {
    const plan = planShelves(390, many(40));
    expect(floorY(0, plan) - floorY(1, plan)).toBeCloseTo(2.9);
  });

  it("keeps every shelf inside the wall", () => {
    const plan = planShelves(390, many(40));
    const { height } = wallSize(plan);
    for (let i = 0; i < plan.shelfCount; i++) {
      expect(floorY(i, plan)).toBeGreaterThan(-height / 2);
      expect(floorY(i, plan) + 2.3).toBeLessThan(height / 2);
    }
  });
});

describe("placeBooks", () => {
  it("puts books side by side without overlapping, in order", () => {
    const placed = placeBooks(planShelves(1200, many(6)));
    for (let i = 1; i < placed.length; i++) {
      const before = placed[i - 1]!;
      const now = placed[i]!;
      if (now.y === before.y) {
        expect(now.x).toBeGreaterThanOrEqual(
          before.x + before.thickness - 1e-9,
        );
      }
    }
  });

  it("keeps every book, even a leaning one, inside its shelf", () => {
    for (const width of [390, 700, 1200]) {
      for (const count of [3, 4, 5, 9, 14]) {
        const plan = planShelves(width, many(count, 250));
        const edge = plan.shelfWidth / 2;
        for (const item of placeBooks(plan)) {
          expect(item.x).toBeGreaterThanOrEqual(-edge);
          expect(item.x + item.thickness).toBeLessThanOrEqual(edge);
        }
      }
    }
  });

  it("makes only the last book of a shelf with room to spare lean", () => {
    const placed = placeBooks(planShelves(1200, many(4)));
    expect(placed.filter((p) => p.leaning)).toHaveLength(1);
    expect(placed.at(-1)?.leaning).toBe(true);
  });
});

describe("openPose with a single shelf", () => {
  // Regression: with one shelf the camera is close, and the open book went behind the other books.
  it("always brings the open book in front of the shelf and the other books", () => {
    for (const count of [1, 3, 4, 6]) {
      const plan = planShelves(1200, many(count, 250));
      const wall = wallSize(plan);
      const aspect = wall.width / wall.height;
      const z = cameraDistance(wall, aspect);
      for (const wide of [true, false]) {
        const pose = openPose(z, aspect, 1.85, wide);
        // In front of the plank's front edge (0.65) plus half a book's depth.
        expect(pose.z).toBeGreaterThan(0.65 + 0.5);
        // And not so close to the camera that it is cut off.
        expect(z - pose.z).toBeGreaterThan(2);
      }
    }
  });
});

describe("cameraDistance and openPose", () => {
  const wall = { width: 5, height: 6 };

  it("stands further back for a bigger wall", () => {
    expect(cameraDistance({ width: 10, height: 12 }, 1)).toBeGreaterThan(
      cameraDistance(wall, 1),
    );
  });

  it("brings an open book between the camera and the shelves", () => {
    const z = cameraDistance(wall, 1.4);
    const pose = openPose(z, 1.4, 1.75, true);
    expect(pose.z).toBeLessThan(z);
    expect(pose.z).toBeGreaterThan(0.65);
  });

  it("puts the open book on the left on wide screens and at the top on phones", () => {
    const wide = openPose(12, 1.5, 1.75, true);
    const phone = openPose(12, 0.4, 1.75, false);
    expect(wide.x).toBeLessThan(0);
    expect(phone.x).toBe(0);
    expect(phone.y).toBeGreaterThan(0);
  });
});

describe("cameraFrame", () => {
  const wall = (shelves: number) => ({
    width: 6.7,
    height: shelves * 2.9 + 0.6,
  });

  it("scrolls a tall wall and shows a short one whole", () => {
    expect(cameraFrame(wall(10), 1.8).scrollRange).toBeGreaterThan(0);
    expect(cameraFrame(wall(3), 1.8).scrollRange).toBe(0);
  });

  it("stands at the same distance however tall the wall is (about three shelves in view)", () => {
    expect(cameraFrame(wall(10), 1.8).distance).toBeCloseTo(
      cameraFrame(wall(30), 1.8).distance,
    );
  });

  it("stands further back for a narrow view, so the shelf's width fits", () => {
    expect(cameraFrame(wall(6), 0.5).distance).toBeGreaterThan(
      cameraFrame(wall(6), 1.8).distance,
    );
  });
});

describe("lookHeight", () => {
  it("looks at the top of the wall at 0 and the bottom at 1, and stays in the middle when all fits", () => {
    const tall = wall10();
    const frame = cameraFrame(tall, 1.8);
    const top = lookHeight(tall.height, frame, 0);
    const bottom = lookHeight(tall.height, frame, 1);
    expect(top).toBeGreaterThan(bottom);
    // At the top, the top of the view is the top of the wall (and its margin).
    expect(top + frame.visibleHeight / 2).toBeCloseTo(tall.height / 2 + 0.45);
    expect(bottom - frame.visibleHeight / 2).toBeCloseTo(
      -tall.height / 2 - 0.45,
    );
    const short = { width: 6.7, height: 9.3 };
    expect(lookHeight(short.height, cameraFrame(short, 1.8), 0.5)).toBe(0);
  });

  it("never goes past the ends for a scroll outside 0 to 1", () => {
    const tall = wall10();
    const frame = cameraFrame(tall, 1.8);
    expect(lookHeight(tall.height, frame, -3)).toBe(
      lookHeight(tall.height, frame, 0),
    );
    expect(lookHeight(tall.height, frame, 7)).toBe(
      lookHeight(tall.height, frame, 1),
    );
  });
});

function wall10() {
  return { width: 6.7, height: 10 * 2.9 + 0.6 };
}

describe("covers keep their proportion", () => {
  it("takes the picture's own proportion, kept between the limits", () => {
    expect(coverAspectOf(700, 1000)).toBeCloseTo(0.7);
    expect(coverAspectOf(1000, 1000)).toBe(COVER_ASPECT.max);
    expect(coverAspectOf(100, 1000)).toBe(COVER_ASPECT.min);
    expect(coverAspectOf(10, 0)).toBe(COVER_ASPECT.max);
  });

  const plan = planShelves(30, [
    {
      id: "a",
      title: "A",
      authors: [],
      status: "owned" as const,
      createdAt: 1,
      updatedAt: 1,
    },
    {
      id: "b",
      title: "B",
      authors: [],
      status: "owned" as const,
      createdAt: 2,
      updatedAt: 2,
    },
  ]);
  const placed = placeBooks(plan);

  it("gives a book with a picture the depth its picture asks for, with its back still against the wall", () => {
    const [a, b] = placed as [(typeof placed)[0], (typeof placed)[0]];
    const [wide, other] = withCoverAspects(placed, new Map([["a", 0.8]])) as [
      (typeof placed)[0],
      (typeof placed)[0],
    ];
    expect(wide.depth).toBeCloseTo(a.height * 0.8);
    // The back (z minus half the depth) did not move.
    expect(wide.z - wide.depth / 2).toBeCloseTo(a.z - a.depth / 2);
    // A book with no picture is left as it was.
    expect(other).toEqual(b);
  });
});
