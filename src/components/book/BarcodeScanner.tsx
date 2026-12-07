"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { normalizeIsbn } from "@/lib/isbn";

type ScannerState =
  "starting" | "scanning" | "denied" | "unsupported" | "failed";

/**
 * A camera view that reads the barcode on the back of a book (EAN-13). It tells
 * the page the ISBN as soon as it reads a valid one, and then stops the camera.
 * Every way it can fail (no camera support, permission refused, no camera) is
 * said in words and leaves the typed ISBN field as the way forward. The reader
 * library is only downloaded when the scanner opens.
 */
export function BarcodeScanner({
  onDetected,
}: {
  /** Called once with the ISBN (as 10 or 13 characters) of the first valid barcode read. */
  onDetected: (isbn: string) => void;
}) {
  const t = useTranslations("Book.scanner");
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<ScannerState>("starting");
  // The latest callback, so the camera is not restarted when the page re-renders.
  const detected = useRef(onDetected);
  useEffect(() => {
    detected.current = onDetected;
  });

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;

    async function start() {
      const element = video.current;
      if (!element || !navigator.mediaDevices?.getUserMedia) {
        setState("unsupported");
        return;
      }
      try {
        const [
          { BrowserMultiFormatReader },
          { BarcodeFormat, DecodeHintType },
        ] = await Promise.all([
          import("@zxing/browser"),
          import("@zxing/library"),
        ]);
        const hints = new Map([
          [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13]],
        ]);
        const reader = new BrowserMultiFormatReader(hints);
        const controls = await reader.decodeFromVideoDevice(
          undefined,
          element,
          (result) => {
            const isbn = result ? normalizeIsbn(result.getText()) : null;
            if (isbn) {
              controls.stop();
              detected.current(isbn);
            }
          },
        );
        if (cancelled) {
          controls.stop();
          return;
        }
        stop = () => controls.stop();
        setState("scanning");
      } catch (error) {
        if (cancelled) return;
        const name = error instanceof Error ? error.name : "";
        setState(
          name === "NotAllowedError" || name === "SecurityError"
            ? "denied"
            : "failed",
        );
      }
    }
    void start();

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  const failed =
    state === "denied" || state === "unsupported" || state === "failed";

  return (
    <div className="flex flex-col gap-2">
      {!failed && (
        <video
          ref={video}
          aria-label={t("label")}
          playsInline
          muted
          className="aspect-video w-full max-w-md rounded-card border border-border bg-background object-cover"
        />
      )}
      <p
        role={failed ? "alert" : "status"}
        className={`font-sans text-sm ${failed ? "text-danger" : "text-muted"}`}
      >
        {t(state)}
      </p>
    </div>
  );
}
