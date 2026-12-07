import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

const base =
  "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-card px-5 font-sans text-base font-medium transition-colors duration-(--duration-open) focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none";

const looks = {
  /** The main action: filled with the accent. */
  primary:
    "bg-accent text-accent-foreground hover:bg-foreground hover:text-background",
  /** A second action: an outline. */
  secondary:
    "border border-foreground text-foreground hover:bg-foreground hover:text-background",
  /** A quiet action: just text. */
  quiet: "text-muted hover:text-foreground underline underline-offset-4",
} as const;

/**
 * A link that looks like a button, for the actions of a page. The hand cursor
 * comes from the global styles.
 */
export function LinkButton({
  look = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { look?: keyof typeof looks }) {
  return <Link {...props} className={`${base} ${looks[look]} ${className}`} />;
}
