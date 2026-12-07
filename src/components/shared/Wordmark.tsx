import { useTranslations } from "next-intl";

/**
 * The logo: a few books standing on a shelf (one leaning, like the ones in
 * the 3D library) and the name in Lora. The books are decoration; the name is the text.
 */
export function Wordmark({
  nameClassName = "",
}: {
  /** Classes for the name, for example to hide it on a narrow screen (it stays for screen readers with `max-sm:sr-only`). */
  nameClassName?: string;
}) {
  const t = useTranslations("Library");

  return (
    <span className="flex items-end gap-2">
      <span
        aria-hidden="true"
        className="flex items-end gap-0.5 border-b-2 border-wood pb-0"
      >
        <span className="h-5 w-1.5 rounded-spine bg-spine-forest" />
        <span className="h-6 w-2 rounded-spine bg-spine-terracotta" />
        <span className="h-4 w-1.5 rounded-spine bg-spine-mustard" />
        <span className="ml-0.5 h-5 w-1.5 origin-bottom-left rotate-12 rounded-spine bg-spine-teal" />
      </span>
      <span
        className={`font-serif text-xl font-bold leading-none ${nameClassName}`}
      >
        {t("name")}
      </span>
    </span>
  );
}
