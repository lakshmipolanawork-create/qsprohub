import "server-only";

// Read at request time so a missing value never breaks `npm run build`.
export function publicSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase URL or publishable key is missing. See .env.example.");
  }
  return { url, key };
}

/** Demo mode is on unless it is explicitly switched off. */
export function isDemoMode() {
  return process.env.DEMO_MODE !== "false";
}
