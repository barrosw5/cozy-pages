"use client";

import { useState } from "react";
import { thumbnailUrl } from "@/lib/coverSize";

/**
 * A small cover picture (a search result, a cover to choose). It asks for the smaller picture of the
 * cover, loads only when it is about to be seen, and when the picture cannot be loaded (the site is
 * slow, or does not have it) it tries the original address once and then shows a plain block, never a
 * broken image. The cover is decoration: the title is read beside it.
 */
export function CoverThumb({
  url,
  className,
  alt = "",
}: {
  url: string;
  /** The size and shape (for example `h-16 w-11`). */
  className: string;
  alt?: string;
}) {
  const small = thumbnailUrl(url);
  // The smaller picture first, then the original (if it is another address), then nothing.
  const tries = small === url ? [url] : [small, url];
  const [failures, setFailures] = useState(0);
  const src = tries[failures];

  if (src === undefined) {
    return (
      <span
        aria-hidden="true"
        className={`${className} shrink-0 rounded-card bg-surface`}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the covers come from other sites
    <img
      key={src}
      src={src}
      alt={alt}
      aria-hidden={alt === "" ? true : undefined}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailures((n) => n + 1)}
      className={`${className} shrink-0 rounded-card bg-surface object-cover`}
    />
  );
}
