"use server";

import { createClient } from "@/lib/supabase/server";

export async function sendLink(_: unknown, form: FormData): Promise<{ status: "sent" | "error" | "invalid" }> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return { status: "invalid" };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/confirm`, shouldCreateUser: true },
  });
  return { status: error ? "error" : "sent" };
}

export async function setLocale(locale: "pl" | "en") {
  const { cookies } = await import("next/headers");
  (await cookies()).set("locale", locale === "en" ? "en" : "pl", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
