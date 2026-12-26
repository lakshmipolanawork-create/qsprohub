"use client";

import { useRef, useState } from "react";
import { describe, Field, FormMessage } from "@/components/field";
import { initialActionState, type ActionState } from "@/lib/action-state";

type Option = { id: string; title: string };

export function EnquiryForm({
  courses,
  services,
  demo,
}: {
  courses: Option[];
  services: Option[];
  demo: boolean;
}) {
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<ActionState>(initialActionState);
  const busy = useRef(false);
  const errors = state.errors ?? {};
  const emailHint = demo ? "Demo: use a made-up address ending in .invalid" : undefined;
  const phoneHint = demo ? "Demo: 00000000 followed by any two digits" : undefined;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setState(initialActionState);
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const [interest, item_id = ""] = String(values.choice ?? "").split(":");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, interest, item_id }),
      });
      const result = await response.json();
      if (response.ok) {
        form.reset();
        setState({ ok: true, message: "Thank you. Your enquiry has been sent." });
      } else {
        setState({ ok: false, message: result.message, errors: result.errors });
      }
    } catch {
      setState({ ok: false, message: "We could not reach the server. Please try again." });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="panel grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor="enquiry-name" error={errors.full_name}>
          <input
            id="enquiry-name"
            name="full_name"
            className="field"
            autoComplete={demo ? "off" : "name"}
            maxLength={120}
            required
            {...describe("enquiry-name", undefined, errors.full_name)}
          />
        </Field>
        <Field label="Interested in" htmlFor="enquiry-choice" error={errors.interest}>
          <select
            id="enquiry-choice"
            name="choice"
            className="field"
            required
            defaultValue=""
            {...describe("enquiry-choice", undefined, errors.interest)}
          >
            <option value="" disabled>
              Choose one
            </option>
            {courses.length > 0 && (
              <optgroup label="Courses">
                {courses.map((course) => (
                  <option key={course.id} value={`course:${course.id}`}>
                    {course.title}
                  </option>
                ))}
              </optgroup>
            )}
            {services.length > 0 && (
              <optgroup label="Services">
                {services.map((service) => (
                  <option key={service.id} value={`service:${service.id}`}>
                    {service.title}
                  </option>
                ))}
              </optgroup>
            )}
            <option value="general">General question</option>
          </select>
        </Field>
        <Field label="Email" htmlFor="enquiry-email" hint={emailHint} error={errors.email}>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            className="field"
            autoComplete={demo ? "off" : "email"}
            maxLength={254}
            placeholder={demo ? "name@example.invalid" : undefined}
            required
            {...describe("enquiry-email", emailHint, errors.email)}
          />
        </Field>
        <Field label="Phone" htmlFor="enquiry-phone" hint={phoneHint} error={errors.phone}>
          <input
            id="enquiry-phone"
            name="phone"
            type="tel"
            className="field"
            autoComplete={demo ? "off" : "tel"}
            maxLength={16}
            placeholder={demo ? "0000000012" : undefined}
            required
            {...describe("enquiry-phone", phoneHint, errors.phone)}
          />
        </Field>
      </div>
      <Field label="Message" htmlFor="enquiry-message" error={errors.message}>
        <textarea
          id="enquiry-message"
          name="message"
          className="field"
          rows={5}
          maxLength={2000}
          required
          {...describe("enquiry-message", undefined, errors.message)}
        />
      </Field>
      <div className="hidden" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <FormMessage ok={state.ok} message={state.message} />
      <button type="submit" className="btn sm:justify-self-start" disabled={pending}>
        {pending ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
