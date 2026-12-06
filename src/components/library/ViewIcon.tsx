import type { LibraryView } from "@/hooks/useLibraryView";

/** The drawings of the three views, in one line style. */
const DRAWINGS: Record<LibraryView, React.ReactNode> = {
  // A plank with books standing on it, one leaning.
  shelf: (
    <>
      <path d="M2.5 20h19" />
      <rect x="4" y="6" width="4" height="14" rx="0.75" />
      <path d="M4 9.5h4M4 16.5h4" />
      <rect x="9.5" y="9" width="3" height="11" rx="0.75" />
      <path d="m14.5 20 2.2-11.4a.75.75 0 0 1 .9-.6l2.1.4a.75.75 0 0 1 .6.9L17.8 20" />
    </>
  ),
  // Four cards.
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  // One card in the middle, with the next ones peeking from the sides.
  carousel: (
    <>
      <rect x="7.5" y="5" width="9" height="14" rx="1.5" />
      <path d="M4.5 8v8M19.5 8v8" />
    </>
  ),
};

/**
 * The icon of a library view (shelf, grid or carousel). It is decoration: the
 * view's name is written for screen readers next to it. It does a small pop
 * when its view is chosen (inside a `group` that has a checked radio).
 */
export function ViewIcon({ view }: { view: LibraryView }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6 group-has-checked:animate-pop motion-reduce:animate-none"
    >
      {DRAWINGS[view]}
    </svg>
  );
}
