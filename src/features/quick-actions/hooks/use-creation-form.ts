"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { z } from "zod";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

type FormSchema = z.ZodType<object, Record<string, unknown>>;
type Input<S extends FormSchema> = z.input<S>;
type StringKeys<T> = {
  [K in keyof T]: T[K] extends string ? K : never;
}[keyof T] &
  string;

class SubmitFailure extends Error {
  constructor(
    message: string,
    readonly fieldErrors: Record<string, string>,
  ) {
    super(message);
  }
}

export interface UseCreationFormOptions<S extends FormSchema> {
  schema: S;
  defaults: Input<S> | (() => Input<S>);
  submit: (values: z.output<S>) => Promise<ActionResult<unknown>>;
  /** Query roots invalidated after a successful save. */
  invalidate?: readonly string[];
  successMessage: string;
  successDescription?: string;
  onSuccess: () => void;
}

/**
 * One submission pipeline for every creation flow: client validation with the
 * same Zod schema the server re-checks, duplicate-submit protection, input
 * preserved on failure, query invalidation and calm success feedback.
 */
export function useCreationForm<S extends FormSchema>({
  schema,
  defaults,
  submit,
  invalidate = [],
  successMessage,
  successDescription,
  onSuccess,
}: UseCreationFormOptions<S>) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [values, setValues] = React.useState<Input<S>>(defaults);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [serverError, setServerError] = React.useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (parsed: z.output<S>) => {
      const result = await submit(parsed);
      if (!result.ok) {
        throw new SubmitFailure(
          result.error ?? "We couldn't save this. Please try again.",
          result.fieldErrors ?? {},
        );
      }
      return result;
    },
    onSuccess: async () => {
      await Promise.all(
        invalidate.map((root) =>
          queryClient.invalidateQueries({ queryKey: [root] }),
        ),
      );
      toast.success(successMessage, { description: successDescription });
      router.refresh();
      onSuccess();
    },
    onError: (error: unknown) => {
      if (error instanceof SubmitFailure) {
        setErrors(error.fieldErrors);
        if (Object.keys(error.fieldErrors).length > 0) focusFirstInvalid();
        setServerError(
          Object.keys(error.fieldErrors).length > 0 && !error.message
            ? "Please review the highlighted fields."
            : error.message,
        );
      } else {
        setServerError("Something went wrong. Your input is still here — try again.");
      }
    },
  });

  function focusFirstInvalid() {
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>('form [aria-invalid="true"]')
        ?.focus();
    });
  }

  function setValue<K extends keyof Input<S>>(key: K, value: Input<S>[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (typeof key === "string" && errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function patch(partial: Partial<Input<S>>) {
    setValues((prev) => ({ ...prev, ...partial }));
  }

  function onInput(key: StringKeys<Input<S>>) {
    return (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => setValue(key, event.target.value as Input<S>[typeof key]);
  }

  function onSelect(key: StringKeys<Input<S>>) {
    return (value: string) => setValue(key, value as Input<S>[typeof key]);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    setServerError(null);

    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      focusFirstInvalid();
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data as z.output<S>);
  }

  return {
    values,
    setValues,
    setValue,
    patch,
    onInput,
    onSelect,
    errors,
    serverError,
    isPending: mutation.isPending,
    handleSubmit,
  };
}
