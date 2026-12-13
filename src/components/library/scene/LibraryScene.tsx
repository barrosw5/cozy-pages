"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { useShelfScroll } from "@/hooks/useShelfScroll";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSky } from "@/hooks/useSky";
import { useTouchScreen } from "@/hooks/useTouchScreen";
import { NEW_DPR_WATCH, watchFrame } from "@/lib/adaptiveDpr";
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
  cameraFrame,
  FOV,
  lookHeight,
  coverAspectOf,
  placeBooks,
  withCoverAspects,
  planShelves,
  wallSize,
} from "@/lib/shelfLayout";
import { setSceneEnvironment } from "@/lib/sceneEnvironment";
import type { Sky } from "@/lib/sky";
import { CozyLoading } from "../CozyLoading";
import { ShelfScrollbar } from "../ShelfScrollbar";
import {
  Book3D,
  SCENE_TOKENS,
  type SceneColors,
  type SharedMaterials,
} from "./Book3D";
import { Room3D } from "./Room3D";

/** How many frames are drawn before the scene counts as painted. */
const FIRST_FRAMES = 4;
/** How long (ms) the loading screen takes to fade away. */
const FADE_MS = 500;
/**
 * Keeps the camera at the distance where about three shelves fit, looking at the
 * height she has scrolled to, and tilts it a little towards the pointer so the room
 * has depth. It never moves in on a book.
 */
function CameraRig({
  distance,
  lookY,
  still,
}: {
  distance: number;
  lookY: number;
  still: boolean;
}) {
  const pointer = useThree((state) => state.pointer);
  const invalidate = useThree((state) => state.invalidate);
  const element = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const wake = () => invalidate();
    element.addEventListener("pointermove", wake);
    return () => element.removeEventListener("pointermove", wake);
  }, [element, invalidate]);
  useEffect(() => invalidate(), [distance, lookY, invalidate]);
  // The height the camera looks at glides to where she scrolled.
  const looking = useRef(lookY);

  useFrame((state, delta) => {
    const { camera } = state;
    const k = Math.min(1, delta * 4);
    looking.current +=
      (lookY - looking.current) * (still ? 1 : Math.min(1, delta * 9));
    const targetX = still ? 0 : pointer.x * 0.35;
    const targetY = looking.current + (still ? 0 : pointer.y * 0.22);
    camera.position.x += (targetX - camera.position.x) * k;
    camera.position.y += (targetY - camera.position.y) * k;
    camera.position.z = distance;
    camera.lookAt(0, looking.current, 0);
    camera.updateProjectionMatrix();
    if (
      Math.abs(targetX - camera.position.x) > 0.002 ||
      Math.abs(targetY - camera.position.y) > 0.002 ||
      Math.abs(lookY - looking.current) > 0.002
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
  /** Whether a sheet covers the shelf (nothing is drawn until it goes). */
  paused: boolean;
  /** Whether the loading screen is leaving: the books come into the shelf one after the other from then on. */
  revealed: boolean;
  /** Called once, after the scene has been drawn a few times (shaders compiled, textures uploaded), so the loading screen can leave with the shelf already in place. */
  onPainted: () => void;
  books: Book[];
  visibleIds: ReadonlySet<string>;
  colors: SceneColors;
  photos: PhotoTextures;
  covers: Record<string, Texture>;
  openId: string | null;
  focusId: string | null;
  /** How far she has scrolled the shelves: 0 is the top, 1 the bottom. */
  scroll: number;
  /** Whether a finger drag has just scrolled (so the click that ends it must not open a book). */
  wasScrolled: () => boolean;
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

/**
 * Watches the frames while the shelf moves and asks for fewer pixels when they come too slowly
 * for 60 fps (see `lib/adaptiveDpr`). It starts once the shelf is drawn, so the slow first frames
 * (compiling, sending textures) do not count.
 */
function AdaptiveResolution({ onLower }: { onLower: (dpr: number) => void }) {
  const watch = useRef(NEW_DPR_WATCH);
  useFrame((state, delta) => {
    const current = state.viewport.dpr;
    const next = watchFrame(watch.current, delta, current);
    watch.current = next.watch;
    if (next.dpr < current) onLower(next.dpr);
  });
  return null;
}

function SceneContents({
  books,
  visibleIds,
  colors,
  photos,
  covers,
  openId,
  focusId,
  scroll,
  wasScrolled,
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
  paused,
}: Omit<SceneProps, "onClose">) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  // When the sheet over the shelf goes, the shelf is drawn again (what changed under it shows).
  useEffect(() => {
    if (!paused) invalidate();
  }, [paused, invalidate]);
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
    enabled: canReorder && openId === null,
    // The nearest other book to the pointer: the dragged one goes before it or after it.
    indexAt: (id, x, y) => {
      const others = books.filter((book) => book.id !== id);
      const placed = placeBooks(
        planShelves(width, others, aspect),
        planShelves(width, books, aspect),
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
  const fullPlan = planShelves(width, ordered, aspect);
  const wall = wallSize(fullPlan);
  const frame = cameraFrame(wall, aspect);
  const distance = frame.distance;
  const lookY = lookHeight(wall.height, frame, scroll);
  const shown = ordered.filter((book) => visibleIds.has(book.id));
  const shownPlan = planShelves(width, shown, aspect);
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
  const stage = { distance, aspect, wide: width >= 768, centerY: lookY };

  return (
    <>
      <CameraRig distance={distance} lookY={lookY} still={still} />
      <RoomLight daylight={sky.daylight} />
      <Lights
        sky={sky}
        size={Math.max(wall.width, wall.height)}
        shadowSize={touch ? 1024 : 2048}
      />
      <Room3D colors={colors} photos={photos} plan={fullPlan} />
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
            index={shownIndex.get(book.id) ?? -1}
            visible={revealed && visibleIds.has(book.id)}
            open={book.id === openId}
            lifted={book.id === focusId}
            stage={stage}
            still={still}
            onSelect={() => {
              // The click that ends a drag, or a finger scrolling the shelves, must not open the book.
              if (!drag.wasDragged() && !wasScrolled()) onSelect(book.id);
            }}
            onHover={(hovered) => onHover(hovered ? book.id : null)}
            dragPoint={drag.point}
            onGrab={
              canReorder ? (event) => drag.grab(book.id, event) : undefined
            }
          />
        );
      })}
    </>
  );
}

