import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { AddDisclosure } from "@/components/add-disclosure";
import { Avatar } from "@/components/avatar";
import { PaymentBadge } from "@/components/badge";
import { FeeProgress } from "@/components/fee-progress";
import { PageHeader } from "@/components/page-header";
import { PaymentForm } from "@/components/payment-form";
import { requireProfile } from "@/lib/auth";
import { formatDate, LIST_LIMIT, rows, type Balance } from "@/lib/data";
import { formatPaise } from "@/lib/money";
import { createUserClient } from "@/lib/supabase/server";
import { isKeyOf, PAYMENT_METHODS } from "@/lib/validations";
import { createEnrollment } from "../actions";

export const metadata: Metadata = { title: "Enrolments and fees" };

export default async function EnrollmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  await requireProfile();
  const pendingOnly = (await searchParams).status === "pending";
  const supabase = await createUserClient();

  let balanceQuery = supabase
    .from("enrollment_balances")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(LIST_LIMIT);
  if (pendingOnly) balanceQuery = balanceQuery.gt("balance_paise", 0);

  const [balanceResult, studentResult, courseResult] = await Promise.all([
    balanceQuery,
    supabase.from("students").select("id, full_name").order("full_name"),
    supabase.from("courses").select("id, title, price_paise, is_published").order("title"),
  ]);
  const balances = rows("enrolments", balanceResult) as Balance[];
  const students = rows("students", studentResult);
  const courses = rows("courses", courseResult);
  const payments = balances.length
    ? rows(
        "payments",
        await supabase
          .from("payments")
          .select("id, enrollment_id, amount_paise, method, reference, recorded_at")
          .in("enrollment_id", balances.map((row) => row.enrollment_id))
          .order("recorded_at", { ascending: false }),
      )
    : [];

  const studentNames = new Map(students.map((student) => [student.id, student.full_name as string]));
  const courseTitles = new Map(courses.map((course) => [course.id, course.title as string]));
  const published = courses.filter((course) => course.is_published);
  const canEnrol = students.length > 0 && published.length > 0;

  return (
    <>
      <PageHeader title="Enrolments and fees">Agreed fees, payments and balances for each student.</PageHeader>
      {canEnrol ? (
        <AddDisclosure label="Add an enrolment">
          <ActionForm
            twoColumns
            idPrefix="new-enrolment"
            action={createEnrollment}
            submitLabel="Add enrolment"
            resetOnSuccess
            fields={[
              {
                name: "student_id",
                label: "Student",
                type: "select",
                required: true,
                options: [
                  { value: "", label: "Choose a student" },
                  ...students.map((student) => ({ value: student.id, label: student.full_name })),
                ],
              },
              {
                name: "course_id",
                label: "Course",
                type: "select",
                required: true,
                options: [
                  { value: "", label: "Choose a course" },
                  ...published.map((course) => ({
                    value: course.id,
                    label:
                      course.price_paise === null
                        ? course.title
                        : `${course.title} (public fee ${formatPaise(course.price_paise)})`,
                  })),
                ],
              },
              {
                name: "agreed_fee",
                label: "Agreed fee (₹)",
                required: true,
                inputMode: "decimal",
                defaultValue: published.length === 1 && published[0].price_paise !== null
                  ? String(published[0].price_paise / 100)
                  : "",
                hint: "Check this carefully. It cannot be changed after saving.",
              },
            ]}
          />
        </AddDisclosure>
      ) : (
        <p className="mb-4">To add an enrolment you need at least one student and one published course.</p>
      )}

      <nav aria-label="Filter enrolments" className="mb-4 flex flex-wrap gap-2">
        {[
          { href: "/dashboard/enrollments", label: "All", current: !pendingOnly },
          { href: "/dashboard/enrollments?status=pending", label: "Pending fees", current: pendingOnly },
        ].map((filter) => (
          <Link
            key={filter.href}
            href={filter.href}
            aria-current={filter.current ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-5 font-semibold transition-colors ${
              filter.current ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-navy"
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {balances.length === 0 && <p>{pendingOnly ? "No fees are pending." : "No enrolments yet."}</p>}
      <ul className="grid gap-4">
        {balances.map((row) => {
          const name = studentNames.get(row.student_id) ?? "Student";
          const history = payments.filter((payment) => payment.enrollment_id === row.enrollment_id);
          return (
            <li key={row.enrollment_id} className="panel">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-4">
                  <Avatar name={name} />
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold leading-tight wrap-anywhere">{name}</h2>
                    <p className="text-navy-soft">{courseTitles.get(row.course_id) ?? "Archived course"}</p>
                  </div>
                </div>
                <PaymentBadge status={row.payment_status} />
              </div>
              <dl className="mb-3 mt-4 grid grid-cols-3 gap-3 border-t border-line pt-3">
                {[
                  ["Agreed", row.agreed_fee_paise],
                  ["Paid", row.paid_paise],
                  ["Balance", row.balance_paise],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-navy-soft">{label}</dt>
                    <dd className="text-lg font-bold tabular-nums sm:text-xl">{formatPaise(Number(value))}</dd>
                  </div>
                ))}
              </dl>
              <FeeProgress paidPaise={row.paid_paise} agreedPaise={row.agreed_fee_paise} label="paid" />
              <details className="disclosure mt-3 border-t border-line pt-1">
                <summary>Payments ({history.length})</summary>
                {history.length === 0 ? (
                  <p>No payments recorded.</p>
                ) : (
                  <ul className="divide-y divide-line">
                    {history.map((payment) => (
                      <li key={payment.id} className="flex flex-wrap justify-between gap-x-4 py-2">
                        <span className="min-w-0 break-words">
                          {formatDate(payment.recorded_at)},{" "}
                          {isKeyOf(PAYMENT_METHODS, payment.method) && PAYMENT_METHODS[payment.method]}
                          {payment.reference && `, ref. ${payment.reference}`}
                        </span>
                        <strong className="tabular-nums">{formatPaise(payment.amount_paise)}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </details>
              {/* Kept mounted at zero balance so the final success message shows. */}
              <details className="disclosure border-t border-line pt-1">
                <summary>Record a dummy payment</summary>
                <div className="mt-3">
                  <PaymentForm
                    enrollmentId={row.enrollment_id}
                    balancePaise={row.balance_paise}
                    studentName={name}
                  />
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      {balances.length === LIST_LIMIT && <p className="mt-4">Showing the latest {LIST_LIMIT} enrolments.</p>}
    </>
  );
}
