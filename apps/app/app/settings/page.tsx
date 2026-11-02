import Link from "next/link";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { Shell } from "@/components/Shell";
import { getMessages } from "@/lib/i18n";
import { requireProfile } from "@/lib/profile";
import { rotateCalendar } from "./actions";

export default async function SettingsPage() {
  const { user, profile } = await requireProfile();
  const { locale, t } = await getMessages();
  return (
    <Shell t={t} isAdmin={profile.role === "admin"}>
      <h1 className="mb-6 text-3xl font-semibold">{t.settings.title}</h1>
      <div className="space-y-4">
        <section className="card flex items-center justify-between">
          <span>{t.settings.language}</span>
          <LocaleSwitch locale={locale} />
        </section>
        <section className="card">
          <p>{t.settings.profile}</p>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
          <Link href="/onboarding" className="mt-3 inline-block text-sm underline">{t.settings.editProfile}</Link>
        </section>
        <section className="card">
          <p>{t.settings.calendar}</p>
          <form action={rotateCalendar} className="mt-2">
            <button className="text-sm underline">{t.settings.rotate}</button>
          </form>
        </section>
        <form action="/auth/signout" method="post">
          <button className="btn-ghost">{t.settings.signOut}</button>
        </form>
      </div>
    </Shell>
  );
}
