import { expect, fn, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { BarcodeScanner } from "./BarcodeScanner";

/**
 * Makes the browser answer the camera request as told (there is no camera in the
 * test browser), and puts the real answer back when the story ends, so one story
 * never changes the next.
 */
function camera(answer: "denied" | "missing" | "unsupported") {
  return () => {
    const original = Object.getOwnPropertyDescriptor(navigator, "mediaDevices");
    const devices = navigator.mediaDevices as MediaDevices | undefined;
    const originalGet = devices?.getUserMedia;
    if (answer === "unsupported") {
      Object.defineProperty(navigator, "mediaDevices", {
        value: undefined,
        configurable: true,
      });
    } else if (devices) {
      devices.getUserMedia = async () => {
        throw new DOMException(
          "no",
          answer === "denied" ? "NotAllowedError" : "NotFoundError",
        );
      };
    }
    return () => {
      if (original) Object.defineProperty(navigator, "mediaDevices", original);
      else delete (navigator as { mediaDevices?: unknown }).mediaDevices;
      if (devices && originalGet) devices.getUserMedia = originalGet;
    };
  };
}

const meta = preview.meta({
  title: "Book/BarcodeScanner",
  component: BarcodeScanner,
  args: { onDetected: fn() },
});

/** The permission is refused: it says so and points to typing the ISBN. */
export const Denied = meta.story({
  beforeEach: camera("denied"),
  play: async ({ canvas }) => {
    await waitFor(
      () =>
        expect(canvas.getByRole("alert")).toHaveTextContent(
          /bloqueada|blocked/,
        ),
      { timeout: 5000 },
    );
  },
});

/** There is no camera: it says the camera could not be started. */
export const NoCamera = meta.story({
  beforeEach: camera("missing"),
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole("alert")).toHaveTextContent(
        /ligar a câmara|could not be started/,
      ),
    );
  },
});

/** The browser has no camera support here (for example, a page that is not https). */
export const Unsupported = meta.story({
  beforeEach: camera("unsupported"),
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole("alert")).toHaveTextContent(
        /não consegue|cannot use the camera/,
      ),
    );
  },
});
