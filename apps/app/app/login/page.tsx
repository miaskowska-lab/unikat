import { redirect } from "next/navigation";
import { Wordmark } from "@/components/Shell";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { getMessages } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (data.user) redirect("/plan");
  const { locale, t } = await getMessages();
  const { error } = await searchParams;
  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <div className="mb-10 flex items-center justify-between">
        <Wordmark />
        <LocaleSwitch locale={locale} />
      </div>
      <h1 className="text-2xl font-semibold">{t.login.title}</h1>
      <p className="mb-6 mt-2 text-muted">{t.login.lead}</p>
      {error && <p className="mb-4 text-sm text-warn">{t.login.badLink}</p>}
      <LoginForm t={t.login} />
    </div>
  );
}
