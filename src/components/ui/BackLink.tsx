import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { buttonStyles } from "./buttonStyles";

/**
 * The way back to the page before: a chevron and a plain word, in a button-shaped
 * target (not underlined text). The chevron is decoration; the words name the place.
 */
export function BackLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`${buttonStyles.quiet} -ml-3 w-fit`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m15 5-7 7 7 7" />
      </svg>
      {children}
    </Link>
  );
}
