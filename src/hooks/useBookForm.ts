"use client";

import { useState, type FormEvent } from "react";
import {
  fillEmpty,
  parseBookForm,
  type BookFormField,
  type BookFormValues,
} from "@/lib/bookForm";
import type { BookPatch } from "@/lib/books";

/**
 * The state of the book form: what is typed, which fields are wrong, and
 * sending it. Errors show only after she tries to save, and a field's error
 * goes away as soon as she edits that field.
 *
 * @param initial - The values the form starts with.
 * @param onSave - Called with the checked data when she saves and everything is valid.
 */
export function useBookForm(
  initial: BookFormValues,
  onSave: (value: BookPatch) => void,
): {
  values: BookFormValues;
  errors: Partial<Record<BookFormField, true>>;
  change: (field: BookFormField, value: string) => void;
  /** Replaces everything in the form (for the book she chose from a list: nothing of what was there stays). */
  replace: (values: BookFormValues) => void;
  /** Fills the empty fields with what a lookup found; whatever she typed stays. */
  fillEmpty: (found: Partial<BookFormValues>) => void;
  submit: (event: FormEvent) => void;
} {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<BookFormField, true>>>(
    {},
  );

  return {
    values,
    errors,
    change: (field, value) => {
      setValues((current) => ({ ...current, [field]: value }));
      setErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    },
    replace: (next) => {
      setValues(next);
      setErrors({});
    },
    fillEmpty: (found) => setValues((current) => fillEmpty(current, found)),
    submit: (event) => {
      event.preventDefault();
      const result = parseBookForm(values);
      if (result.ok) {
        setErrors({});
        onSave(result.value);
      } else {
        setErrors(result.errors);
      }
    },
  };
}

/** The form state that `useBookForm` gives, as a type, for components that only show it. */
export type BookFormState = ReturnType<typeof useBookForm>;
