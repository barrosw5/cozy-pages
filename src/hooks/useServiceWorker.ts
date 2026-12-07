"use client";

import { useCallback, useEffect, useState } from "react";
import { SERVICE_WORKER_URL } from "@/lib/serviceWorker";

/** How often a page left open asks whether there is a new version (ms). */
const CHECK_EVERY_MS = 60 * 60 * 1000;

/**
 * Registers the service worker (in the built app only: in development a worker
 * that keeps pages would hide changes) and tells when a new version is ready.
 * A new version waits until `update` is called, which makes it take over and
 * reloads the page once, so a page is never swapped under her hands.
 *
 * @returns Whether a new version is waiting, `update` to start using it, and `dismiss` to ask later.
 */
export function useServiceWorker(): {
  updateReady: boolean;
  update: () => void;
  dismiss: () => void;
} {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }
    let registration: ServiceWorkerRegistration | undefined;
    let reloading = false;
    // The new worker took over: load the page again, once, so the page and the code match.
    const onControllerChange = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };
    const watch = (worker: ServiceWorker | null) => {
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        // "installed" with a worker already in charge means this is an update, not the first install.
        if (
          worker.state === "installed" &&
          navigator.serviceWorker.controller
        ) {
          setWaiting(worker);
        }
      });
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );
    navigator.serviceWorker
      .register(SERVICE_WORKER_URL, { scope: "/" })
      .then((found) => {
        registration = found;
        if (found.waiting && navigator.serviceWorker.controller) {
          setWaiting(found.waiting);
        }
        watch(found.installing);
        found.addEventListener("updatefound", () => watch(found.installing));
      })
      .catch(() => {
        // Without a service worker the app still works online.
      });
    const check = () => void registration?.update().catch(() => {});
    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
    };
  }, []);

  const update = useCallback(() => {
    waiting?.postMessage({ type: "SKIP_WAITING" });
  }, [waiting]);

  return {
    updateReady: waiting !== null && !dismissed,
    update,
    dismiss: () => setDismissed(true),
  };
}
