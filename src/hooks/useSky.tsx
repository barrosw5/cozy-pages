"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { applySky, minutesOfDay, skyAt, type Sky } from "@/lib/sky";

const SkyContext = createContext<Sky>(skyAt(12 * 60));

/** The hour the page is showing, and a way to preview another one (the home page lets visitors try the hours). */
type SkyPreview = {
  /** The minute of the day being shown. `null` until the visitor's clock is known. */
  minutes: number | null;
  /** Whether the visitor chose an hour (instead of following their own clock). */
  previewing: boolean;
  /** Shows another hour (minutes since midnight), or goes back to the real time with `null`. */
  preview: (minutes: number | null) => void;
};
const SkyPreviewContext = createContext<SkyPreview>({
  minutes: null,
  previewing: false,
  preview: () => {},
});

/** The minute of the day, checked every 20 seconds. */
function subscribeMinute(listener: () => void): () => void {
  const timer = setInterval(listener, 20_000);
  return () => clearInterval(timer);
}
const currentMinute = () => Math.floor(minutesOfDay(new Date()));
// The server does not know the visitor's clock. The head script has already
// set the right colours before the first paint, so nothing is applied until
// the real minute is known (applying noon first would flash the day at night).
const serverMinute = () => null;

/**
 * Follows the visitor's clock: sets the page colours for the time of day and
 * shares the sky (the light) with everything below it.
 *
 * @param fixedMinutes - Pins the time (minutes since midnight), for stories
 *   and tests. Without it the real time is used.
 */
export function SkyProvider({
  children,
  fixedMinutes,
}: {
  children: ReactNode;
  fixedMinutes?: number;
}) {
  const clock = useSyncExternalStore(
    subscribeMinute,
    currentMinute,
    serverMinute,
  );
  const [previewed, setPreviewed] = useState<number | null>(null);
  const minutes = previewed ?? fixedMinutes ?? clock;
  useEffect(() => {
    if (minutes === null) return;
    applySky(minutes);
    // A pinned time (stories, tests) must not be caught mid-transition.
    const root = document.documentElement;
    if (fixedMinutes !== undefined) root.dataset.sky = "fixed";
    return () => {
      delete root.dataset.sky;
    };
  }, [minutes, fixedMinutes]);
  return (
    <SkyContext value={skyAt(minutes ?? 12 * 60)}>
      <SkyPreviewContext
        value={{
          minutes,
          previewing: previewed !== null,
          preview: setPreviewed,
        }}
      >
        {children}
      </SkyPreviewContext>
    </SkyContext>
  );
}

/** The sky now: daylight, and the position and colour of the light. */
export function useSky(): Sky {
  return useContext(SkyContext);
}

/** The hour being shown, and the way to preview another one. */
export function useSkyPreview(): SkyPreview {
  return useContext(SkyPreviewContext);
}
