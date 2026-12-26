import type { Metadata } from "next";
import { ActionForm, type FieldSpec } from "@/components/action-form";
import { AddDisclosure } from "@/components/add-disclosure";
import { Badge } from "@/components/badge";
import { PageHeader } from "@/components/page-header";
import { requireProfile } from "@/lib/auth";
import { LIST_LIMIT, rows } from "@/lib/data";
import { formatPaise, paiseToInput } from "@/lib/money";
import { createUserClient } from "@/lib/supabase/server";
import { saveCourse } from "../actions";

export const metadata: Metadata = { title: "Courses" };

type Course = {
  id: string;
  slug: string;
  title: string;
  description: string;
  duration: string | null;
  syllabus: string | null;
  price_paise: number | null;
  is_published: boolean;
};

const courseFields = (course?: Course): FieldSpec[] => [
  { name: "title", label: "Title", required: true, maxLength: 160, defaultValue: course?.title },
  {
    name: "slug",
    label: "Web name",
    required: true,
    maxLength: 100,
    defaultValue: course?.slug,
    hint: "Small letters, numbers and hyphens, like quantity-surveying",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    required: true,
    maxLength: 4000,
    defaultValue: course?.description,
  },
  {
    name: "duration",
    label: "Duration (optional)",
    maxLength: 120,
    defaultValue: course?.duration ?? "",
    hint: "Leave empty to show “To be announced”",
  },
  {
    name: "price",
    label: "Public fee in ₹ (optional)",
    inputMode: "decimal",
    defaultValue: paiseToInput(course?.price_paise ?? null),
    hint: "Changing this never changes fees already agreed with students",
  },
  {
    name: "syllabus",
    label: "Syllabus (optional)",
    type: "textarea",
    maxLength: 15000,
    defaultValue: course?.syllabus ?? "",
  },
  {
    name: "is_published",
    label: "Published on the website",
    type: "checkbox",
    defaultChecked: course?.is_published ?? false,
  },
];

export default async function CoursesPage() {
  const profile = await requireProfile();
  const isOwner = profile.role === "owner";
  const supabase = await createUserClient();
  const courses = rows(
    "courses",
    await supabase
      .from("courses")
      .select("id, slug, title, description, duration, syllabus, price_paise, is_published")
      .order("title")
      .limit(LIST_LIMIT),
  ) as Course[];

  return (
    <>
      <PageHeader title="Courses">
        {isOwner && "Published courses appear on the website. Drafts are only visible here."}
      </PageHeader>
      {isOwner && (
        <AddDisclosure label="Add a course">
          <ActionForm
            idPrefix="new-course"
            action={saveCourse}
            fields={courseFields()}
            submitLabel="Add course"
            resetOnSuccess
            twoColumns
          />
        </AddDisclosure>
      )}
      {courses.length === 0 && <p>No courses yet.</p>}
      <ul className="grid gap-4">
        {courses.map((course) => (
          <li key={course.id} className="panel">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="min-w-0 text-xl font-bold wrap-anywhere">{course.title}</h2>
              {isOwner &&
                (course.is_published ? (
                  <Badge tone="success" icon="check">
                    Published
                  </Badge>
                ) : (
                  <Badge tone="neutral" icon="clock">
                    Draft
                  </Badge>
                ))}
            </div>
            <p className="mt-2 max-w-prose whitespace-pre-line break-words">{course.description}</p>
            <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3 border-t border-line pt-3">
              {[
                ["Duration", course.duration ?? "To be announced"],
                ["Fee", course.price_paise === null ? "To be announced" : formatPaise(course.price_paise)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-navy-soft">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            {isOwner && (
              <details className="disclosure mt-2">
                <summary>Edit course</summary>
                <div className="mt-3 max-w-3xl">
                  <ActionForm
                    idPrefix={`course-${course.id}`}
                    action={saveCourse}
                    fields={courseFields(course)}
                    hidden={{ id: course.id }}
                    submitLabel="Save changes"
                    twoColumns
                  />
                </div>
              </details>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
