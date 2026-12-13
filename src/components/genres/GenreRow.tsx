"use client";

import { useTranslations } from "next-intl";
import { NewGenreField } from "@/components/shared/NewGenreField";
import { buttonStyles } from "@/components/ui/buttonStyles";
import type { NewGenreError } from "@/hooks/useNewGenre";
import type { GenreOption } from "@/lib/genreCatalog";

/**
 * One type of her list: its name, how many books have it, and what she can do with it (rename,
 * give back the original name, remove). While she renames it, the row is the name field.
 */
export function GenreRow({
  option,
  count,
  canEdit,
  editing,
  onRename,
  onRenameChange,
  onRenameSave,
  onRenameCancel,
  onResetName,
  onRemove,
}: {
  option: GenreOption;
  count: number;
  canEdit: boolean;
  /** The name being typed, while she renames this type. */
  editing: { name: string; error: NewGenreError | null } | null;
  onRename: () => void;
  onRenameChange: (name: string) => void;
  onRenameSave: () => void;
  onRenameCancel: () => void;
  onResetName: () => void;
  onRemove: () => void;
}) {
  const t = useTranslations("GenresPage");

  if (editing) {
    return (
      <li className="py-3">
        <NewGenreField
          name={editing.name}
          error={editing.error}
          onChange={onRenameChange}
          onSave={onRenameSave}
          onCancel={onRenameCancel}
          saveLabel={t("save")}
          label={t("renameLabel", { name: option.name })}
        />
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-serif text-lg leading-tight">{option.name}</span>
        <span className="font-sans text-sm text-muted">
          {t("books", { count })}
          {option.custom && ` · ${t("mine")}`}
        </span>
      </div>
      {canEdit && (
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={onRename}
            className={`${buttonStyles.quiet} px-3`}
          >
            {t("renameShort")}
            <span className="sr-only"> {option.name}</span>
          </button>
          {option.renamed && (
            <button
              type="button"
              onClick={onResetName}
              className={`${buttonStyles.quiet} px-3`}
            >
              {t("resetNameShort")}
              <span className="sr-only"> {option.name}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRemove}
            className={`${buttonStyles.quiet} px-3 hover:text-danger`}
          >
            {t("removeShort")}
            <span className="sr-only"> {option.name}</span>
          </button>
        </div>
      )}
    </li>
  );
}
