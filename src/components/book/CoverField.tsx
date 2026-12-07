"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { imageFileToDataUrl } from "@/lib/imageResize";

/**
 * The controls for a book's cover: a button to choose a picture from the device
 * (on a phone this offers the camera too) and, tucked away, a field for an image
 * address. A picture from the device wins over the address. The picture is made
 * small here before it is sent up to the form. The preview is the book itself, next to the form.
 */
export function CoverField({
  url,
  image,
  urlInvalid,
  onUrl,
  onImage,
}: {
  /** The image address typed or found by a lookup. */
  url: string;
  /** The picture chosen from the device, as a data address (empty for none). */
  image: string;
  urlInvalid: boolean;
  onUrl: (url: string) => void;
  /** Called with the new picture, or with an empty text when it is removed. */
  onImage: (image: string) => void;
}) {
  const t = useTranslations("Book.cover");
  const fileId = useId();
  const urlId = useId();
  const [failed, setFailed] = useState(false);
  const button =
    "min-h-11 rounded-card border border-border px-4 font-sans text-sm transition-colors duration-(--duration-open) hover:border-foreground focus-visible:ring-2 focus-visible:ring-accent has-focus-visible:ring-2 has-focus-visible:ring-accent motion-reduce:transition-none";

  async function choose(file: File | undefined) {
    if (!file) return;
    try {
      onImage(await imageFileToDataUrl(file));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="sr-only">{t("legend")}</legend>
      <div className="flex flex-wrap gap-2">
        <label htmlFor={fileId} className={`${button} flex items-center`}>
          {image ? t("change") : t("choose")}
        </label>
        <input
          id={fileId}
          type="file"
          accept="image/*"
          onChange={(event) => {
            void choose(event.target.files?.[0]);
            // The same file may be chosen again after it was removed.
            event.target.value = "";
          }}
          className="sr-only"
        />
        {image && (
          <button type="button" onClick={() => onImage("")} className={button}>
            {t("remove")}
          </button>
        )}
      </div>
      <p
        role={failed ? "alert" : undefined}
        className={`font-sans text-sm ${failed ? "text-danger" : "text-muted"}`}
      >
        {failed ? t("failed") : image ? t("ownWins") : t("hint")}
      </p>
      <details open={url !== "" || urlInvalid} className="group">
        <summary className="min-h-11 w-fit list-none py-2 font-sans text-sm text-muted underline underline-offset-4 hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent">
          {t("addressToggle")}
        </summary>
        <div className="flex flex-col gap-1 pt-1">
          <label htmlFor={urlId} className="font-sans text-sm text-muted">
            {t("urlLabel")}
          </label>
          <input
            id={urlId}
            type="url"
            inputMode="url"
            autoComplete="off"
            value={url}
            onChange={(event) => onUrl(event.target.value)}
            aria-invalid={urlInvalid}
            className="min-h-11 w-full rounded-card border border-border bg-surface px-3 font-sans text-foreground focus-visible:ring-2 focus-visible:ring-accent aria-invalid:border-danger"
          />
          {urlInvalid && (
            <p role="alert" className="font-sans text-sm text-danger">
              {t("urlInvalid")}
            </p>
          )}
        </div>
      </details>
    </fieldset>
  );
}
