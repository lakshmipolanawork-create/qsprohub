/**
 * Live access checks using REAL owner, staff and anonymous sessions.
 * Run: npm run test:access
 * It asks for the two demo passwords (hidden) and never prints or stores them.
 * It adds one fictional enrolment test record set; nothing can be deleted here.
 */
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Fill in .env.local first.");

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const prompt = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    prompt.question(question, (answer) => {
      prompt.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
    if (hidden) prompt._writeToOutput = () => {};
  });
}

let failures = 0;
function check(name, passed, detail = "") {
  if (!passed) failures += 1;
  console.log(`${passed ? "PASS" : "FAIL"}  ${name}${passed || !detail ? "" : ` (${detail})`}`);
}
const denied = (result) => Boolean(result.error) || result.data?.length === 0;

const newClient = () => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
async function signIn(role) {
  const client = newClient();
  const email = await ask(`${role} email: `);
  const password = await ask(`${role} password (hidden): `, true);
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`${role} sign-in failed: ${error.message}`);
  const { data: profile } = await client.from("profiles").select("role").eq("id", data.user.id).single();
  if (profile?.role !== role.toLowerCase()) throw new Error(`That account is not the ${role} account.`);
  return { client, id: data.user.id };
}

const owner = await signIn("Owner");
const staff = await signIn("Staff");
const anon = newClient();
console.log("");

// Anonymous visitors
for (const table of ["profiles", "students", "enrollments", "payments", "enquiries", "enrollment_balances"]) {
  check(`visitor cannot read ${table}`, denied(await anon.from(table).select("*").limit(1)));
}
const publicCourses = await anon.from("courses").select("id").limit(1);
check("visitor can read published courses", publicCourses.data?.length === 1);
check(
  "visitor cannot call submit_enquiry directly",
  Boolean(
    (
      await anon.rpc("submit_enquiry", {
        p_full_name: "x",
        p_email: "x@example.invalid",
        p_phone: "0000000099",
        p_interest: "general",
        p_course_id: null,
        p_service_id: null,
        p_message: "x",
      })
    ).error,
  ),
);

// Report
check("owner can read the business report", !(await owner.client.rpc("owner_summary")).error);
check("staff cannot read the business report", Boolean((await staff.client.rpc("owner_summary")).error));

// Test records: one student kept from staff, one assigned to staff
const tag = Date.now().toString(36);
const addStudent = (client, name, assigned) =>
  client
    .from("students")
    .insert({ full_name: name, email: `${name}-${tag}@example.invalid`.toLowerCase(), assigned_staff_id: assigned })
    .select("id")
    .single();
const privateStudent = await addStudent(owner.client, "Access-Test-Private", null);
const sharedStudent = await addStudent(owner.client, "Access-Test-Shared", staff.id);
if (privateStudent.error || sharedStudent.error) throw new Error("Could not create test students.");
const courseId = publicCourses.data[0].id;
const enrol = (client, studentId, fee) =>
  client
    .from("enrollments")
    .insert({ student_id: studentId, course_id: courseId, agreed_fee_paise: fee })
    .select("id")
    .single();
const privateEnrolment = await enrol(owner.client, privateStudent.data.id, 100_000);
const sharedEnrolment = await enrol(staff.client, sharedStudent.data.id, 100_000);
if (privateEnrolment.error || sharedEnrolment.error) throw new Error("Could not create test enrolments.");
const shared = sharedEnrolment.data.id;

// Staff limits
const s = staff.client;
check("staff sees an assigned student", (await s.from("students").select("id").eq("id", sharedStudent.data.id)).data?.length === 1);
check("staff cannot see an unassigned student", denied(await s.from("students").select("id").eq("id", privateStudent.data.id)));
check("staff cannot see that student's balance", denied(await s.from("enrollment_balances").select("*").eq("enrollment_id", privateEnrolment.data.id)));
check("staff cannot create an unassigned student", Boolean((await addStudent(s, "Access-Test-Denied", null)).error));
check("staff cannot edit a course", denied(await s.from("courses").update({ title: "Changed" }).eq("id", courseId).select("id")));
check("staff cannot change their role", Boolean((await s.from("profiles").update({ role: "owner" }).eq("id", staff.id)).error));
check("staff sees only their own profile", (await s.from("profiles").select("id")).data?.length === 1);
check("staff cannot delete a student", Boolean((await s.from("students").delete().eq("id", sharedStudent.data.id)).error));

// Payments
const pay = (client, enrolment, amount, request = randomUUID()) =>
  client.rpc("record_manual_payment", {
    p_enrollment_id: enrolment,
    p_amount_paise: amount,
    p_method: "cash",
    p_reference: null,
    p_request_id: request,
  });
const balance = async () =>
  (await owner.client.from("enrollment_balances").select("*").eq("enrollment_id", shared).single()).data;

check("staff cannot pay on an unassigned student", Boolean((await pay(s, privateEnrolment.data.id, 100)).error));
check("visitor cannot record a payment", Boolean((await pay(anon, shared, 100)).error));
for (const amount of [0, -100, 100_001]) {
  check(`payment of ${amount} paise is refused`, Boolean((await pay(s, shared, amount)).error));
}
for (const [who, client] of [["owner", owner.client], ["staff", s]]) {
  check(
    `${who} cannot insert a payment directly`,
    Boolean(
      (
        await client.from("payments").insert({
          enrollment_id: shared,
          amount_paise: 100,
          method: "cash",
          request_id: randomUUID(),
          recorded_by: staff.id,
        })
      ).error,
    ),
  );
}
check("agreed fee cannot be edited", Boolean((await owner.client.from("enrollments").update({ agreed_fee_paise: 1 }).eq("id", shared)).error));

const request = randomUUID();
const retries = await Promise.all([1, 2, 3].map(() => pay(s, shared, 40_000, request)));
check("the same payment sent three times at once is saved once", retries.every((r) => !r.error && r.data === retries[0].data));
let now = await balance();
check("balance is 1,000 - 400 = 600 rupees", now?.balance_paise === 60_000 && now?.payment_status === "partially_paid");

// Two people try to take the full balance at the same moment
const race = await Promise.all([pay(s, shared, 60_000), pay(owner.client, shared, 60_000)]);
check("only one of two simultaneous full payments succeeds", race.filter((r) => !r.error).length === 1);
now = await balance();
check("fee is fully paid, never overpaid", now?.paid_paise === 100_000 && now?.payment_status === "fully_paid");

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.");
process.exitCode = failures ? 1 : 0;
