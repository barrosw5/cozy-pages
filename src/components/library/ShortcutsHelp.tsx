"use client";

import { useTranslations } from "next-intl";
import { Modal } from "@/components/ui/Modal";
import { SHORTCUTS } from "@/lib/shortcuts";

/**
 * The list of the keyboard shortcuts, in a sheet: each key and what it does. It only shows;
 * the page decides when it is open.
 */
export function ShortcutsHelp({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Library.shortcuts");

  return (
    <Modal title={t("title")} onClose={onClose}>
      <dl className="flex flex-col gap-2">
        {SHORTCUTS.map(({ key, action }) => (
          <div
            key={action}
            className="flex items-center justify-between gap-4 rounded-card border border-border bg-surface px-3 py-2"
          >
            <dt className="font-serif">{t(action)}</dt>
            <dd>
              <kbd className="inline-flex min-w-8 justify-center rounded-card border border-border bg-background px-2 py-1 font-mono text-sm">
                {key}
              </kbd>
            </dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
