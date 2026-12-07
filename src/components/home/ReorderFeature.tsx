"use client";

import { useTranslations } from "next-intl";
import { useState, type KeyboardEvent } from "react";
import { BookCover } from "@/components/library/BookCover";
import { useGridDrag } from "@/hooks/useGridDrag";
import { demoBooks } from "@/lib/demoBooks";
import { moveItem } from "@/lib/sortBooks";
import { FeatureSection } from "./FeatureSection";

const SAMPLE_BOOKS = [
  demoBooks.find((b) => b.id === "1")!,
  demoBooks.find((b) => b.id === "6")!,
  demoBooks.find((b) => b.id === "5")!,
  demoBooks.find((b) => b.id === "4")!,
];

/**
 * "Put them in your order": four real, draggable covers. Drag one onto another
 * and it takes that place; Alt and the arrows do the same from the keyboard.
 */
export function ReorderFeature() {
  const t = useTranslations("Home.reorder");
  const [books, setBooks] = useState(SAMPLE_BOOKS);
  const move = (id: string, index: number) =>
    setBooks((list) => moveItem(list, id, index));
  const drag = useGridDrag({
    enabled: true,
    ids: books.map((book) => book.id),
    onDrop: move,
  });

  const onKeyDown = (event: KeyboardEvent) => {
    const step =
      event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const id = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-book-id]",
    )?.dataset.bookId;
    if (!event.altKey || step === 0 || !id) return;
    event.preventDefault();
    const at = books.findIndex((book) => book.id === id) + step;
    if (at >= 0 && at < books.length) move(id, at);
  };

  return (
    <FeatureSection
      id="reorder"
      eyebrow={t("eyebrow")}
      title={t("title")}
      text={t("text")}
      flip
    >
      <div className="flex flex-col gap-4">
        <ul
          aria-label={t("label")}
          onKeyDown={onKeyDown}
          className="grid grid-cols-4 gap-3"
        >
          {books.map((book) => (
            <li
              key={book.id}
              data-book-id={book.id}
              tabIndex={0}
              onPointerDown={(event) => drag.start(book.id, event)}
              onDragStart={(event) => event.preventDefault()}
              style={
                drag.drag?.id === book.id
                  ? {
                      transform: `translate(${drag.drag.dx}px, ${drag.drag.dy}px) scale(1.04)`,
                      pointerEvents: "none",
                    }
                  : undefined
              }
              className={`flex cursor-grab touch-manipulation select-none flex-col gap-2 rounded-card focus-visible:ring-2 focus-visible:ring-accent ${
                drag.drag?.id === book.id
                  ? "relative z-20 opacity-90 shadow-xl"
                  : drag.drag?.overId === book.id
                    ? "ring-2 ring-accent"
                    : ""
              }`}
            >
              <BookCover book={book} small />
              <span className="font-serif text-sm font-bold leading-tight">
                {book.title}
              </span>
            </li>
          ))}
        </ul>
        <p className="font-sans text-sm text-muted">{t("hint")}</p>
      </div>
    </FeatureSection>
  );
}