/**
 * The 3D library: books side by side on open wooden shelves, filling the whole
 * space it is given. About three shelves show at a time; a taller wall is scrolled
 * with the mouse wheel, a finger, or the scrollbar at the right. A filter puts
 * books aside (they fall off the shelf) and the rest glide together. The sun,
 * the moon and a lamp light everything. The scene is hidden from assistive
 * technology (`LibraryStage` keeps real buttons for every book) and it only draws
 * when something changes, to save battery. A loading screen covers it until
 * everything is ready.
 */
export default function LibraryScene({
  books,
  visibleIds,
  openId,
  focusId,
  onSelect,
  onClose,
  onHover,
  canReorder,
  onMove,
  paused = false,
}: {
  books: Book[];
  /** Whether a sheet covers the shelf: then nothing is drawn (the picture under it stays as it was). */
  paused?: boolean;
  /** The books that match the filter; the others are put aside. */
  visibleIds: ReadonlySet<string>;
  openId: string | null;
  /** The book the pointer or the keyboard is on. */
  focusId: string | null;
  onSelect: (id: string) => void;
  /** Called when the wall is clicked, to put the open book back. */
  onClose: () => void;
  onHover: (id: string | null) => void;
  /** Whether books can be dragged to another place. */
  canReorder: boolean;
  /** Called with a book and the index it was dropped on. */
  onMove: (id: string, index: number) => void;
}) {
  const t = useTranslations("Library");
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
  // The most pixels per CSS pixel: phones draw fewer, and a device too slow for 60 fps fewer still.
  const [maxDpr, setMaxDpr] = useState<number | null>(null);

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

  // The wall keeps the shape of the whole library, so filtering never makes the picture jump.
  const aspect = width / Math.max(1, height);
  const wall = wallSize(planShelves(width, books, aspect));
  const frame = cameraFrame(wall, aspect);
  const { scroll, setScroll, wasScrolled } = useShelfScroll(container, {
    enabled: openId === null,
    range: frame.scrollRange,
    pixelsPerUnit: height / frame.visibleHeight,
  });

  return (
    <div
      ref={container}
      // When the shelves scroll, they handle the finger themselves; when they all fit (the home page's
      // window, a small library), the page keeps its own vertical scroll under the finger.
      className={`absolute inset-0 overflow-hidden ${frame.scrollRange > 0 ? "touch-none" : "touch-pan-y"}`}
    >
      {ready && colors && photos && (
        <Canvas
          aria-hidden="true"
          // Fill the container even when its height comes from flex (a percentage height would not resolve).
          style={{ position: "absolute", inset: 0 }}
          // Drawn only when something changes, and not at all while a sheet covers it: a frame
          // behind a sheet is never seen, and drawing it could cost the sheet's own frames.
          frameloop={paused ? "never" : "demand"}
          shadows={{ type: PCFShadowMap }}
          // Phones draw fewer pixels, to save graphics memory and battery.
          dpr={[1, maxDpr ?? (touch ? 1.5 : 2)]}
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
            openId={openId}
            focusId={focusId}
            scroll={scroll}
            wasScrolled={wasScrolled}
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
            paused={paused}
          />
          {painted && <AdaptiveResolution onLower={setMaxDpr} />}
        </Canvas>
      )}
      {!gone && <CozyLoading leaving={leaving} />}
      {frame.scrollRange > 0 && openId === null && (
        <ShelfScrollbar
          label={t("scrollShelves")}
          value={scroll}
          onChange={setScroll}
        />
      )}
    </div>
  );
}
