"use client";

import { useEffect, useState } from "react";
import { useBackClose } from "./useBackClose";

/**
 * A panel that opens and closes from a button (the "disclosure" pattern): a click
 * outside it, Escape or the back button closes it, and Escape puts the focus back on the button.
 *
 * @returns Whether it is open, `toggle` and `close`, and the callback refs to put on the
 *   container (the button and the panel together) and on the button.
 */
export function useDisclosure(): {
  open: boolean;
  toggle: () => void;
  close: () => void;
  setContainer: (element: HTMLDivElement | null) => void;
  setButton: (element: HTMLButtonElement | null) => void;
} {
  const [open, setOpen] = useState(false);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  useBackClose(open, () => setOpen(false));

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!container?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, container, button]);

  return {
    open,
    toggle: () => setOpen((now) => !now),
    close: () => setOpen(false),
    setContainer,
    setButton,
  };
}
