import "server-only";
import type { Profile } from "@/lib/auth";
import { createUserClient } from "@/lib/supabase/server";

// All reads use the signed-in user's session, so row-level security decides
// which rows come back. Staff simply never receive other people's records.

/** Most records shown on one page. Report totals are not affected by this. */
export const LIST_LIMIT = 200;

type Result<T> = { data: T | null; error: { code?: string } | null };

export function rows<T>(what: string, result: Result<T>): T {
  if (result.error || result.data === null) {
    console.error(`Loading ${what} failed. Database code:`, result.error?.code || "unreachable");
    throw new Error(`Could not load ${what}.`);
  }
  return result.data;
}

export type Balance = {
  enrollment_id: string;
  student_id: string;
  course_id: string;
  agreed_fee_paise: number;
  paid_paise: number;
  balance_paise: number;
  payment_status: "unpaid" | "partially_paid" | "fully_paid";
  created_at: string;
};

export type Summary = {
  students: number;
  courses: number;
  enrollments: number;
  total_agreed_paise: number;
  total_collected_paise: number;
  total_outstanding_paise: number;
  students_with_pending_fees: number;
  new_enquiries: number;
};

/** Active staff for the owner's assignment lists; staff cannot read these. */
export async function staffOptions(profile: Profile) {
  if (profile.role !== "owner") return [];
  const supabase = await createUserClient();
  const staff = rows(
    "staff",
    await supabase
      .from("profiles")
      .select("id, display_name")
      .eq("role", "staff")
      .eq("active", true)
      .order("display_name"),
  );
  return staff.map((person) => ({ value: person.id as string, label: person.display_name as string }));
}

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
export const formatDate = (value: string) => dateFormat.format(new Date(value));
