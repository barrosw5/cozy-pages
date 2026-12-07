"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ACESFilmicToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useCovers } from "@/hooks/useCovers";
import { useElementSize } from "@/hooks/useElementSize";
import { useShelfDrag } from "@/hooks/useShelfDrag";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSky } from "@/hooks/useSky";
import { useTouchScreen } from "@/hooks/useTouchScreen";
import { usePhotoTextures, type PhotoTextures } from "@/hooks/usePhotoTextures";
import { useTokenColors } from "@/hooks/useTokenColors";
import {
  contactShadowTexture,
  loadTitleFont,
  paperMaps,
} from "@/lib/bookTextures";
import type { Book } from "@/lib/books";
import { moveItem } from "@/lib/sortBooks";
import {
  cameraDistance,
  FOV,
  coverAspectOf,
  placeBooks,
  withCoverAspects,
  planShelves,
  wallSize,
} from "@/lib/shelfLayout";
import { setSceneEnvironment } from "@/lib/sceneEnvironment";
import type { Sky } from "@/lib/sky";
import { CozyLoading } from "../CozyLoading";
import {
  Book3D,
  SCENE_TOKENS,
  type SceneColors,
  type SceneView,
  type SharedMaterials,
} from "./Book3D";
import { Room3D } from "./Room3D";

/** How many frames are drawn before the scene counts as painted. */
const FIRST_FRAMES = 4;
/** How long (ms) the loading screen takes to fade away. */
const FADE_MS = 500;
/**
 * Keeps the camera where the whole wall fits, tilting it a little towards the
 * pointer so the room has depth. It never moves in on a book.
 */
function CameraRig({ distance, still }: { distance: number; still: boolean }) {
  const pointer = useThree((state) => state.pointer);
  const invalidate = useThree((state) => state.invalidate);
  const element = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const wake = () => invalidate();
    element.addEventListener("pointermove", wake);
    return () => element.removeEventListener("pointermove", wake);
  }, [element, invalidate]);
  useEffect(() => invalidate(), [distance, invalidate]);

  useFrame((state, delta) => {
    const { camera } = state;
    const targetX = still ? 0 : pointer.x * 0.35;
    const targetY = still ? 0 : pointer.y * 0.22;
    const k = Math.min(1, delta * 4);
    camera.position.x += (targetX - camera.position.x) * k;
    camera.position.y += (targetY - camera.position.y) * k;
    camera.position.z = distance;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    if (
      Math.abs(targetX - camera.position.x) > 0.002 ||
      Math.abs(targetY - camera.position.y) > 0.002
    ) {
      invalidate();
    }
  });
  return null;
}

/**
 * Light that bounces around a room, so metal, wood and cloth have something to
 * reflect. It is dimmer by night and brighter by day.
 */
function RoomLight({ daylight }: { daylight: number }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const environment = new RoomEnvironment();
    const target = generator.fromScene(environment, 0.04);
    setSceneEnvironment(scene, target.texture);
    invalidate();
    return () => {
      setSceneEnvironment(scene, null);
      target.dispose();
      environment.dispose();
      generator.dispose();
    };
  }, [gl, scene, invalidate]);

  useEffect(() => {
    setSceneEnvironment(scene, scene.environment, 0.08 + daylight * 0.3);
    invalidate();
  }, [scene, daylight, invalidate]);
  return null;
}

/** The sun or the moon, and a warm lamp for the evening. */
function Lights({
  sky,
  size,
  shadowSize,
}: {
  sky: Sky;
  size: number;
  /** The sharpness of the shadows (px); smaller on phones, which have less graphics memory. */
  shadowSize: number;
}) {
  return (
    <>
      <ambientLight
        color={sky.ambientColor}
        intensity={sky.ambientIntensity * 0.12}
      />
      <directionalLight
        castShadow
        position={sky.lightPosition}
        color={sky.lightColor}
        intensity={sky.lightIntensity * 1.5}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-size}
        shadow-camera-right={size}
        shadow-camera-top={size}
        shadow-camera-bottom={-size}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-radius={5}
      />
      {sky.lampIntensity > 0.01 && (
        <pointLight
          position={[-size * 0.3, size * 0.2, 4]}
          color={sky.lampColor}
          intensity={sky.lampIntensity * 7}
          distance={size * 3}
          decay={1.5}
        />
      )}
    </>
  );
}

