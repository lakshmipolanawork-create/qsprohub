import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createUserClient } from "@/lib/supabase/server";

export type Role = "owner" | "staff";
export type Profile = { id: string; display_name: string; role: Role };

/**
 * Asks Supabase Auth to verify the user, then reads the role from the database.
 * Returns null when signed out, without a profile, or deactivated.
 */
export const getActiveProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, display_name, role, active")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError) throw new Error("Could not verify your access.");
  if (!profile?.active || (profile.role !== "owner" && profile.role !== "staff")) return null;
  return { id: profile.id, display_name: profile.display_name, role: profile.role };
});

/** For protected pages: sends anyone without active access to the login page. */
export async function requireProfile(): Promise<Profile> {
  const profile = await getActiveProfile();
  if (!profile) redirect("/login");
  return profile;
}
