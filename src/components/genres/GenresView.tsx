"use client";

import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { NewGenreField } from "@/components/shared/NewGenreField";
import { StateMessage } from "@/components/shared/StateMessage";
import { BackLink } from "@/components/ui/BackLink";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { GenresPageState } from "@/hooks/useGenresPage";
import { GenreRow } from "./GenreRow";

/**
 * What the page of her types shows: the list she chooses from when she gives a book a type. She
 * can add a type, rename any of them, and remove the ones she does not want (a type of the app is
 * only hidden and can come back). It only shows the state and sends events; what they do is in
 * `useGenresPage`.
 */
export function GenresView({ page }: { page: GenresPageState }) {
  const t = useTranslations("GenresPage");

  if (page.loading) {
    return <StateMessage kind="loading">{t("loading")}</StateMessage>;
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <BackLink href="/library">{t("back")}</BackLink>
        <LanguageToggle />
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-4xl font-bold leading-tight text-balance">
          {t("title")}
        </h1>
        <p className="font-sans text-muted">{t("intro")}</p>
      </div>

      {page.canEdit &&
        (page.added.open ? (
          <NewGenreField
            name={page.added.name}
            error={page.added.error}
            onChange={page.added.change}
            onSave={page.added.save}
            onCancel={page.added.cancel}
          />
        ) : (
          <button
            type="button"
            onClick={page.added.start}
            className={`${buttonStyles.primary} self-start`}
          >
            {t("add")}
          </button>
        ))}

      <section aria-labelledby="genres-shown" className="flex flex-col gap-1">
        <h2 id="genres-shown" className="font-serif text-2xl font-bold">
          {t("shown", { count: page.shown.length })}
        </h2>
        <ul className="flex flex-col divide-y divide-border">
          {page.shown.map((option) => (
            <GenreRow
              key={option.id}
              option={option}
              count={page.countOf(option.id)}
              canEdit={page.canEdit}
              editing={page.editing?.id === option.id ? page.editing : null}
              onRename={() => page.startRename(option)}
              onRenameChange={page.changeRename}
              onRenameSave={page.saveRename}
              onRenameCancel={page.cancelRename}
              onResetName={() => page.resetName(option.id)}
              onRemove={() => page.askRemove(option)}
            />
          ))}
        </ul>
      </section>

      {page.hidden.length > 0 && (
        <section
          aria-labelledby="genres-hidden"
          className="flex flex-col gap-1"
        >
          <h2 id="genres-hidden" className="font-serif text-2xl font-bold">
            {t("hidden")}
          </h2>
          <p className="font-sans text-sm text-muted">{t("hiddenHint")}</p>
          <ul className="flex flex-col divide-y divide-border">
            {page.hidden.map((option) => (
              <li
                key={option.id}
                className="flex items-center justify-between gap-3 py-2"
              >
                <span className="font-serif text-lg text-muted">
                  {option.name}
                </span>
                <button
                  type="button"
                  onClick={() => page.restore(option.id)}
                  className={buttonStyles.outline}
                >
                  {t("restoreShort")}
                  <span className="sr-only"> {option.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.removing && (
        <ConfirmDialog
          title={t("removeTitle", { name: page.removing.name })}
          message={t(page.removing.custom ? "removeAskMine" : "removeAsk", {
            count: page.countOf(page.removing.id),
          })}
          cancelLabel={t("removeNo")}
          confirmLabel={t("removeYes")}
          onCancel={page.cancelRemove}
          onConfirm={page.confirmRemove}
        />
      )}
    </main>
  );
}