type SceneProps = {
  /** Whether the loading screen is leaving: the books come into the shelf one after the other from then on. */
  revealed: boolean;
  /** Called once, after the scene has been drawn a few times (shaders compiled, textures uploaded), so the loading screen can leave with the shelf already in place. */
  onPainted: () => void;
  books: Book[];
  visibleIds: ReadonlySet<string>;
  colors: SceneColors;
  photos: PhotoTextures;
  covers: Record<string, Texture>;
  view: SceneView;
  openId: string | null;
  focusId: string | null;
  activeIndex: number;
  width: number;
  aspect: number;
  still: boolean;
  touch: boolean;
  sky: Sky;
  onSelect: (id: string) => void;
  onClose: () => void;
  onHover: (id: string | null) => void;
  /** Whether books can be dragged to another place (only in her own order, with no filters). */
  canReorder: boolean;
  /** Called with a book and the index it was dropped on. */
  onMove: (id: string, index: number) => void;
};

/** Everything inside the canvas: the room, the books, the light and the camera. */
/** The width and height of a loaded cover picture, or `null` when it has none (yet). */
function pictureSize(
  texture: Texture,
): { width: number; height: number } | null {
  const image = texture.image as
    { width?: number; height?: number } | undefined;
  return image?.width && image.height
    ? { width: image.width, height: image.height }
    : null;
}

/** The proportion each book with a cover picture gets (see `coverAspectOf`). */
function coverAspects(covers: Record<string, Texture>): Map<string, number> {
  const aspects = new Map<string, number>();
  for (const [id, texture] of Object.entries(covers)) {
    const size = pictureSize(texture);
    if (size) aspects.set(id, coverAspectOf(size.width, size.height));
  }
  return aspects;
}

