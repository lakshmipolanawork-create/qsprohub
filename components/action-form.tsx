"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { describe, Field, FormMessage } from "@/components/field";
import { initialActionState, type ActionState } from "@/lib/action-state";

export type FieldSpec = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "password" | "textarea" | "select" | "checkbox";
  hint?: string;
  defaultValue?: string;
  defaultChecked?: boolean;
  required?: boolean;
  maxLength?: number;
  inputMode?: "decimal";
  autoComplete?: string;
  options?: { value: string; label: string }[];
};

/** One small form renderer for every simple login and dashboard form. */
export function ActionForm({
  idPrefix,
  action,
  fields,
  hidden = {},
  submitLabel,
  resetOnSuccess = false,
  twoColumns = false,
}: {
  idPrefix: string;
  action: (previous: ActionState, form: FormData) => Promise<ActionState>;
  fields: FieldSpec[];
  hidden?: Record<string, string>;
  submitLabel: string;
  resetOnSuccess?: boolean;
  /** Pairs short fields side by side from tablet width up. */
  twoColumns?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  useEffect(() => {
    if (state.errors) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={dispatch}
      onSubmit={(event) => {
        // Submitting this way keeps what was typed when there is an error.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
      className={`grid items-start gap-4 ${twoColumns ? "sm:grid-cols-2" : ""}`}
    >
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {fields.map((field) => {
        const id = `${idPrefix}-${field.name}`;
        const error = state.errors?.[field.name];
        if (field.type === "checkbox") {
          return (
            <label key={field.name} htmlFor={id} className="col-span-full flex min-h-11 items-center gap-3 font-semibold">
              <input
                id={id}
                name={field.name}
                type="checkbox"
                defaultChecked={field.defaultChecked}
                className="size-5 accent-navy"
              />
              {field.label}
            </label>
          );
        }
        const shared = {
          id,
          name: field.name,
          defaultValue: field.defaultValue,
          required: field.required,
          className: "field",
          ...describe(id, field.hint, error),
        };
        return (
          <Field
            key={field.name}
            label={field.label}
            htmlFor={id}
            hint={field.hint}
            error={error}
            wide={field.type === "textarea"}
          >
            {field.type === "select" ? (
              <select {...shared}>
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : field.type === "textarea" ? (
              <textarea {...shared} rows={4} maxLength={field.maxLength} />
            ) : (
              <input
                {...shared}
                type={field.type ?? "text"}
                maxLength={field.maxLength}
                inputMode={field.inputMode}
                autoComplete={field.autoComplete ?? "off"}
              />
            )}
          </Field>
        );
      })}
      <FormMessage ok={state.ok} message={pending ? "" : state.message} />
      <button type="submit" className="btn col-span-full sm:justify-self-start" disabled={pending}>
        {pending ? "Please wait…" : submitLabel}
      </button>
    </form>
  );
}
