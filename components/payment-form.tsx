"use client";

import { useEffect, useRef, useState } from "react";
import { recordPayment } from "@/app/dashboard/actions";
import { describe, Field, FormMessage } from "@/components/field";
import { initialActionState } from "@/lib/action-state";
import { formatPaise, parseRupees } from "@/lib/money";
import { PAYMENT_METHODS } from "@/lib/validations";

const blank = { amount: "", method: "cash", reference: "" };

/**
 * Dummy payment entry: type, review, confirm. One request ID is kept for the
 * whole attempt, so retrying after a lost connection cannot record it twice.
 */
export function PaymentForm({
  enrollmentId,
  balancePaise,
  studentName,
}: {
  enrollmentId: string;
  balancePaise: number;
  studentName: string;
}) {
  const requestId = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const reviewRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState(blank);
  const [reviewing, setReviewing] = useState(false);
  const [pending, setPending] = useState(false);
  const [state, setState] = useState(initialActionState);

  const id = `pay-${enrollmentId}`;
  const amountPaise = parseRupees(values.amount);
  const locked = reviewing || pending;
  const set = (key: keyof typeof blank) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    setState(initialActionState);
  };

  useEffect(() => {
    if (state.errors) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  // Focus the question, not the button: a second Enter must never save a payment.
  useEffect(() => {
    if (reviewing) reviewRef.current?.focus();
  }, [reviewing]);

  function review(event: React.FormEvent) {
    event.preventDefault();
    if (amountPaise === null || amountPaise < 1) {
      setState({
        ok: false,
        message: "",
        errors: { amount: "Enter an amount above zero, without commas, like 2000 or 2000.50." },
      });
      return;
    }
    if (amountPaise > balancePaise) {
      setState({
        ok: false,
        message: "",
        errors: { amount: `The remaining balance is ${formatPaise(balancePaise)}.` },
      });
      return;
    }
    requestId.current ??= crypto.randomUUID();
    setState(initialActionState);
    setReviewing(true);
  }

  async function confirm() {
    if (pending || !requestId.current) return;
    setPending(true);
    const form = new FormData();
    form.set("enrollment_id", enrollmentId);
    form.set("request_id", requestId.current);
    Object.entries(values).forEach(([key, value]) => form.set(key, value));
    try {
      const result = await recordPayment(form);
      setState(result);
      if (result.ok) {
        requestId.current = null;
        setValues(blank);
      }
      // Stay on the review step only when the same entry should be retried.
      if (!result.uncertain) setReviewing(false);
    } catch {
      setState({
        ok: false,
        uncertain: true,
        message: "We could not confirm whether this was saved. Retry: it will not be recorded twice.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={review} className="grid gap-4">
      <p className="text-sm text-navy-soft">
        This only saves a dummy payment record. No money is taken and no payment gateway is used.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Amount (₹)" htmlFor={`${id}-amount`} error={state.errors?.amount}>
          <input
            id={`${id}-amount`}
            className="field"
            inputMode="decimal"
            autoComplete="off"
            required
            value={values.amount}
            onChange={set("amount")}
            disabled={locked}
            {...describe(`${id}-amount`, undefined, state.errors?.amount)}
          />
        </Field>
        <Field label="Method" htmlFor={`${id}-method`} error={state.errors?.method}>
          <select
            id={`${id}-method`}
            className="field"
            value={values.method}
            onChange={set("method")}
            disabled={locked}
          >
            {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Reference (optional)" htmlFor={`${id}-reference`} error={state.errors?.reference}>
          <input
            id={`${id}-reference`}
            className="field"
            maxLength={120}
            autoComplete="off"
            value={values.reference}
            onChange={set("reference")}
            disabled={locked}
            {...describe(`${id}-reference`, undefined, state.errors?.reference)}
          />
        </Field>
      </div>
      <FormMessage ok={state.ok} message={state.message} />
      {reviewing ? (
        <div ref={reviewRef} tabIndex={-1} className="rounded-2xl border border-navy bg-glacier-pale p-5">
          <p className="font-semibold">
            Record {formatPaise(amountPaise ?? 0)} for {studentName}?
          </p>
          <p className="mt-1 text-sm">Saved payments cannot be edited or deleted.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={confirm} disabled={pending}>
              {pending ? "Saving…" : state.uncertain ? "Retry" : "Record payment"}
            </button>
            {!state.uncertain && (
              <button
                type="button"
                className="btn-quiet"
                onClick={() => setReviewing(false)}
                disabled={pending}
              >
                Change details
              </button>
            )}
          </div>
        </div>
      ) : (
        <button type="submit" className="btn sm:justify-self-start">
          Review payment
        </button>
      )}
    </form>
  );
}
