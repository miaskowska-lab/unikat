import { redirect } from "next/navigation";
import { Wordmark } from "@/components/Shell";
import { COUNTRIES, getMessages } from "@/lib/i18n";
import { requireUser } from "@/lib/supabase/server";
import { Steps } from "./Steps";

export default async function OnboardingPage() {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const { locale, t } = await getMessages();
  const countries = Object.entries(COUNTRIES).map(([code, n]) => ({ code, name: n[locale] }));
  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="mb-10"><Wordmark /></div>
      <Steps t={t.onboarding} countries={countries} defaults={data} />
    </div>
  );
}
