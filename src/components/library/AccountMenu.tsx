"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useDisclosure } from "@/hooks/useDisclosure";

/**
 * The account button in the top right corner of the library: a round button with
 * the initial of her name that opens a small menu (language, import and backup,
 * the product page, sign out). The items are given as children.
 */
export function AccountMenu({
  name,
  children,
}: {
  /** Her name or e-mail, for the initial on the button. Without it a person icon shows. */
  name?: string | null;
  children: ReactNode;
}) {
  const t = useTranslations("Library");
  const disclosure = useDisclosure();
  const initial = name?.trim().charAt(0).toLocaleUpperCase();

  return (
    <div
      ref={(element) => disclosure.setContainer(element)}
      className="relative"
    >
      <button
        ref={(element) => disclosure.setButton(element)}
        type="button"
        aria-expanded={disclosure.open}
        aria-haspopup="true"
        aria-label={t("account.label")}
        onClick={disclosure.toggle}
        className="flex size-11 items-center justify-center rounded-full border border-border bg-surface font-serif text-lg font-bold text-foreground shadow-lg transition-colors hover:border-foreground focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
      >
        {initial ? (
          <span aria-hidden="true">{initial}</span>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5 fill-none stroke-current"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5" />
          </svg>
        )}
      </button>
      {disclosure.open && (
        // A click on an item (a link, or a button) closes the menu; the language switch keeps it open while it slides.
        <div
          onClick={(event) => {
            const target = event.target as HTMLElement;
            // The language switch slides before the page changes, so it keeps the menu open (`data-keep-open`).
            if (
              target.closest("a,button") &&
              !target.closest("[data-keep-open]")
            )
              disclosure.close();
          }}
          className="absolute right-0 top-full z-30 mt-2 flex min-w-60 origin-top-right animate-menu flex-col gap-1 rounded-card border border-border bg-surface p-1 shadow-xl"
        >
          {children}
        </div>
      )}
    </div>
  );
}
