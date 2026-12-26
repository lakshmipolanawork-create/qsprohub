import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicSupabaseEnv } from "@/lib/env";

/**
 * Secret-key client. It bypasses row-level security, so it is used ONLY by
 * app/api/enquiries/route.ts to call submit_enquiry. Returns null if not set.
 */
export function createEnquiryAdminClient() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) return null;
  return createClient(publicSupabaseEnv().url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
