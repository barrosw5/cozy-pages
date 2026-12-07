/** What every button shares: a comfortable target, the focus ring, and a disabled look. */
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-card px-4 font-sans text-sm font-medium focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50";

/**
 * The three looks a button has, from the most to the least important in a view
 * (one filled button for the likeliest action, outlined for the others, quiet for
 * the rest). A quiet button is never just underlined text: it has a target of its
 * own that shows on hover, so it reads as something to press.
 */
export const buttonStyles = {
  /** The likeliest action: filled with the accent. */
  primary: `${base} bg-accent text-accent-foreground hover:bg-foreground hover:text-background`,
  /** Another action: an outline. */
  outline: `${base} border border-border text-foreground hover:border-foreground hover:bg-surface`,
  /** A light action (back, cancel, clear): plain text with a target that appears on hover. */
  quiet: `${base} font-normal text-muted hover:bg-surface hover:text-foreground`,
  /** A destructive action. */
  danger: `${base} border border-danger text-danger hover:bg-danger hover:text-background`,
} as const;
