import type { Metadata } from "next";
import { ActionForm, type FieldSpec } from "@/components/action-form";
import { AddDisclosure } from "@/components/add-disclosure";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { requireProfile } from "@/lib/auth";
import { LIST_LIMIT, rows, staffOptions } from "@/lib/data";
import { isDemoMode } from "@/lib/env";
import { createUserClient } from "@/lib/supabase/server";
import { saveStudent } from "../actions";

export const metadata: Metadata = { title: "Students" };

type Student = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  assigned_staff_id: string | null;
};

export default async function StudentsPage() {
  const profile = await requireProfile();
  const isOwner = profile.role === "owner";
  const demo = isDemoMode();
  const supabase = await createUserClient();
  const [result, staff] = await Promise.all([
    supabase
      .from("students")
      .select("id, full_name, email, phone, assigned_staff_id")
      .order("full_name")
      .limit(LIST_LIMIT),
    staffOptions(profile),
  ]);
  const students = rows("students", result) as Student[];
  const staffNames = new Map(staff.map((person) => [person.value, person.label]));

  const fields = (student?: Student): FieldSpec[] => {
    const assigned = student?.assigned_staff_id ?? "";
    const options = [{ value: "", label: "Not assigned" }, ...staff];
    // Keep a deactivated person visible so saving is a deliberate choice.
    if (assigned && !staffNames.has(assigned)) {
      options.push({ value: assigned, label: "Inactive staff (choose another)" });
    }
    return [
      { name: "full_name", label: "Full name", required: true, maxLength: 120, defaultValue: student?.full_name },
      {
        name: "email",
        label: "Email",
        type: "email",
        required: true,
        maxLength: 254,
        defaultValue: student?.email,
        hint: demo ? "Demo: use a made-up address ending in .invalid" : undefined,
      },
      {
        name: "phone",
        label: "Phone (optional)",
        type: "tel",
        maxLength: 16,
        defaultValue: student?.phone ?? "",
        hint: demo ? "Demo: 00000000 followed by any two digits" : undefined,
      },
      ...(isOwner
        ? [
            {
              name: "assigned_staff_id",
              label: "Assigned staff",
              type: "select" as const,
              defaultValue: assigned,
              options,
            },
          ]
        : []),
    ];
  };

  return (
    <>
      <PageHeader title={isOwner ? "Students" : "My students"} />
      <AddDisclosure label="Add a student">
        <ActionForm
          idPrefix="new-student"
          action={saveStudent}
          fields={fields()}
          submitLabel="Add student"
          resetOnSuccess
          twoColumns
        />
      </AddDisclosure>
      {students.length === 0 && (
        <p>{isOwner ? "No students yet. Add the first one above." : "No students are assigned to you yet."}</p>
      )}
      <ul className="grid items-start gap-4 md:grid-cols-2">
        {students.map((student) => (
          <li key={student.id} className="panel md:has-[details[open]]:col-span-full">
            <div className="flex gap-4">
              <Avatar name={student.full_name} />
              <div className="min-w-0">
                <h2 className="text-xl font-bold wrap-anywhere">{student.full_name}</h2>
                <p className="mt-1 wrap-anywhere">{student.email}</p>
                {student.phone && <p className="tabular-nums">{student.phone}</p>}
              </div>
            </div>
            {isOwner && (
              <p className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-navy-soft">
                <Icon name="person" className="size-5 shrink-0" />
                {student.assigned_staff_id
                  ? `Assigned to ${staffNames.get(student.assigned_staff_id) ?? "inactive staff"}`
                  : "Not assigned"}
              </p>
            )}
            <details className="disclosure mt-1">
              <summary>Edit student</summary>
              <div className="mt-3 max-w-3xl">
                <ActionForm
                  idPrefix={`student-${student.id}`}
                  action={saveStudent}
                  fields={fields(student)}
                  hidden={{ id: student.id }}
                  submitLabel="Save changes"
                  twoColumns
                />
              </div>
            </details>
          </li>
        ))}
      </ul>
      {students.length === LIST_LIMIT && <p className="mt-4">Showing the first {LIST_LIMIT} students.</p>}
    </>
  );
}
