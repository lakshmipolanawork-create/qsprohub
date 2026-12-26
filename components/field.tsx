import type { ReactNode } from "react";

/** Label, optional hint and error message around one form control. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  wide = false,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 ${wide ? "col-span-full" : ""}`}>
      <label htmlFor={htmlFor} className="mb-1 block font-semibold">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${htmlFor}-hint`} className="mt-1 text-sm text-navy-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-1 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Links a control to its hint and error for screen readers. */
export function describe(id: string, hint?: string, error?: string) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return { "aria-describedby": ids || undefined, "aria-invalid": error ? true : undefined };
}

export function FormMessage({ ok, message }: { ok: boolean; message: string }) {
  return (
    <div aria-live="polite" className="col-span-full">
      {message && (
        <p
          className={`rounded-xl border px-4 py-2.5 font-semibold ${
            ok ? "border-success bg-success-pale text-success" : "border-danger bg-danger-pale text-danger"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
