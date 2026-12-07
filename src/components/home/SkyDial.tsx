import { useTranslations } from "next-intl";

/** Where the sun or the moon is on its arc, for a minute of the day: 0 at the left end, 1 at the right. */
function pathAt(minutes: number): { t: number; day: boolean } {
  const hours = (((minutes / 60) % 24) + 24) % 24;
  const day = hours >= 6 && hours < 18;
  return { t: ((hours - 6 + 24) % 12) / 12, day };
}

/**
 * The sky as a small picture: an arc over a horizon, and the sun (by day) or
 * the moon (at night) at the place it has reached. It glides when the hour changes.
 */
export function SkyDial({ minutes }: { minutes: number }) {
  const t = useTranslations("Home.sky");
  const { t: along, day } = pathAt(minutes);
  // The body sits on a half circle of radius 100 around (120, 110).
  const x = 120 - 100 * Math.cos(Math.PI * along);
  const y = 110 - 100 * Math.sin(Math.PI * along);
  const hh = String(Math.floor(minutes / 60) % 24).padStart(2, "0");
  const mm = String(Math.floor(minutes % 60)).padStart(2, "0");

  return (
    <figure className="flex flex-col items-center gap-2">
      <svg
        viewBox="0 0 240 130"
        role="img"
        aria-label={t("dial")}
        className="w-full max-w-sm"
      >
        <path
          d="M20 110 A100 100 0 0 1 220 110"
          fill="none"
          className="stroke-muted"
          strokeWidth="2"
          strokeDasharray="4 6"
        />
        <line
          x1="8"
          y1="110"
          x2="232"
          y2="110"
          className="stroke-wood"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g
          style={{ transform: `translate(${x}px, ${y}px)` }}
          className="transition-transform duration-1000 ease-open motion-reduce:transition-none"
        >
          {/* The sun is gold; the moon is pale, with a bite taken out. */}
          <circle r="11" className={day ? "fill-foil" : "fill-spine-cream"} />
          {!day && <circle cx="5" cy="-3" r="9" className="fill-background" />}
        </g>
      </svg>
      <figcaption className="font-sans text-sm tabular-nums text-muted">
        {hh}:{mm}
      </figcaption>
    </figure>
  );
}
