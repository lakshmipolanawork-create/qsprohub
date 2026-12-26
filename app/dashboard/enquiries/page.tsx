import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { Avatar } from "@/components/avatar";
import { EnquiryBadge } from "@/components/badge";
import { PageHeader } from "@/components/page-header";
import { requireProfile } from "@/lib/auth";
import { formatDate, LIST_LIMIT, rows, staffOptions } from "@/lib/data";
import { createUserClient } from "@/lib/supabase/server";
import { ENQUIRY_STATUSES } from "@/lib/validations";
import { updateEnquiry } from "../actions";

export const metadata: Metadata = { title: "Enquiries" };

const statusOptions = Object.entries(ENQUIRY_STATUSES).map(([value, label]) => ({ value, label }));

export default async function EnquiriesPage() {
  const profile = await requireProfile();
  const isOwner = profile.role === "owner";
  const supabase = await createUserClient();
  const [enquiryResult, courseResult, serviceResult, staff] = await Promise.all([
    supabase
      .from("enquiries")
      .select("id, full_name, email, phone, interest, course_id, service_id, message, status, assigned_staff_id, created_at")
      .order("created_at", { ascending: false })
      .limit(LIST_LIMIT),
    supabase.from("courses").select("id, title"),
    supabase.from("services").select("id, title"),
    staffOptions(profile),
  ]);
  const enquiries = rows("enquiries", enquiryResult);
  const titles = new Map(
    [...rows("courses", courseResult), ...rows("services", serviceResult)].map((item) => [item.id, item.title]),
  );
  const staffNames = new Map(staff.map((person) => [person.value, person.label]));

  return (
    <>
      <PageHeader title="Enquiries">
        {!isOwner && "You can see new unclaimed enquiries and your own. Updating one assigns it to you."}
      </PageHeader>
      {enquiries.length === 0 && <p>No enquiries yet.</p>}
      <ul className="grid gap-4">
        {enquiries.map((enquiry) => {
          const unclaimed = !enquiry.assigned_staff_id;
          const subject =
            enquiry.interest === "general"
              ? "General question"
              : (titles.get(enquiry.course_id ?? enquiry.service_id) ?? "Archived item");
          const assignee = unclaimed
            ? "Unclaimed"
            : enquiry.assigned_staff_id === profile.id
              ? "Assigned to you"
              : `Assigned to ${staffNames.get(enquiry.assigned_staff_id) ?? "inactive staff"}`;
          return (
            <li key={enquiry.id} className="panel grid gap-5 md:grid-cols-[1.5fr_1fr] md:gap-8">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-4">
                    <Avatar name={enquiry.full_name} />
                    <div className="min-w-0">
                      <h2 className="text-xl font-bold leading-tight wrap-anywhere">{enquiry.full_name}</h2>
                      <p className="text-navy-soft">{subject}</p>
                    </div>
                  </div>
                  <EnquiryBadge status={enquiry.status} />
                </div>
                <p className="mt-3 max-w-prose whitespace-pre-line wrap-anywhere">{enquiry.message}</p>
                <p className="mt-4 border-t border-line pt-3 text-navy-soft wrap-anywhere">
                  {enquiry.email}, {enquiry.phone}
                </p>
                <p className="text-navy-soft">
                  {formatDate(enquiry.created_at)}. {assignee}.
                </p>
              </div>
              <div className="border-t border-line pt-4 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                <ActionForm
                  idPrefix={`enquiry-${enquiry.id}`}
                  action={updateEnquiry}
                  hidden={{ id: enquiry.id }}
                  submitLabel={!isOwner && unclaimed ? "Claim and update" : "Update"}
                  fields={[
                    {
                      name: "status",
                      label: "Status",
                      type: "select",
                      defaultValue: enquiry.status,
                      options: statusOptions,
                    },
                    ...(isOwner
                      ? [
                          {
                            name: "assigned_staff_id",
                            label: "Assigned staff",
                            type: "select" as const,
                            defaultValue: enquiry.assigned_staff_id ?? "",
                            options: [
                              { value: "", label: "Unclaimed" },
                              ...staff,
                              ...(!unclaimed && !staffNames.has(enquiry.assigned_staff_id)
                                ? [{ value: enquiry.assigned_staff_id, label: "Inactive staff (choose another)" }]
                                : []),
                            ],
                          },
                        ]
                      : []),
                  ]}
                />
              </div>
            </li>
          );
        })}
      </ul>
      {enquiries.length === LIST_LIMIT && <p className="mt-4">Showing the latest {LIST_LIMIT} enquiries.</p>}
    </>
  );
}
