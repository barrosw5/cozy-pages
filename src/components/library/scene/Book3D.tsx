"use client";

import type { ShelfDragPoint } from "@/hooks/useShelfDrag";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import {
  DoubleSide,
  MathUtils,
  type Group,
  type Mesh,
  type Texture,
} from "three";
import { curvedSpine, roundedSlab } from "@/lib/bookGeometry";
import {
  fallbackCoverTexture,
  paperbackSpineMap,
  shade,
  spineMaps,
  type SurfaceMaps,
} from "@/lib/bookTextures";
import type { Book } from "@/lib/books";
import {
  BOARD,
  coverFlowPose,
  openPose,
  phoneOpenPose,
  type PlacedBook,
  type Pose,
} from "@/lib/shelfLayout";
import { bindingOf, spineLook } from "@/lib/spine";

/** The token colours the scene needs, as `#rrggbb`. */
export const SCENE_TOKENS = [
  "spine-forest",
  "spine-wood",
  "spine-ink",
  "spine-beige",
  "spine-cream",
  "spine-terracotta",
  "spine-teal",
  "spine-mustard",
  "spine-navy",
  "spine-sage",
  "spine-on-dark",
  "spine-on-light",
  "wall",
  "wood",
  "foil",
] as const;
export type SceneColors = Record<(typeof SCENE_TOKENS)[number], string>;

/** The materials every book shares, made once. */
export type SharedMaterials = {
  /** Photographed book cloth: bumps and roughness, for hardcovers. */
  cloth: Texture;
  clothRoughness: Texture;
  paper: SurfaceMaps;
  contactShadow: Texture;
  /** The tallest texture the graphics card accepts. */
  maxTexture: number;
};

/** The two ways books are laid out in the scene. */
export type SceneView = "shelf" | "carousel";

/** The colour of a book's spine and cover: the one taken from its cover, or one from the palette. */
export function bookColor(book: Book, colors: SceneColors): string {
  return book.spineColor ?? colors[`spine-${spineLook(book).color}`];
}

type Props = {
  book: Book;
  colors: SceneColors;
  shared: SharedMaterials;
  /** The cover image, when it loaded. */
  cover: Texture | null;
  /** Where the book stands on the shelf (also where it goes back to). */
  home: PlacedBook;
  view: SceneView;
  /** Its place among the books shown, for the carousel. -1 when it is filtered out. */
  index: number;
  /** Where the carousel is, in books (a number that glides between whole values). */
  carouselPosition: RefObject<number>;
  /** False when a search or a filter has put the book away. */
  visible: boolean;
  open: boolean;
  lifted: boolean;
  /** The size of the view and whether it is wide, to place the open book. */
  stage: { distance: number; aspect: number; wide: boolean };
  /** Snap to the new state instead of animating (reduced motion). */
  still: boolean;
  onSelect: () => void;
  onHover: (hovered: boolean) => void;
  /** Where the dragged book is on the wall. When it is this book, the book follows it. */
  dragPoint: RefObject<ShelfDragPoint | null>;
  /** Called when the pointer is pressed on the book, to start a drag. Leave out when it cannot be dragged. */
  onGrab?: (event: ThreeEvent<PointerEvent>) => void;
};

/**
 * One book in 3D, made of real parts: a cover board each side with rounded
 * edges, a spine that bulges a little and carries the title in gold, and a
 * block of pages in between with paper edges. It takes its place from the
 * view (on the shelf, or in the carousel), glides there, and flies away when a
 * search puts it aside. Its front cover faces +x and its spine faces +z.
 */
