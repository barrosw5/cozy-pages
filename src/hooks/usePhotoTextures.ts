"use client";

import { useEffect, useState } from "react";
import {
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from "three";

/** Photographs of real materials (see `public/textures/LICENSE.txt`). */
export type PhotoTextures = {
  walnut: { map: Texture; normalMap: Texture; roughnessMap: Texture };
  cloth: { normalMap: Texture; roughnessMap: Texture };
};

/**
 * Loads the photographed wood and cloth. They are small files served by the
 * app itself, so they work offline.
 *
 * @returns The textures, or `null` while they load (or if one fails, in which
 *   case the scene waits no longer than the loading screen does).
 */
export function usePhotoTextures(): PhotoTextures | null {
  const [textures, setTextures] = useState<PhotoTextures | null>(null);

  useEffect(() => {
    let alive = true;
    const loader = new TextureLoader();
    const load = async (path: string, color: boolean) => {
      const texture = await loader.loadAsync(path);
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.anisotropy = 8;
      if (color) texture.colorSpace = SRGBColorSpace;
      return texture;
    };
    Promise.all([
      load("/textures/walnut-color.jpg", true),
      load("/textures/walnut-normal.jpg", false),
      load("/textures/walnut-roughness.jpg", false),
      load("/textures/cloth-normal.jpg", false),
      load("/textures/cloth-roughness.jpg", false),
    ])
      .then(([map, normalMap, roughnessMap, clothNormal, clothRough]) => {
        if (!alive) return;
        setTextures({
          walnut: { map, normalMap, roughnessMap },
          cloth: { normalMap: clothNormal, roughnessMap: clothRough },
        });
      })
      .catch(() => {
        // Without the photographs the scene cannot be drawn well; the boundary shows the list.
        throw new Error("The wood and cloth textures could not be loaded");
      });
    return () => {
      alive = false;
    };
  }, []);

  return textures;
}