function SceneContents({
  books,
  visibleIds,
  colors,
  photos,
  covers,
  view,
  openId,
  focusId,
  activeIndex,
  width,
  aspect,
  still,
  touch,
  sky,
  onSelect,
  onHover,
  canReorder,
  onMove,
  revealed,
  onPainted,
}: Omit<SceneProps, "onClose">) {
  const gl = useThree((state) => state.gl);
  const carouselPosition = useRef(activeIndex);
  const invalidate = useThree((state) => state.invalidate);
  // A picture wider or narrower than the limits is cut to fit the cover (centred), never stretched.
  useEffect(() => {
    for (const texture of Object.values(covers)) {
      const size = pictureSize(texture);
      if (!size) continue;
      const natural = size.width / size.height;
      const fit = coverAspectOf(size.width, size.height);
      const across = natural > fit ? fit / natural : 1;
      const down = natural < fit ? natural / fit : 1;
      texture.repeat.set(across, down);
      texture.offset.set((1 - across) / 2, (1 - down) / 2);
    }
    invalidate();
  }, [covers, invalidate]);
  // The first frames do the heavy work (compiling shaders, sending textures to the graphics card).
  // Draw a few of them, and only then say the scene is really there.
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current < FIRST_FRAMES) invalidate();
    else if (frames.current === FIRST_FRAMES) requestAnimationFrame(onPainted);
  });
  // The carousel glides to the wanted book: its position is a number that eases towards the index.
  useEffect(() => invalidate(), [activeIndex, invalidate]);
  useFrame((_, delta) => {
    const k = still ? 1 : 1 - Math.exp(-5.5 * delta);
    carouselPosition.current += (activeIndex - carouselPosition.current) * k;
    if (Math.abs(activeIndex - carouselPosition.current) > 0.002) invalidate();
    else carouselPosition.current = activeIndex;
  });

  // What every book shares, made once.
  const shared = useMemo<SharedMaterials>(
    () => ({
      cloth: photos.cloth.normalMap,
      clothRoughness: photos.cloth.roughnessMap,
      paper: paperMaps(colors["spine-cream"]),
      contactShadow: contactShadowTexture(),
      maxTexture: gl.capabilities.maxTextureSize,
    }),
    [colors, photos, gl],
  );
  useEffect(
    () => () => {
      shared.paper.map.dispose();
      shared.paper.normalMap.dispose();
      shared.contactShadow.dispose();
    },
    [shared],
  );

  const drag = useShelfDrag({
    enabled: canReorder && view === "shelf" && openId === null,
    // The nearest other book to the pointer: the dragged one goes before it or after it.
    indexAt: (id, x, y) => {
      const others = books.filter((book) => book.id !== id);
      const placed = placeBooks(
        planShelves(width, others),
        planShelves(width, books),
      );
      let nearest = -1;
      let best = Infinity;
      placed.forEach((spot, i) => {
        const distance = Math.hypot(spot.cx - x, spot.cy - y);
        if (distance < best) {
          best = distance;
          nearest = i;
        }
      });
      const spot = placed[nearest];
      return !spot ? 0 : x < spot.cx ? nearest : nearest + 1;
    },
    onDrop: onMove,
  });
  // While a book is dragged, the others are laid out as if it were already in its new place.
  const aspects = coverAspects(covers);
  const ordered = drag.drag
    ? moveItem(books, drag.drag.id, drag.drag.index)
    : books;
  const fullPlan = planShelves(width, ordered);
  const wall = wallSize(fullPlan);
  const distance = cameraDistance(wall, aspect);
  const shown = ordered.filter((book) => visibleIds.has(book.id));
  const shownPlan = planShelves(width, shown);
  // The shelves keep the height of the whole library; the books pack into the top ones.
  const homes = new Map(
    withCoverAspects(placeBooks(shownPlan, fullPlan), aspects).map((placed) => [
      placed.book.id,
      placed,
    ]),
  );
  // Where a book that is put aside goes back to: its place among all the books.
  const fullHomes = new Map(
    withCoverAspects(placeBooks(fullPlan), aspects).map((placed) => [
      placed.book.id,
      placed,
    ]),
  );
  const shownIndex = new Map(shown.map((book, i) => [book.id, i]));
  const stage = { distance, aspect, wide: width >= 768 };

  return (
    <>
      <CameraRig distance={distance} still={still} />
      <RoomLight daylight={sky.daylight} />
      <Lights
        sky={sky}
        size={Math.max(wall.width, wall.height)}
        shadowSize={touch ? 1024 : 2048}
      />
      <Room3D
        colors={colors}
        photos={photos}
        plan={fullPlan}
        shelvesShown={view === "shelf"}
        still={still}
      />
      {books.map((book) => {
        const home = homes.get(book.id) ?? fullHomes.get(book.id);
        if (!home) return null;
        return (
          <Book3D
            key={book.id}
            book={book}
            colors={colors}
            shared={shared}
            cover={covers[book.id] ?? null}
            home={home}
            view={view}
            index={shownIndex.get(book.id) ?? -1}
            carouselPosition={carouselPosition}
            visible={revealed && visibleIds.has(book.id)}
            open={book.id === openId}
            lifted={book.id === focusId}
            stage={stage}
            still={still}
            onSelect={() => {
              // The click that ends a drag must not open the book.
              if (!drag.wasDragged()) onSelect(book.id);
            }}
            onHover={(hovered) => onHover(hovered ? book.id : null)}
            dragPoint={drag.point}
            onGrab={
              canReorder && view === "shelf"
                ? (event) => drag.grab(book.id, event)
                : undefined
            }
          />
        );
      })}
    </>
  );
}

/**
 * The 3D library: one scene for the shelf and the carousel. Books stand side
 * by side on open wooden shelves, or line up in a carousel with the one in the
 * middle facing us; they glide from one layout to the other. A search puts
 * books aside (they lift off and shrink away) and the rest glide together.
 * The sun, the moon and a lamp light everything. The scene is hidden from
 * assistive technology (`LibraryStage` keeps real buttons for every book) and
 * it only draws when something changes, to save battery. A loading screen
 * covers the page until everything is ready.
 */
