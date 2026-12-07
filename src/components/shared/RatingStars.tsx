import { useTranslations } from "next-intl";

/**
 * Her rating as five stars, read-only. The stars are decoration; the rating
 * is read out in words. A book she has not rated shows nothing.
 */
export function RatingStars({ rating }: { rating: number | undefined }) {
  const t = useTranslations("Library");
  if (rating === undefined) return null;

  return (
    <p
      role="img"
      aria-label={t("ratingValue", { rating })}
      className="flex gap-0.5 text-lg leading-none text-accent"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} aria-hidden="true">
          {star <= rating ? "★" : "☆"}
        </span>
      ))}
    </p>
  );
}
