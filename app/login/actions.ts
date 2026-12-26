"use server";

import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { createUserClient } from "@/lib/supabase/server";

export async function signIn(_previous: ActionState, form: FormData): Promise<ActionState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password || email.length > 254 || password.length > 200) {
    return { ok: false, message: "Enter your email and password." };
  }

  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429) {
      return { ok: false, message: "Too many attempts. Wait a few minutes and try again." };
    }
    if (!error.status || error.status >= 500) {
      return { ok: false, message: "Sign-in is unavailable right now. Please try again." };
    }
    return { ok: false, message: "Email or password is incorrect." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("active")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError || !profile?.active) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      ok: false,
      message: profileError
        ? "We could not check your access. Please try again."
        : "This account does not have access. Contact the owner.",
    };
  }
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createUserClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
