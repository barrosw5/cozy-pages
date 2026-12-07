"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils, type Group } from "three";
import { roundedSlab } from "@/lib/bookGeometry";
import { plasterMaps } from "@/lib/bookTextures";
import type { PhotoTextures } from "@/hooks/usePhotoTextures";
import { floorY, SHELF, wallSize, type ShelfPlan } from "@/lib/shelfLayout";
import type { SceneColors } from "./Book3D";

/**
 * The room: a painted plaster wall and floating walnut shelves, thick slabs
 * with softly rounded edges and real wood grain, fixed to the wall with hidden
 * supports (nothing shows underneath). When the carousel shows, the shelves
 * go down out of sight and only the wall stays.
 */
export function Room3D({
  colors,
  photos,
  plan,
  shelvesShown,
  still,
}: {
  colors: SceneColors;
  photos: PhotoTextures;
  /** The plan of the whole library, so the shelves stay where they are when books are filtered out. */
  plan: Pick<ShelfPlan, "shelfCount" | "shelfWidth">;
  shelvesShown: boolean;
  still: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const plaster = useMemo(() => plasterMaps(colors.wall), [colors.wall]);
  useEffect(() => {
    plaster.map.repeat.set(4, 4);
    plaster.normalMap.repeat.set(4, 4);
    return () => {
      plaster.map.dispose();
      plaster.normalMap.dispose();
    };
  }, [plaster]);

  const wall = wallSize(plan);
  const plankLength = plan.shelfWidth - 0.5;
  const plank = useMemo(
    () => roundedSlab(plankLength, SHELF.plank, SHELF.depth, 0.05),
    [plankLength],
  );
  useEffect(() => () => plank.dispose(), [plank]);
  // The grain runs along the plank; the texture is stretched to look like one board.
  const wood = photos.walnut;
  useEffect(() => {
    for (const texture of [wood.map, wood.normalMap, wood.roughnessMap]) {
      texture.repeat.set(Math.max(1, plankLength / 2.2), 1);
    }
  }, [wood, plankLength]);

  const shelves = useRef<Group>(null);
  const slide = useRef(1);
  useFrame((_, delta) => {
    const group = shelves.current;
    if (!group) return;
    slide.current = MathUtils.damp(
      slide.current,
      shelvesShown ? 1 : 0,
      still ? 1000 : 6,
      delta,
    );
    // The shelves go down and out of sight (and come back up the same way).
    group.position.y = -(1 - slide.current) * 6;
    group.visible = slide.current > 0.01;
    if (Math.abs(slide.current - (shelvesShown ? 1 : 0)) > 0.002) invalidate();
  });

  return (
    <group>
      <mesh receiveShadow position={[0, 0, -SHELF.depth / 2]}>
        {/* Bigger than the shelves, so the wall still fills the view when the camera moves. */}
        <planeGeometry args={[wall.width * 3, wall.height * 3]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          roughness={0.95}
        />
      </mesh>
      <group ref={shelves}>
        {Array.from({ length: plan.shelfCount }, (_, i) => (
          <mesh
            key={i}
            castShadow
            receiveShadow
            geometry={plank}
            position={[0, floorY(i, plan) - SHELF.plank / 2, 0]}
          >
            <meshPhysicalMaterial
              map={wood.map}
              normalMap={wood.normalMap}
              roughnessMap={wood.roughnessMap}
              roughness={0.9}
              clearcoat={0.35}
              clearcoatRoughness={0.45}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
