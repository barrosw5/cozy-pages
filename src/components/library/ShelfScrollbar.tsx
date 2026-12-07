"use client";

/**
 * The scrollbar at the right of the shelves ("to go down"): a vertical slider
 * with the top shelves at the top. It is a real slider, so the arrow keys, Page
 * Up and Page Down, Home and End scroll too, and screen readers announce it. It
 * is part of the picture's controls, so it stays put over the shelves.
 */
export function ShelfScrollbar({
  value,
  label,
  onChange,
}: {
  /** How far the shelves are scrolled: 0 is the top, 1 the bottom. */
  value: number;
  /** What the slider is for, read by screen readers. */
  label: string;
  onChange: (value: number) => void;
}) {
  return (
    <input
      type="range"
      aria-label={label}
      aria-orientation="vertical"
      min={0}
      max={1}
      step={0.01}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      // Keeps the slider out of the finger-scrolling of the shelves under it.
      onPointerDown={(event) => event.stopPropagation()}
      className="shelf-scrollbar absolute bottom-20 right-1 top-20 z-20 focus-visible:outline-2 focus-visible:outline-accent md:right-3"
    />
  );
}
