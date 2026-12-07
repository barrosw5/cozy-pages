"use client";

import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { useShare } from "@/hooks/useShare";
import { getPathname } from "@/i18n/navigation";
import { ShareLinkPanel } from "./ShareLinkPanel";

/** What is in the dialog: it reads the share only while the dialog is open. */
function ShareDialogContent() {
  const t = useTranslations("Share");
  const locale = useLocale();
  const { view, start, stop } = useShare();
  const url = view.share
    ? `${window.location.origin}${getPathname({ href: `/w/${view.share.id}`, locale })}`
    : null;

  return (
    <>
      <p className="font-serif text-muted">{t("intro")}</p>
      <ShareLinkPanel
        view={view}
        url={url}
        onStart={() => void start()}
        onStop={() => void stop()}
      />
    </>
  );
}

/**
 * A button with a paper plane that opens a dialog to share the wishlist: the
 * link to send, and the way to stop sharing. The button is named "Share the
 * wishlist" (the plane is decoration).
 */
export function ShareWishlistButton() {
  const t = useTranslations("Share");
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("button")}
        title={t("button")}
        className={`${buttonStyles.outline} px-3`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 fill-none stroke-current"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3Z" />
        </svg>
      </button>
      {open && (
        <Modal title={t("title")} onClose={() => setOpen(false)}>
          <ShareDialogContent />
        </Modal>
      )}
    </>
  );
}
