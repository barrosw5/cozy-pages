"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { useBackClose } from "./useBackClose";

/**
 * The behaviour of a dropdown list (the "listbox" pattern): it opens and
 * closes, one option is the active one while the arrow keys move through the
 * list, and Escape, a click outside or the back button closes it (Escape also puts focus back
 * on the button).
 *
 * @param optionCount - How many options the list has.
 * @param onChoose - Called with the index of the option chosen (by click, Enter or Space).
 * @param options.keepOpen - Keep the list open after choosing (for lists where several can be picked).
 * @returns The state and the props to spread on the button, the list and the container.
 */
export function useDropdown(
  optionCount: number,
  onChoose: (index: number) => void,
  { keepOpen = false }: { keepOpen?: boolean } = {},
): {
  open: boolean;
  activeIndex: number;
  listId: string;
  optionId: (index: number) => string;
  /** Put these on the container and the button (they are callback refs). */
  setContainer: (element: HTMLDivElement | null) => void;
  setButton: (element: HTMLButtonElement | null) => void;
  toggle: () => void;
  close: () => void;
  setActiveIndex: (index: number) => void;
  choose: (index: number) => void;
  onKeyDown: (event: KeyboardEvent) => void;
} {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  const id = useId();
  const listId = `${id}-list`;
  useBackClose(open, () => setOpen(false));

  // A click outside closes the list.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!container?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, container]);

  const close = () => {
    setOpen(false);
    button?.focus();
  };
  const choose = (index: number) => {
    onChoose(index);
    if (!keepOpen) close();
  };

  return {
    open,
    activeIndex,
    listId,
    optionId: (index) => `${id}-option-${index}`,
    setContainer,
    setButton,
    toggle: () => {
      setActiveIndex(0);
      setOpen((current) => !current);
    },
    close,
    setActiveIndex,
    choose,
    onKeyDown: (event) => {
      if (!open) {
        if (["ArrowDown", "ArrowUp"].includes(event.key)) {
          event.preventDefault();
          setActiveIndex(0);
          setOpen(true);
        }
        return;
      }
      const last = Math.max(0, optionCount - 1);
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          setActiveIndex((i) => Math.min(last, i + 1));
          break;
        case "ArrowUp":
          event.preventDefault();
          setActiveIndex((i) => Math.max(0, i - 1));
          break;
        case "Home":
          event.preventDefault();
          setActiveIndex(0);
          break;
        case "End":
          event.preventDefault();
          setActiveIndex(last);
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          choose(activeIndex);
          break;
        case "Escape":
          event.preventDefault();
          close();
          break;
        case "Tab":
          setOpen(false);
          break;
      }
    },
  };
}