export default function LibraryScene({
  books,
  visibleIds,
  view,
  openId,
  focusId,
  activeIndex,
  detail,
  onSelect,
  onClose,
  onHover,
  canReorder,
  onMove,
}: {
  books: Book[];
  /** The books that match the search and filters; the others are put aside. */
  visibleIds: ReadonlySet<string>;
  view: SceneView;
  openId: string | null;
  /** The book the pointer or the keyboard is on. */
  focusId: string | null;
  /** The book in the middle of the carousel, among the books shown. */
  activeIndex: number;
  /** The card of the open book. It fades in on the right (wide screens) or at the bottom (phones). */
  detail: ReactNode;
  onSelect: (id: string) => void;
  /** Called when the wall is clicked, to put the open book back. */
  onClose: () => void;
  onHover: (id: string | null) => void;
  /** Whether books can be dragged to another place. */
  canReorder: boolean;
  /** Called with a book and the index it was dropped on. */
  onMove: (id: string, index: number) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(container);
  const colors = useTokenColors(SCENE_TOKENS);
  const photos = usePhotoTextures();
  const still = useReducedMotion();
  const touch = useTouchScreen();
  const sky = useSky();
  const { covers, done: coversDone } = useCovers(books);
  const [fontReady, setFontReady] = useState(false);
  const [gone, setGone] = useState(false);
  // Whether the scene has been drawn: until then the picture stays invisible, so books never pop in.
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    let alive = true;
    loadTitleFont().then(() => alive && setFontReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const ready =
    width > 0 && colors !== null && photos !== null && fontReady && coversDone;
  const leaving = ready && painted;
  useEffect(() => {
    if (!leaving || gone) return;
    const timer = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(timer);
  }, [leaving, gone]);

  // The stage keeps the shape of the whole library, so switching views or
  // searching never makes the picture jump.
  const wall = wallSize(planShelves(width, books));
  const aspect = width / Math.max(1, height);
  const small = width < 768;

  return (
    <>
      <div
        ref={container}
        // On a wide screen the stage fills the space left by the page, so the page does not scroll;
        // on a phone it has the shape of the library and the page scrolls.
        className="relative w-full overflow-hidden rounded-card shadow-xl md:min-h-0 md:flex-1"
        style={
          small ? { aspectRatio: `${wall.width} / ${wall.height}` } : undefined
        }
      >
        {ready && colors && photos && (
          <Canvas
            aria-hidden="true"
            // Fill the container even when its height comes from flex (a percentage height would not resolve).
            style={{ position: "absolute", inset: 0 }}
            frameloop="demand"
            shadows={{ type: PCFShadowMap }}
            // Phones draw fewer pixels, to save graphics memory and battery.
            dpr={touch ? [1, 1.5] : [1, 2]}
            camera={{ fov: FOV, near: 0.1, far: 80 }}
            gl={{
              antialias: true,
              toneMapping: ACESFilmicToneMapping,
              toneMappingExposure: 0.9,
            }}
            onPointerMissed={onClose}
          >
            <SceneContents
              books={books}
              visibleIds={visibleIds}
              colors={colors}
              photos={photos}
              covers={covers}
              view={view}
              openId={openId}
              focusId={focusId}
              activeIndex={activeIndex}
              width={width}
              aspect={aspect}
              still={still}
              touch={touch}
              sky={sky}
              onSelect={onSelect}
              onHover={onHover}
              canReorder={canReorder}
              onMove={onMove}
              revealed={painted}
              onPainted={() => setPainted(true)}
            />
          </Canvas>
        )}
        {!gone && <CozyLoading leaving={leaving} />}
        {detail && !small && (
          // On a wide screen the card floats over the right of the scene.
          <div
            key={openId}
            className="pointer-events-none absolute right-6 top-1/2 w-5/12 -translate-y-1/2 animate-fade-in motion-reduce:animate-none"
          >
            <div className="pointer-events-auto">{detail}</div>
          </div>
        )}
      </div>
      {detail && small && (
        // On a phone the scene is short, so the card goes below it, where it has room.
        <div
          key={openId}
          className="mt-4 animate-fade-in motion-reduce:animate-none"
        >
          {detail}
        </div>
      )}
    </>
  );
}
