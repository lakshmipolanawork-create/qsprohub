import { isDemoMode } from "@/lib/env";
import { createEnquiryAdminClient } from "@/lib/supabase/admin";
import { parseEnquiry } from "@/lib/validations";

const MAX_BYTES = 16_000;

const fail = (status: number, message: string, errors?: Record<string, string>) =>
  Response.json({ ok: false, message, errors }, { status });

/** Accepts only requests sent by a page on this same site. */
function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads the body but stops as soon as it is larger than any real enquiry. */
async function readLimited(request: Request): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "This request was not allowed.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return fail(415, "This request was not in the expected format.");
  }

  const text = await readLimited(request);
  if (text === null) return fail(413, "Your enquiry is too long.");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return fail(400, "This request was not in the expected format.");
  }

  // Hidden field that people never see. Bots that fill it get a quiet success.
  const honeypot = (body as { website?: unknown } | null)?.website;
  if (typeof honeypot === "string" && honeypot) return Response.json({ ok: true });

  const parsed = parseEnquiry(body, isDemoMode());
  if ("errors" in parsed) return fail(400, "Please check the highlighted fields.", parsed.errors);

  const supabase = createEnquiryAdminClient();
  if (!supabase) {
    console.error("Enquiry not saved: SUPABASE_SECRET_KEY is not set.");
    return fail(503, "The enquiry form is not connected yet. Your enquiry was not saved.");
  }

  const { data } = parsed;
  const { error } = await supabase.rpc("submit_enquiry", {
    p_full_name: data.full_name,
    p_email: data.email,
    p_phone: data.phone,
    p_interest: data.interest,
    p_course_id: data.course_id,
    p_service_id: data.service_id,
    p_message: data.message,
  });
  if (error) {
    if (error.message === "Enquiry limit reached") {
      return fail(429, "Too many enquiries were sent recently. Please try again later.");
    }
    if (error.message === "Course unavailable" || error.message === "Service unavailable") {
      return fail(400, "That course or service is no longer available.", {
        interest: "Choose another option.",
      });
    }
    console.error("Enquiry not saved. Database code:", error.code || "unreachable");
    return fail(500, "We could not save your enquiry. Please try again.");
  }
  return Response.json({ ok: true }, { status: 201 });
}
