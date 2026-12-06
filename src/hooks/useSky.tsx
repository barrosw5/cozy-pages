"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { applySky, minutesOfDay, skyAt, type Sky } from "@/lib/sky";

const SkyContext = createContext<Sky>(skyAt(12 * 60));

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
  const minutes = fixedMinutes ?? clock;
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
  return <SkyContext value={skyAt(minutes ?? 12 * 60)}>{children}</SkyContext>;
}

/** The sky now: daylight, and the position and colour of the light. */
export function useSky(): Sky {
  return useContext(SkyContext);
}
