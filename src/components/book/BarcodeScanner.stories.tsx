import type { Decorator } from "@storybook/nextjs-vite";
import { expect, fn, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { BarcodeScanner } from "./BarcodeScanner";

/** Makes the browser answer the camera request as told (there is no camera in the test browser). */
function camera(answer: "denied" | "missing" | "unsupported"): Decorator {
  const WithCamera: Decorator = (Story) => {
    const devices = navigator.mediaDevices as MediaDevices | undefined;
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
    return <Story />;
  };
  return WithCamera;
}

const meta = preview.meta({
  title: "Book/BarcodeScanner",
  component: BarcodeScanner,
  args: { onDetected: fn() },
});

/** The permission is refused: it says so and points to typing the ISBN. */
export const Denied = meta.story({
  decorators: [camera("denied")],
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole("alert")).toHaveTextContent(/bloqueada|blocked/),
    );
  },
});

/** There is no camera: it says the camera could not be started. */
export const NoCamera = meta.story({
  decorators: [camera("missing")],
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
  decorators: [camera("unsupported")],
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole("alert")).toHaveTextContent(
        /não consegue|cannot use the camera/,
      ),
    );
  },
});
