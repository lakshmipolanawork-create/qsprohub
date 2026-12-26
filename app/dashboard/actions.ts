"use server";

import { revalidatePath } from "next/cache";
import type { ActionState } from "@/lib/action-state";
import { getActiveProfile } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";
import { parseRupees } from "@/lib/money";
import { createUserClient } from "@/lib/supabase/server";
import {
  checkEmail,
  checkPhone,
  checkText,
  ENQUIRY_STATUSES,
  isKeyOf,
  isSlug,
  isUuid,
  PAYMENT_METHODS,
} from "@/lib/validations";

// Every action re-checks the signed-in user. The database then enforces the
// same rules again through row-level security, using that user's own session.

const denied: ActionState = {
  ok: false,
  message: "You do not have permission to do this. Try signing in again.",
};
const invalid = (errors: Record<string, string>): ActionState => ({
  ok: false,
  message: "Please check the highlighted fields.",
  errors,
});

function read(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** Keeps only the fields that have a problem. */
function collect(checks: Record<string, string | null>) {
  return Object.fromEntries(
    Object.entries(checks).filter((entry): entry is [string, string] => entry[1] !== null),
  );
}

function failed(action: string, error: { code?: string }): ActionState {
  if (error.code === "42501") return denied;
  console.error(`${action} failed. Database code:`, error.code || "unreachable");
  return { ok: false, message: "We could not save this. Please try again." };
}

function saved(message: string): ActionState {
  revalidatePath("/", "layout");
  return { ok: true, message };
}

export async function saveCourse(_previous: ActionState, form: FormData): Promise<ActionState> {
  const profile = await getActiveProfile();
  if (profile?.role !== "owner") return denied;

  const id = read(form, "id");
  const title = read(form, "title");
  const slug = read(form, "slug");
  const description = read(form, "description");
  const duration = read(form, "duration");
  const syllabus = read(form, "syllabus");
  const priceText = read(form, "price");
  const price = priceText ? parseRupees(priceText) : null;

  const errors = collect({
    title: checkText("Title", title, 160),
    slug: isSlug(slug) ? null : "Use small letters, numbers and single hyphens, like quantity-surveying.",
    description: checkText("Description", description, 4000),
    duration: duration.length > 120 ? "Duration must be 120 characters or fewer." : null,
    syllabus: syllabus.length > 15000 ? "Syllabus must be 15,000 characters or fewer." : null,
    price:
      priceText && price === null
        ? "Enter rupees without commas, up to 1 crore, like 10000 or 10000.50."
        : null,
  });
  if (Object.keys(errors).length) return invalid(errors);
  if (id && !isUuid(id)) return denied;

  const values = {
    title,
    slug,
    description,
    duration: duration || null,
    syllabus: syllabus || null,
    price_paise: price,
    is_published: form.get("is_published") === "on",
  };
  const supabase = await createUserClient();
  const { data, error } = id
    ? await supabase.from("courses").update(values).eq("id", id).select("id")
    : await supabase.from("courses").insert(values).select("id");
  if (error?.code === "23505") return invalid({ slug: "Another course already uses this web name." });
  if (error) return failed("Save course", error);
  if (!data?.length) return denied;
  return saved(id ? "Course updated." : "Course added.");
}

export async function saveStudent(_previous: ActionState, form: FormData): Promise<ActionState> {
  const profile = await getActiveProfile();
  if (!profile) return denied;

  const id = read(form, "id");
  const full_name = read(form, "full_name");
  const email = read(form, "email").toLowerCase();
  const phone = read(form, "phone");
  // Staff always keep their own students; only the owner's choice is read.
  const assigned = profile.role === "owner" ? read(form, "assigned_staff_id") : profile.id;

  const demo = isDemoMode();
  const errors = collect({
    full_name: checkText("Name", full_name, 120),
    email: checkEmail(email, demo),
    phone: phone ? checkPhone(phone, demo) : null,
    assigned_staff_id: assigned && !isUuid(assigned) ? "Choose a staff member from the list." : null,
  });
  if (Object.keys(errors).length) return invalid(errors);
  if (id && !isUuid(id)) return denied;

  const values = { full_name, email, phone: phone || null, assigned_staff_id: assigned || null };
  const supabase = await createUserClient();
  const { data, error } = id
    ? await supabase.from("students").update(values).eq("id", id).select("id")
    : await supabase.from("students").insert(values).select("id");
  if (error?.code === "23505") return invalid({ email: "A student with this email already exists." });
  if (error?.message === "Assign an active staff member") {
    return invalid({ assigned_staff_id: "Choose an active staff member." });
  }
  if (error) return failed("Save student", error);
  if (!data?.length) return denied;
  return saved(id ? "Student updated." : "Student added.");
}

export async function createEnrollment(
  _previous: ActionState,
  form: FormData,
): Promise<ActionState> {
  const profile = await getActiveProfile();
  if (!profile) return denied;

  const student_id = read(form, "student_id");
  const course_id = read(form, "course_id");
  const fee = parseRupees(read(form, "agreed_fee"));
  const errors = collect({
    student_id: isUuid(student_id) ? null : "Choose a student.",
    course_id: isUuid(course_id) ? null : "Choose a course.",
    agreed_fee:
      fee === null ? "Enter rupees without commas, up to 1 crore, like 10000 or 10000.50." : null,
  });
  if (Object.keys(errors).length) return invalid(errors);

  const supabase = await createUserClient();
  const { error } = await supabase
    .from("enrollments")
    .insert({ student_id, course_id, agreed_fee_paise: fee });
  if (error?.code === "23505") {
    return invalid({ course_id: "This student is already enrolled in this course." });
  }
  if (error) return failed("Create enrolment", error);
  return saved("Enrolment added.");
}

/** Records a dummy/manual payment. No money moves and no gateway is contacted. */
export async function recordPayment(form: FormData): Promise<ActionState> {
  const profile = await getActiveProfile();
  if (!profile) return denied;

  const enrollmentId = read(form, "enrollment_id");
  const requestId = read(form, "request_id");
  const method = read(form, "method");
  const reference = read(form, "reference");
  const amount = parseRupees(read(form, "amount"));
  if (!isUuid(enrollmentId) || !isUuid(requestId)) return denied;

  const errors = collect({
    amount:
      amount === null || amount < 1
        ? "Enter an amount above zero, without commas, like 2000 or 2000.50."
        : null,
    method: isKeyOf(PAYMENT_METHODS, method) ? null : "Choose a payment method.",
    reference: reference.length > 120 ? "Reference must be 120 characters or fewer." : null,
  });
  if (Object.keys(errors).length) return invalid(errors);

  const supabase = await createUserClient();
  const { error } = await supabase.rpc("record_manual_payment", {
    p_enrollment_id: enrollmentId,
    p_amount_paise: amount,
    p_method: method,
    p_reference: reference || null,
    p_request_id: requestId,
  });
  if (!error) return saved("Payment recorded. The balance is updated.");

  if (error.message === "Payment exceeds remaining balance") {
    revalidatePath("/dashboard", "layout");
    return invalid({ amount: "This is more than the remaining balance." });
  }
  if (error.code === "23505") {
    return invalid({ reference: "This reference is already recorded for this enrolment." });
  }
  if (error.message === "Request ID already used") {
    return { ok: false, message: "This entry was already saved. Refresh the page to see it." };
  }
  // A five-character SQLSTATE means the database answered and rolled back.
  // Anything else (for example a dropped connection) leaves the result unknown.
  if (!/^[0-9A-Z]{5}$/.test(error.code ?? "")) {
    console.error("Record payment: result unknown.");
    return {
      ok: false,
      uncertain: true,
      message: "We could not confirm whether this was saved. Retry: it will not be recorded twice.",
    };
  }
  return failed("Record payment", error);
}

export async function updateEnquiry(_previous: ActionState, form: FormData): Promise<ActionState> {
  const profile = await getActiveProfile();
  if (!profile) return denied;

  const id = read(form, "id");
  const status = read(form, "status");
  // Staff claim the enquiry for themselves; only the owner can reassign it.
  const assigned = profile.role === "owner" ? read(form, "assigned_staff_id") : profile.id;
  if (!isUuid(id)) return denied;
  const errors = collect({
    status: isKeyOf(ENQUIRY_STATUSES, status) ? null : "Choose a status.",
    assigned_staff_id: assigned && !isUuid(assigned) ? "Choose a staff member from the list." : null,
  });
  if (Object.keys(errors).length) return invalid(errors);

  const supabase = await createUserClient();
  const { data, error } = await supabase
    .from("enquiries")
    .update({ status, assigned_staff_id: assigned || null })
    .eq("id", id)
    .select("id");
  if (error?.message === "Assign an active staff member") {
    return invalid({ assigned_staff_id: "Choose an active staff member." });
  }
  if (error) return failed("Update enquiry", error);
  if (!data?.length) {
    revalidatePath("/dashboard", "layout");
    return { ok: false, message: "This enquiry is no longer available to you." };
  }
  return saved("Enquiry updated.");
}
