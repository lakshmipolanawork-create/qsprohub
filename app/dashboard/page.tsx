import Image from "next/image";
import Link from "next/link";
import { EnquiryBadge } from "@/components/badge";
import { FeeProgress } from "@/components/fee-progress";
import { Icon, type IconName } from "@/components/icons";
import { requireProfile } from "@/lib/auth";
import { business } from "@/lib/business";
import { rows, type Balance, type Summary } from "@/lib/data";
import { formatPaise } from "@/lib/money";
import { createUserClient } from "@/lib/supabase/server";

type Count = { label: string; value: number; href: string; icon: IconName };

function Counts({ items, className }: { items: Count[]; className: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-3 sm:gap-4 ${className}`}>
      {items.map((item) => (
        <li key={item.label}>
          <Link
            href={item.href}
            className="panel flex h-full flex-col gap-3 transition-colors hover:border-navy"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-glacier-pale text-cyan">
              <Icon name={item.icon} className="size-6" />
            </span>
            <span className="text-3xl font-bold tabular-nums leading-none">{item.value}</span>
            <span className="text-sm text-navy-soft">{item.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ListPanel({
  title,
  empty,
  link,
  children,
}: {
  title: string;
  empty?: string;
  link: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="panel flex flex-col">
      <h2 className="font-serif text-2xl font-semibold tracking-tight">{title}</h2>
      {empty ? (
        <p className="mt-3">{empty}</p>
      ) : (
        <ul className="mt-2 divide-y divide-line">{children}</ul>
      )}
      <Link
        href={link.href}
        className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-2 font-semibold underline-offset-4 hover:underline"
      >
        {link.label}
        <Icon name="arrow" className="size-5" />
      </Link>
    </section>
  );
}

export default async function OverviewPage() {
  const profile = await requireProfile();
  const supabase = await createUserClient();
  const isOwner = profile.role === "owner";

  const [pendingResult, enquiryResult] = await Promise.all([
    supabase
      .from("enrollment_balances")
      .select("*")
      .gt("balance_paise", 0)
      .order("balance_paise", { ascending: false })
      .limit(10),
    supabase
      .from("enquiries")
      .select("id, full_name, status")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  const pending = rows("balances", pendingResult) as Balance[];
  const enquiries = rows("enquiries", enquiryResult);

  const names = new Map<string, string>();
  if (pending.length) {
    const students = rows(
      "students",
      await supabase.from("students").select("id, full_name").in("id", pending.map((row) => row.student_id)),
    );
    students.forEach((student) => names.set(student.id, student.full_name));
  }

  let stats: React.ReactNode;
  if (isOwner) {
    const summary = rows("report", await supabase.rpc("owner_summary")) as Summary;
    stats = (
      <>
        <section aria-label="Fees" className="panel">
          <dl className="mb-5 grid gap-4 sm:grid-cols-3">
            {[
              ["Agreed fees", summary.total_agreed_paise],
              ["Collected", summary.total_collected_paise],
              ["Outstanding", summary.total_outstanding_paise],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-3 sm:block">
                <dt className="text-navy-soft">{label}</dt>
                <dd className="text-2xl font-bold tabular-nums sm:mt-1 sm:text-3xl">{formatPaise(Number(value))}</dd>
              </div>
            ))}
          </dl>
          <FeeProgress
            paidPaise={summary.total_collected_paise}
            agreedPaise={summary.total_agreed_paise}
            label="collected"
          />
        </section>
        <Counts
          className="mt-4 md:grid-cols-5"
          items={[
            { label: "Students", value: summary.students, href: "/dashboard/students", icon: "students" },
            { label: "Courses", value: summary.courses, href: "/dashboard/courses", icon: "course" },
            { label: "Enrolments", value: summary.enrollments, href: "/dashboard/enrollments", icon: "training" },
            {
              label: "Students with pending fees",
              value: summary.students_with_pending_fees,
              href: "/dashboard/enrollments?status=pending",
              icon: "fees",
            },
            { label: "New enquiries", value: summary.new_enquiries, href: "/dashboard/enquiries", icon: "enquiries" },
          ]}
        />
      </>
    );
  } else {
    const [students, openEnquiries] = await Promise.all([
      supabase.from("students").select("id", { count: "exact", head: true }),
      supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    ]);
    if (students.error || openEnquiries.error) throw new Error("Could not load your overview.");
    stats = (
      <Counts
        className="sm:max-w-lg"
        items={[
          { label: "My students", value: students.count ?? 0, href: "/dashboard/students", icon: "students" },
          {
            label: "New enquiries available",
            value: openEnquiries.count ?? 0,
            href: "/dashboard/enquiries",
            icon: "enquiries",
          },
        ]}
      />
    );
  }

  return (
    <>
      <div className="relative isolate mb-4 overflow-hidden rounded-3xl bg-[linear-gradient(115deg,#e3f3fc,#cfeaf9)] p-6 sm:p-8 md:flex md:min-h-44 md:items-center">
        <div className="md:max-w-[50%]">
          <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {isOwner ? "Business overview" : "My overview"}
          </h1>
          <p className="mt-2">
            {isOwner ? "Fees, students and enquiries in one place." : "Your students, fees and enquiries in one place."}
          </p>
        </div>
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[46%] [clip-path:ellipse(100%_95%_at_100%_50%)] md:block">
          <Image src={business.banner} alt="" fill sizes="(min-width: 768px) 520px, 1px" className="object-cover object-[80%_45%]" />
        </div>
      </div>
      {stats}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <ListPanel
          title="Highest pending balances"
          empty={pending.length ? undefined : "No fees are pending."}
          link={{ href: "/dashboard/enrollments?status=pending", label: "See all pending fees" }}
        >
          {pending.map((row) => (
            <li key={row.enrollment_id} className="flex min-h-13 items-center justify-between gap-4 py-2">
              <span className="min-w-0 wrap-anywhere">{names.get(row.student_id) ?? "Student"}</span>
              <strong className="tabular-nums">{formatPaise(row.balance_paise)}</strong>
            </li>
          ))}
        </ListPanel>
        <ListPanel
          title="Recent enquiries"
          empty={enquiries.length ? undefined : "No enquiries yet."}
          link={{ href: "/dashboard/enquiries", label: "See all enquiries" }}
        >
          {enquiries.map((enquiry) => (
            <li key={enquiry.id} className="flex min-h-13 items-center justify-between gap-4 py-2">
              <span className="min-w-0 wrap-anywhere">{enquiry.full_name}</span>
              <EnquiryBadge status={enquiry.status} />
            </li>
          ))}
        </ListPanel>
      </div>
    </>
  );
}
