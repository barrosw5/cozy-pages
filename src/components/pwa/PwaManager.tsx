"use client";

import { useOnline } from "@/hooks/useOnline";
import { useServiceWorker } from "@/hooks/useServiceWorker";
import { OfflineBanner } from "./OfflineBanner";
import { UpdateNotice } from "./UpdateNotice";

/**
 * Puts the app's offline side together: it registers the service worker, tells
 * her when a new version is ready, and when there is no connection. It draws nothing otherwise.
 */
export function PwaManager() {
  const { updateReady, update, dismiss } = useServiceWorker();
  const online = useOnline();

  return (
    <>
      <OfflineBanner offline={!online} />
      {updateReady && <UpdateNotice onUpdate={update} onDismiss={dismiss} />}
    </>
  );
}
