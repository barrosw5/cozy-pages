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
 * @returns The textures, or `null` while they load.
 * @throws Error while it is drawn, if one of the files cannot be loaded (the scene's boundary shows the books as a list).
 */
export function usePhotoTextures(): PhotoTextures | null {
  const [textures, setTextures] = useState<PhotoTextures | null>(null);
  const [failure, setFailure] = useState<Error | null>(null);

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
        // Without the photographs the scene cannot be drawn well. The error is thrown while the page is drawn (below),
        // where the scene's boundary catches it and shows the list of books; thrown here it would be nobody's, and the
        // loading screen would stay for ever.
        if (alive)
          setFailure(
            new Error("The wood and cloth textures could not be loaded"),
          );
      });
    return () => {
      alive = false;
    };
  }, []);

  if (failure) throw failure;
  return textures;
}
