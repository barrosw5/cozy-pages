"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { useSkyPreview } from "@/hooks/useSky";
import { FeatureSection } from "./FeatureSection";
import { SkyDial } from "./SkyDial";

/** The hours a visitor can try, in minutes since midnight. "now" follows their own clock. */
const HOURS = [
  { key: "now", minutes: null },
  { key: "morning", minutes: 8 * 60 },
  { key: "afternoon", minutes: 14 * 60 },
  { key: "evening", minutes: 19 * 60 },
  { key: "night", minutes: 23 * 60 },
] as const;

/**
 * "A room that follows your clock": buttons that really change the hour of the
 * whole page (the colours, and the light on the 3D shelf), and a picture of the
 * sun or the moon on its way across the sky. Leaving the page goes back to the real time.
 */
export function SkyFeature() {
  const t = useTranslations("Home.sky");
  const { minutes, preview } = useSkyPreview();
  const [choice, setChoice] = useState<(typeof HOURS)[number]["key"]>("now");
  const name = useId();

  useEffect(() => () => preview(null), [preview]);

  return (
    <FeatureSection
      id="sky"
      eyebrow={t("eyebrow")}
      title={t("title")}
      text={t("text")}
      flip
    >
      <div className="flex flex-col gap-6">
        <SkyDial minutes={minutes ?? 12 * 60} />
        <div
          role="radiogroup"
          aria-label={t("label")}
          className="flex flex-wrap justify-center gap-2"
        >
          {HOURS.map((hour) => (
            <label
              key={hour.key}
              className="flex min-h-11 items-center rounded-card border border-border px-4 font-sans text-sm hover:border-foreground has-checked:border-accent has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent"
            >
              <input
                type="radio"
                name={name}
                checked={choice === hour.key}
                onChange={() => {
                  setChoice(hour.key);
                  preview(hour.minutes);
                }}
                className="sr-only"
              />
              {t(hour.key)}
            </label>
          ))}
        </div>
      </div>
    </FeatureSection>
  );
}
