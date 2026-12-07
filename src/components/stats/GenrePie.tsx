import { useTranslations } from "next-intl";
import { isGenre } from "@/lib/genres";
import { pieSlices } from "@/lib/pie";
import type { GenreShare } from "@/lib/stats";

/** The colours of the slices, from the book spine colours (they look the same by day and by night). Full class names, so Tailwind sees them. */
const SLICES = [
  { fill: "fill-spine-forest", swatch: "bg-spine-forest" },
  { fill: "fill-spine-terracotta", swatch: "bg-spine-terracotta" },
  { fill: "fill-spine-teal", swatch: "bg-spine-teal" },
  { fill: "fill-spine-mustard", swatch: "bg-spine-mustard" },
  { fill: "fill-spine-navy", swatch: "bg-spine-navy" },
  { fill: "fill-spine-sage", swatch: "bg-spine-sage" },
] as const;

/**
 * How her readings split between genres, as a pie with a list beside it that names every
 * slice and gives its number (the colours alone never say which genre is which). The
 * smallest genres are together in "Others".
 */
export function GenrePie({
  genres,
  others,
}: {
  genres: GenreShare[];
  /** How many readings are in the genres left out. */
  others: number;
}) {
  const t = useTranslations("Stats");
  const names = useTranslations("Genres");
  const rows = [
    ...genres.map(({ genre, count }) => ({
      key: genre,
      label: isGenre(genre) ? names(genre) : genre,
      count,
    })),
    ...(others > 0
      ? [{ key: "others", label: t("others"), count: others }]
      : []),
  ];
  const slices = pieSlices(
    rows.map((row) => row.count),
    50,
  );

  return (
    <section aria-labelledby="stats-genres" className="flex flex-col gap-3">
      <h2 id="stats-genres" className="font-serif text-2xl font-bold">
        {t("genres")}
      </h2>
      {rows.length === 0 ? (
        <p className="font-serif italic text-muted">{t("noGenres")}</p>
      ) : (
        <div className="flex items-center gap-6">
          <svg
            aria-hidden="true"
            viewBox="-52 -52 104 104"
            className="size-32 shrink-0"
          >
            {slices.map((slice, index) => (
              <path
                key={rows[index]!.key}
                d={slice.path}
                strokeWidth="1.5"
                className={`stroke-surface ${SLICES[index % SLICES.length]!.fill}`}
              />
            ))}
          </svg>
          <ul className="flex min-w-0 flex-col gap-1 font-sans text-sm">
            {rows.map((row, index) => (
              <li key={row.key} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`size-3 shrink-0 rounded-spine ${SLICES[index % SLICES.length]!.swatch}`}
                />
                <span className="min-w-0 flex-1 truncate">{row.label}</span>
                <span className="text-muted">{row.count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