export function Book3D({
  book,
  colors,
  shared,
  cover,
  home,
  view,
  index,
  carouselPosition,
  visible,
  open,
  lifted,
  stage,
  still,
  onSelect,
  onHover,
  dragPoint,
  onGrab,
}: Props) {
  const invalidate = useThree((state) => state.invalidate);
  const pointer = useThree((state) => state.pointer);
  const outer = useRef<Group>(null);
  const shadow = useRef<Mesh>(null);
  const state = useRef<{
    pose: Pose;
    lift: number;
    seen: boolean;
    wasVisible: boolean;
    clock: number;
    enterAt: number;
  }>({
    pose: { x: 0, y: 0, z: 0, rotX: 0, rotY: 0, rotZ: 0, scale: 1 },
    lift: 0,
    seen: false,
    wasVisible: true,
    clock: 0,
    enterAt: 0,
  });

  const { thickness: T, height: H, depth: D } = home;
  const color = bookColor(book, colors);
  const boardColor = shade(color, -0.1);

  const hard = bindingOf(book) === "hardcover";
  // A hardcover has stiff boards that stick out past the pages; a paperback has a thin soft cover.
  const board = hard ? BOARD : 0.007;
  const geometry = useMemo(
    () => ({
      board: roundedSlab(board, H, D, hard ? 0.008 : 0.003),
      pages: hard
        ? roundedSlab(T - BOARD * 2 - 0.004, H - 0.05, D - 0.042, 0.004)
        : roundedSlab(T - board * 2 - 0.002, H - 0.006, D - 0.012, 0.002),
      spine: curvedSpine(T - 0.002, H, T * (hard ? 0.16 : 0.1)),
    }),
    [T, H, D, hard, board],
  );
  const inks = useMemo(
    () => ({ light: colors["spine-on-dark"], dark: colors["spine-on-light"] }),
    [colors],
  );
  const maps = useMemo(
    () => ({
      // Hardcovers carry gold foil; paperbacks are printed on matte paper.
      foil: hard
        ? spineMaps(
            book.title,
            color,
            H / T,
            inks,
            colors.foil,
            shared.maxTexture,
            book.volume,
          )
        : null,
      printed: hard
        ? null
        : paperbackSpineMap(
            book.title,
            book.authors[0] ?? "",
            color,
            H / T,
            inks,
            hashOf(book.title),
            shared.maxTexture,
            book.volume,
          ),
      fallback: fallbackCoverTexture(book.title, book.authors, color, inks),
    }),
    [
      book.title,
      book.authors,
      book.volume,
      color,
      H,
      T,
      hard,
      inks,
      colors.foil,
      shared.maxTexture,
    ],
  );
  useEffect(
    () => () => {
      Object.values(geometry).forEach((g) => g.dispose());
    },
    [geometry],
  );
  useEffect(
    () => () => {
      maps.foil?.map.dispose();
      maps.foil?.orm.dispose();
      maps.printed?.dispose();
      maps.fallback.dispose();
    },
    [maps],
  );

  useFrame((_, delta) => {
    const group = outer.current;
    if (!group) return;
    const s = state.current;
    s.clock += delta;

    // Where a book that is put aside ends up: it tips forward and falls off the front of the shelf.
    const fallen: Pose = {
      x: home.cx,
      y: home.cy - 3.6,
      z: home.z + 1.6,
      rotX: 1.1,
      rotY: 0,
      rotZ: 0,
      scale: 1,
    };
    // The first time, a book is simply there (or already fallen).
    if (!s.seen) s.pose = visible ? shelfPose(home) : fallen;
    // A book that comes back is put in its place by a hand: it starts in front and a little
    // above its place, tipped towards us, and the books come back one after the other.
    if (visible && !s.wasVisible) {
      s.pose = {
        ...shelfPose(home),
        y: home.cy + 0.9,
        z: home.z + 1.5,
        rotX: 0.5,
      };
      s.enterAt = s.clock + Math.min(0.7, Math.max(0, index) * 0.045);
    }
    s.wasVisible = visible;
    const waiting = visible && s.clock < s.enterAt;

    // Where the book wants to be right now.
    const openAt = openPose(stage.distance, stage.aspect, H, stage.wide);
    let target: Pose;
    if (!visible) {
      target = fallen;
    } else if (open) {
      // Wide screen: to the left, leaving the right for the card. Phone: it stays at its height and
      // comes towards her, a little bigger (the card is below the scene).
      const where = stage.wide
        ? openAt
        : phoneOpenPose(
            view === "carousel"
              ? coverFlowPose(index - carouselPosition.current)
              : shelfPose(home),
          );
      target = { ...where, rotX: 0, rotY: -Math.PI / 2, rotZ: 0 };
    } else if (view === "carousel") {
      target = coverFlowPose(index - carouselPosition.current);
    } else {
      target = shelfPose(home);
    }
    // A book being dragged follows the pointer across the wall, in front of the others.
    const grabbed =
      visible && dragPoint.current?.id === book.id ? dragPoint.current : null;
    if (grabbed) {
      target = {
        x: grabbed.x,
        y: grabbed.y,
        z: home.z + 1.3,
        rotX: 0,
        rotY: 0,
        rotZ: 0,
        scale: 1.04,
      };
    }
    // While it travels it comes forward a little, so it passes in front of the others, never through them.
    if (visible && !grabbed) {
      const distance = Math.hypot(target.x - s.pose.x, target.y - s.pose.y);
      target = {
        ...target,
        z:
          target.z + Math.min(0.9, distance * 0.4) + Math.max(0, index) * 0.003,
      };
    }
    // On the shelf, the book the pointer is on moves a little forward and leans to the pointer.
    const wantLift = lifted && visible && !open && view === "shelf" ? 1 : 0;

    const calm = still
      ? 1000
      : grabbed
        ? 18
        : !visible
          ? 5
          : open
            ? 6
            : view === "carousel"
              ? 7
              : 4.5;
    const k = waiting ? 0 : calm;
    s.seen = true;
    s.lift = MathUtils.damp(s.lift, wantLift, still ? 1000 : 10, delta);
    for (const key of [
      "x",
      "y",
      "z",
      "rotX",
      "rotY",
      "rotZ",
      "scale",
    ] as const) {
      s.pose[key] = MathUtils.damp(s.pose[key], target[key], k, delta);
    }

    group.position.set(s.pose.x, s.pose.y, s.pose.z + s.lift * 0.4);
    group.rotation.set(
      s.pose.rotX,
      s.pose.rotY + pointer.x * 0.12 * s.lift,
      s.pose.rotZ,
    );
    group.scale.setScalar(Math.max(0.0001, s.pose.scale));
    // Hidden while it waits to be put back, and once it has fallen out of sight.
    group.visible = !waiting && (visible || s.pose.y > home.cy - 3.2);

    // The soft shadow the book casts on the plank under it, only while it stands there.
    const patch = shadow.current;
    if (patch) {
      const onShelf = view === "shelf" && visible && !open ? 1 : 0;
      patch.visible = group.visible && onShelf > 0.01;
      patch.position.set(s.pose.x, home.y + 0.004, s.pose.z - 0.02);
      (patch.material as { opacity: number }).opacity =
        0.55 * (1 - s.lift * 0.5);
    }

    const settled =
      !waiting &&
      Math.abs(s.pose.x - target.x) < 0.002 &&
      Math.abs(s.pose.y - target.y) < 0.002 &&
      Math.abs(s.pose.z - target.z) < 0.002 &&
      Math.abs(s.pose.rotX - target.rotX) < 0.002 &&
      Math.abs(s.pose.rotY - target.rotY) < 0.002 &&
      Math.abs(s.pose.scale - target.scale) < 0.002 &&
      Math.abs(s.lift - wantLift) < 0.01;
    if (!settled || (visible && s.clock < s.enterAt)) invalidate();
  });

  const coverMap = cover ?? maps.fallback;
  const paperMaterial = (
    <meshStandardMaterial
      map={shared.paper.map}
      normalMap={shared.paper.normalMap}
      roughness={0.92}
    />
  );
  // Hard boards are covered in cloth; a paperback cover is satin paper.
  const boardMaterial = (slot: number) => (
    <meshStandardMaterial
      key={slot}
      attach={`material-${slot}`}
      color={boardColor}
      normalMap={hard ? shared.cloth : undefined}
      roughnessMap={hard ? shared.clothRoughness : undefined}
      roughness={hard ? 1 : 0.5}
    />
  );

  return (
    <>
      {/* The shadow on the plank. */}
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[T + 0.55, D + 0.3]} />
        <meshBasicMaterial
          map={shared.contactShadow}
          transparent
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      <group
        ref={outer}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          if (!visible) return;
          event.stopPropagation();
          onSelect();
        }}
        onPointerDown={(event: ThreeEvent<PointerEvent>) => {
          if (!visible || !onGrab) return;
          event.stopPropagation();
          onGrab(event);
        }}
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          if (!visible) return;
          event.stopPropagation();
          onHover(true);
        }}
        onPointerOut={() => onHover(false)}
      >
        {/* Pages: a block with the paper edge showing. */}
        <mesh
          castShadow
          receiveShadow
          geometry={geometry.pages}
          position={[0, 0, 0.006]}
        >
          {paperMaterial}
        </mesh>
        {/* The spine: bulging a little, with the title (in gold foil on a hardcover, printed on a paperback). */}
        <mesh
          castShadow
          receiveShadow
          geometry={geometry.spine}
          position={[0, 0, D / 2 - 0.002]}
        >
          {maps.foil ? (
            <meshStandardMaterial
              map={maps.foil.map}
              roughnessMap={maps.foil.orm}
              metalnessMap={maps.foil.orm}
              normalMap={shared.cloth}
              roughness={1}
              metalness={1}
              envMapIntensity={1.1}
            />
          ) : (
            <meshStandardMaterial map={maps.printed} roughness={0.62} />
          )}
        </mesh>
        {/* Front cover: the right side, the one that shows when the book faces us. */}
        <mesh
          castShadow
          receiveShadow
          geometry={geometry.board}
          position={[T / 2 - board / 2, 0, 0]}
        >
          <meshStandardMaterial
            attach="material-0"
            map={coverMap}
            normalMap={hard ? shared.cloth : undefined}
            roughnessMap={hard ? shared.clothRoughness : undefined}
            roughness={hard ? 1 : 0.45}
          />
          {[1, 2, 3, 4, 5].map(boardMaterial)}
        </mesh>
        {/* Back cover. */}
        <mesh
          castShadow
          receiveShadow
          geometry={geometry.board}
          position={[-T / 2 + board / 2, 0, 0]}
        >
          {[0, 1, 2, 3, 4, 5].map(boardMaterial)}
        </mesh>
      </group>
    </>
  );
}

/** The pose of a book standing in its place on the shelf. */
function shelfPose(home: PlacedBook): Pose {
  return {
    x: home.cx,
    y: home.cy,
    z: home.z,
    rotX: 0,
    rotY: 0,
    rotZ: home.rotZ,
    scale: 1,
  };
}

/** A small number from a text, to pick one of a few layouts. */
function hashOf(text: string): number {
  let value = 5381;
  for (const char of text) value = (value * 33 + char.codePointAt(0)!) >>> 0;
  return value;
}
