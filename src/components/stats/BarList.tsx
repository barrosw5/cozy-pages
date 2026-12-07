/**
 * A list of horizontal bars, one row per item: its name, a bar as long as its
 * value, and the value written at the end (so no bar needs a legend or a guess).
 * One colour, because the bars are one kind of thing. It is a list, so a screen reader reads it as one.
 */
export function BarList({
  label,
  items,
}: {
  /** What the list shows (read by screen readers). */
  label: string;
  items: { key: string; label: string; value: number }[];
}) {
  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <ul aria-label={label} className="flex flex-col gap-2">
      {items.map((item) => (
        <li
          key={item.key}
          className="grid grid-cols-[minmax(6rem,10rem)_1fr_auto] items-center gap-3 font-sans text-sm"
        >
          <span className="truncate">{item.label}</span>
          <span aria-hidden="true" className="h-3 rounded-spine bg-border/50">
            <span
              className="block h-3 origin-left animate-grow-x rounded-r-card rounded-l-spine bg-accent"
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </span>
          <span className="min-w-6 text-right font-medium">{item.value}</span>
        </li>
      ))}
    </ul>
  );
}
