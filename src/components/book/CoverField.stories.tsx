import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { CoverField } from "./CoverField";

/** A 1×1 pixel picture, as a data address. */
const PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

const meta = preview.meta({
  title: "Book/CoverField",
  component: CoverField,
  args: { url: "", image: "", urlInvalid: false, onUrl: fn(), onImage: fn() },
});

/** No cover yet: the picture button is there, and the address field is tucked away. */
export const Empty = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByLabelText(/Escolher uma imagem|Choose a picture/),
    ).toBeInTheDocument();
    await expect(
      canvas.getByText(/Usar o endereço|Use an image address/),
    ).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: /Remover|Remove/ }),
    ).toBeNull();
  },
});

/** Her own picture: it can be replaced or removed, and it wins over the address. */
export const WithOwnPicture = meta.story({
  args: { image: PIXEL, url: "https://example.test/cover.jpg" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Remover|Remove/ }),
    ).toBeVisible();
    await expect(
      canvas.getByText(/em vez do endereço|instead of the address/),
    ).toBeVisible();
  },
});

/** An address typed or found by a lookup shows in its field, already open. */
export const WithAddress = meta.story({
  args: { url: "https://example.test/cover.jpg" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", {
        name: /endereço da imagem|Address of the image/i,
      }),
    ).toHaveValue("https://example.test/cover.jpg");
  },
});

/** A wrong address says so. */
export const InvalidAddress = meta.story({
  args: { url: "not a link", urlInvalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});

/** At night. */
export const Night = meta.story({
  globals: { time: "night" },
  args: { image: PIXEL },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /Remover|Remove/ }),
    ).toBeVisible();
  },
});

/** Choosing a picture file sends it up small, as a JPEG data address. */
export const ChoosesAPicture = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    // A real picture file, drawn here (800 × 1200, so it must be made smaller).
    const canvasEl = document.createElement("canvas");
    canvasEl.width = 800;
    canvasEl.height = 1200;
    const context = canvasEl.getContext("2d")!;
    context.fillStyle = "#2d5a3d";
    context.fillRect(0, 0, 800, 1200);
    const blob = await new Promise<Blob>((resolve) =>
      canvasEl.toBlob((b) => resolve(b!), "image/png"),
    );
    const file = new File([blob], "cover.png", { type: "image/png" });

    await userEvent.upload(
      canvas.getByLabelText(/Escolher uma imagem|Choose a picture/),
      file,
    );
    await waitFor(() => expect(args.onImage).toHaveBeenCalled());
    const sent = (args.onImage as ReturnType<typeof fn>).mock
      .calls[0]![0] as string;
    await expect(sent).toMatch(/^data:image\/jpeg;base64,/);
    await expect(sent.length).toBeLessThan(200_000);
  },
});

/** A file that is not a picture is refused with a message, and nothing is sent. */
export const RefusesANonPicture = meta.story({
  tags: ["!dev"],
  play: async ({ canvas, args }) => {
    const file = new File(["not a picture"], "notes.txt", {
      type: "text/plain",
    });
    await userEvent.upload(
      canvas.getByLabelText(/Escolher uma imagem|Choose a picture/),
      file,
      {
        applyAccept: false,
      },
    );
    await expect(await canvas.findByRole("alert")).toBeVisible();
    await expect(args.onImage).not.toHaveBeenCalled();
  },
});

/** Removing the picture sends an empty text. */
export const RemovesThePicture = meta.story({
  tags: ["!dev"],
  args: { image: PIXEL },
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Remover|Remove/ }),
    );
    await expect(args.onImage).toHaveBeenCalledWith("");
  },
});
