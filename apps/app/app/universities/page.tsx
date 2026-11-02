import Link from "next/link";
import { Shell } from "@/components/Shell";
import { COUNTRIES, getMessages } from "@/lib/i18n";
import { requireProfile } from "@/lib/profile";

export default async function UniversitiesPage({ searchParams }: PageProps<"/universities">) {
  const { supabase, profile } = await requireProfile();
  const { locale, t } = await getMessages();
  const { country } = await searchParams;
  let query = supabase.from("universities").select("id, name, country, city").eq("published", true).order("name");
  if (typeof country === "string" && country in COUNTRIES) query = query.eq("country", country);
  const { data } = await query;

  return (
    <Shell t={t} isAdmin={profile.role === "admin"}>
      <h1 className="text-3xl font-semibold">{t.unis.title}</h1>
      <p className="mb-5 mt-2 text-muted">{t.unis.lead}</p>
      <div className="mb-5 flex flex-wrap gap-2 text-sm">
        <Link href="/universities" className={!country ? "btn" : "btn-ghost"}>{locale === "pl" ? "Wszystkie" : "All"}</Link>
        {Object.entries(COUNTRIES).map(([code, n]) => (
          <Link key={code} href={`/universities?country=${code}`} className={country === code ? "btn" : "btn-ghost"}>{n[locale]}</Link>
        ))}
      </div>
      {(data ?? []).length === 0 && <p className="card text-muted">{t.unis.empty}</p>}
      <ul className="space-y-2">
        {(data ?? []).map((u) => (
          <li key={u.id}>
            <Link href={`/universities/${u.id}`} className="card block hover:border-navy">
              <p className="font-medium">{u.name}</p>
              <p className="text-sm text-muted">{[u.city, COUNTRIES[u.country]?.[locale] ?? u.country].filter(Boolean).join(", ")}</p>
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
