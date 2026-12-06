import type { Scene, Texture } from "three";

/**
 * Sets the light that bounces around the room (the scene's environment).
 *
 * @param scene - The 3D scene.
 * @param texture - The environment, or `null` to remove it.
 * @param intensity - How strong it is (0 is none, 1 is full).
 */
export function setSceneEnvironment(
  scene: Scene,
  texture: Texture | null,
  intensity?: number,
): void {
  scene.environment = texture;
  if (intensity !== undefined) scene.environmentIntensity = intensity;
}
