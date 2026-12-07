import { useTranslations } from "next-intl";
import { bookStatusSchema, type BookStatus } from "@/lib/books";

/**
 * The four statuses (wishlist, owned, reading, read) as a row of choices, one
 * of them chosen. It is a radio group, so the keyboard and screen readers work
 * as they should; the chosen one is filled with the accent.
 */
export function StatusChips({
  name,
  value,
  label,
  onChange,
}: {
  /** The radio group's name: unique on the page. */
  name: string;
  value: BookStatus;
  /** What the group is for, read by screen readers. */
  label: string;
  onChange: (status: BookStatus) => void;
}) {
  const t = useTranslations("Library");

  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {bookStatusSchema.options.map((status) => (
        <label
          key={status}
          className="flex min-h-11 items-center rounded-card border border-border px-3 font-sans text-sm transition-colors duration-(--duration-open) hover:border-foreground has-checked:border-accent has-checked:animate-select has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent motion-reduce:transition-none"
        >
          <input
            type="radio"
            name={name}
            value={status}
            checked={value === status}
            onChange={() => onChange(status)}
            className="sr-only"
          />
          {t(`status.${status}`)}
        </label>
      ))}
    </div>
  );
}
