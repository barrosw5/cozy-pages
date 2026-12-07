"use client";

import { useEffect } from "react";
import { useDropdown } from "@/hooks/useDropdown";

/** One choice in a dropdown. */
export type DropdownOption = {
  value: string;
  label: string;
  /** Whether it is chosen now. */
  selected: boolean;
};

/**
 * A dropdown list in the style of the site. It is a button that opens a list
 * of options (the "listbox" pattern): the arrow keys, Home and End move
 * through the options, Enter or Space choose one, Escape or a click outside
 * closes it. With `multiple`, several options can be chosen and the list stays open.
 *
 * It has two looks, both drawn with the theme's colours (so they follow the time of day): `toolbar`,
 * a solid button that shows its name and what is chosen (for the menus over the shelf), and `field`,
 * a form field as wide as its column that shows only what is chosen (the name is then the label
 * above it, which the page draws, and is still read out by screen readers).
 */
export function Dropdown({
  label,
  summary,
  options,
  multiple = false,
  variant = "toolbar",
  placeholder = "",
  invalid = false,
  onChoose,
}: {
  /** What the dropdown is for (for example "Genre"). Shown on the button and read by screen readers. */
  label: string;
  /** What is chosen now, in words (for example "Romance" or "2 chosen"). Empty when nothing is. */
  summary: string;
  options: DropdownOption[];
  multiple?: boolean;
  variant?: "toolbar" | "field";
  /** What a `field` shows when nothing is chosen (for example "Choose"). */
  placeholder?: string;
  /** Marks a `field` as wrong (a red border). */
  invalid?: boolean;
  /** Called with the value of the option the person chose. */
  onChoose: (value: string) => void;
}) {
  const field = variant === "field";
  const dropdown = useDropdown(
    options.length,
    (index) => {
      const option = options[index];
      if (option) onChoose(option.value);
    },
    { keepOpen: multiple },
  );

  // A long list scrolls, so the option the arrow keys are on is brought into view.
  useEffect(() => {
    if (dropdown.open) {
      document
        .getElementById(dropdown.optionId(dropdown.activeIndex))
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [dropdown, dropdown.open, dropdown.activeIndex]);

  return (
    <div
      ref={(element) => dropdown.setContainer(element)}
      className={field ? "relative min-w-0 flex-1" : "relative"}
      onKeyDown={dropdown.onKeyDown}
    >
      <button
        ref={(element) => dropdown.setButton(element)}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={dropdown.open}
        aria-controls={dropdown.open ? dropdown.listId : undefined}
        onClick={dropdown.toggle}
        className={`flex min-h-11 items-center gap-2 rounded-card border bg-surface px-3 font-sans text-foreground transition-colors hover:border-foreground focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none ${
          field
            ? `w-full justify-between text-base ${invalid ? "border-danger" : "border-border"}`
            : `text-sm shadow-lg ${summary ? "border-accent" : "border-border"}`
        }`}
      >
        {field ? (
          <>
            <span className="sr-only">{label}: </span>
            <span className={`min-w-0 truncate ${summary ? "" : "text-muted"}`}>
              {summary || placeholder || " "}
            </span>
          </>
        ) : (
          <>
            <span className="text-muted">{label}</span>
            {summary && <span className="font-medium">{summary}</span>}
          </>
        )}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-4 shrink-0 transition-transform duration-(--duration-open) ease-open motion-reduce:transition-none ${
            dropdown.open ? "rotate-180" : ""
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {dropdown.open && (
        <ul
          id={dropdown.listId}
          role="listbox"
          aria-label={label}
          aria-multiselectable={multiple || undefined}
          aria-activedescendant={dropdown.optionId(dropdown.activeIndex)}
          // Focusable, as a list that scrolls must be (the keyboard moves through it).
          tabIndex={0}
          ref={(element) => element?.focus({ preventScroll: true })}
          className={`absolute left-0 top-full z-30 mt-2 flex max-h-72 origin-top-left animate-menu flex-col gap-1 overflow-y-auto rounded-card border border-border bg-surface p-1 shadow-xl outline-none ${field ? "w-full" : "min-w-48"}`}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={dropdown.optionId(index)}
              role="option"
              aria-selected={option.selected}
              onPointerEnter={() => dropdown.setActiveIndex(index)}
              onClick={() => dropdown.choose(index)}
              className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-card px-3 font-sans text-sm text-foreground ${
                index === dropdown.activeIndex ? "bg-background" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex size-5 shrink-0 items-center justify-center ${
                  multiple ? "rounded-spine border border-border" : ""
                } ${option.selected ? "text-accent" : "text-transparent"}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4"
                >
                  <path d="m5 12 5 5 9-10" />
                </svg>
              </span>
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
