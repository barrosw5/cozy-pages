import type { ReactNode } from "react";

/**
 * One feature of the home page: a short eyebrow, a title and a paragraph on
 * one side and a living example on the other. `flip` swaps the sides on wide
 * screens, so the page does not read as one repeated row.
 */
export function FeatureSection({
  id,
  eyebrow,
  title,
  text,
  flip = false,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  flip?: boolean;
  /** The example: a real piece of the app, or a picture of it. */
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-8 md:grid-cols-2 md:items-center md:gap-16"
    >
      <div className={`flex flex-col gap-4 ${flip ? "md:order-2" : ""}`}>
        <p className="font-serif text-lg italic text-muted">{eyebrow}</p>
        <h3
          id={id}
          className="font-serif text-3xl font-bold leading-tight text-balance md:text-4xl"
        >
          {title}
        </h3>
        <p className="font-serif text-lg leading-relaxed">{text}</p>
      </div>
      <div
        className={`min-w-0 rounded-card border border-border bg-surface p-4 shadow-lg md:p-8 ${flip ? "md:order-1" : ""}`}
      >
        {children}
      </div>
    </section>
  );
}
