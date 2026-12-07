"use client";

import { useEffect, useState } from "react";
import { coverAddress, coverAddressNow } from "@/lib/coverCache";

/**
 * The address to draw a cover from: a copy kept on the device, which is there at once the second time
 * (and for every other cover that was shown or warmed up before). While the first copy is being made it
 * gives the cover's own address, so the picture never waits.
 *
 * @param url - The cover's address, or `undefined` for a book with no cover.
 */
export function useCachedCover(url: string | undefined): string | undefined {
  const [made, setMade] = useState<{ url: string; address: string } | null>(
    null,
  );
  useEffect(() => {
    if (!url || coverAddressNow(url) !== undefined) return;
    let alive = true;
    void coverAddress(url).then((address) => {
      if (alive) setMade({ url, address });
    });
    return () => {
      alive = false;
    };
  }, [url]);
  if (!url) return undefined;
  return coverAddressNow(url) ?? (made?.url === url ? made.address : url);
}
