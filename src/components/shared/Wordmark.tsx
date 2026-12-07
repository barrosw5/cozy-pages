import Image from "next/image";
import { useTranslations } from "next-intl";

/**
 * The logo: the drawing of books and a plant on a shelf, on a small cream tile (so its dark outline reads on
 * the dark night colours too), and the name in Lora. The drawing is decoration; the name is the text.
 */
export function Wordmark({
  nameClassName = "",
  size = "regular",
}: {
  /** Classes for the name, for example to hide it on a narrow screen (it stays for screen readers with `max-sm:sr-only`). */
  nameClassName?: string;
  /** `small` for a corner over the shelf, where there is little room. */
  size?: "regular" | "small";
}) {
  const t = useTranslations("Library");
  const small = size === "small";

  return (
    <span className={`flex items-center ${small ? "gap-2" : "gap-3"}`}>
      <span
        aria-hidden="true"
        className={`flex shrink-0 rounded-card bg-spine-cream ${small ? "p-1" : "p-1.5"}`}
      >
        <Image
          src="/logo.png"
          alt=""
          width={696}
          height={625}
          // The picture is 56 px tall (40 px when small), in a tile a little bigger.
          sizes="64px"
          className={small ? "h-10 w-auto" : "h-14 w-auto"}
        />
      </span>
      <span
        className={`font-serif font-bold leading-none ${small ? "text-xl" : "text-2xl"} ${nameClassName}`}
      >
        {t("name")}
      </span>
    </span>
  );
}
