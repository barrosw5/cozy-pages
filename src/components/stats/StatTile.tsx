/** One number with its name: a headline figure of the statistics. */
export function StatTile({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  /** A small line under the number (for example, what is missing from it). */
  note?: string;
}) {
  return (
    <div className="flex flex-col rounded-card border border-border bg-surface p-3">
      <dt className="font-sans text-xs text-muted">{label}</dt>
      <dd className="font-serif text-3xl font-bold leading-tight">{value}</dd>
      {note && <dd className="font-sans text-xs text-muted">{note}</dd>}
    </div>
  );
}
