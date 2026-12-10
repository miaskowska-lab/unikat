"use client";

import { useActionState, useState } from "react";
import { saveOnboarding } from "./actions";
import type { Messages } from "@/lib/i18n";

type Props = { t: Messages["onboarding"]; countries: { code: string; name: string }[]; defaults: Record<string, unknown> | null };

// Five questions, one per screen. All fields stay in one form so the last
// screen submits everything at once.
export function Steps({ t, countries, defaults }: Props) {
  const [step, setStep] = useState(0);
  const [state, action, pending] = useActionState(saveOnboarding, undefined);
  const [minor, setMinor] = useState(Boolean(defaults?.is_minor));
  const [budgetUnknown, setBudgetUnknown] = useState(defaults ? defaults.budget_per_year_eur == null : false);
  const [budget, setBudget] = useState(Number(defaults?.budget_per_year_eur ?? 20000));
  const [other, setOther] = useState(Boolean(defaults?.other_countries));
  const last = 4;

  const radio = (name: string, value: string, label: string, checked?: boolean) => (
    <label key={value} className="card flex cursor-pointer items-center gap-3 has-checked:border-navy">
      <input type="radio" name={name} value={value} defaultChecked={checked} required className="accent-navy" />
      {label}
    </label>
  );
  const screen = (i: number, title: string, body: React.ReactNode, hint?: string) => (
    <fieldset className={step === i ? "space-y-3" : "hidden"}>
      <legend className="mb-1 text-2xl font-semibold">{title}</legend>
      {hint && <p className="mb-3 text-sm text-muted">{hint}</p>}
      {body}
    </fieldset>
  );

  return (
    <form action={action} className="space-y-8">
      <p className="text-sm text-muted">{step + 1} / {last + 1}</p>
      {screen(0, t.role, <div className="space-y-2">{radio("role", "student", t.student, defaults?.role !== "parent")}{radio("role", "parent", t.parent, defaults?.role === "parent")}</div>)}
      {screen(1, t.year, <div className="grid grid-cols-4 gap-2">{[1, 2, 3, 4].map((y) => radio("year", String(y), String(y), defaults?.year_of_school === y))}</div>, t.yearHint)}
      {screen(2, t.curriculum, <div className="space-y-2">{radio("curriculum", "ib", t.ib, defaults?.curriculum === "ib")}{radio("curriculum", "matura", t.matura, defaults?.curriculum === "matura")}{radio("curriculum", "other", t.other, defaults?.curriculum === "other")}</div>)}
      {screen(3, t.countries,
        <div className="grid grid-cols-2 gap-2">
          {countries.map((c) => (
            <label key={c.code} className="card flex cursor-pointer items-center gap-3 has-checked:border-navy">
              <input type="checkbox" name="countries" value={c.code} defaultChecked={(defaults?.target_countries as string[] | undefined)?.includes(c.code)} className="accent-navy" />
              {c.name}
            </label>
          ))}
          <label className="card flex cursor-pointer items-center gap-3 has-checked:border-navy">
            <input type="checkbox" checked={other} onChange={(e) => setOther(e.target.checked)} className="accent-navy" />
            {t.otherCountry}
          </label>
          {other && <input name="other_countries" required maxLength={200} placeholder={t.otherCountryHint}
            defaultValue={String(defaults?.other_countries ?? "")} className="input col-span-2" />}
        </div>, t.countriesHint)}
      {screen(4, t.budget,
        <div className="space-y-4">
          <input type="hidden" name="budget" value={budgetUnknown ? "unknown" : budget} />
          <p className="text-3xl font-semibold">{budgetUnknown ? "?" : `${budget.toLocaleString("pl-PL")} €`}</p>
          <input type="range" min={0} max={90000} step={2500} value={budget} disabled={budgetUnknown}
            onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-navy" aria-label={t.budget} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={budgetUnknown} onChange={(e) => setBudgetUnknown(e.target.checked)} className="accent-navy" />
            {t.budgetUnknown}
          </label>
          <hr className="border-line" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="minor" checked={minor} onChange={(e) => setMinor(e.target.checked)} className="accent-navy" />
            {t.minor}
          </label>
          {minor && <input name="parent_email" type="email" required placeholder={t.parentEmail} defaultValue={String(defaults?.parent_email ?? "")} className="input" />}
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="consent" required className="mt-1 accent-navy" />
            <span>
              {t.consent}{" "}
              <a href="https://unikatedu.com/polityka-prywatnosci" target="_blank" rel="noopener noreferrer" className="underline">{t.privacy}</a>
            </span>
          </label>
        </div>, t.budgetHint)}

      {state?.error && <p className="text-sm text-warn">{state.error === "parent_email" ? t.parentEmail : state.error === "consent" ? t.consent : "Error"}</p>}

      <div className="flex justify-between">
        {step > 0 ? <button type="button" className="btn-ghost" onClick={() => setStep(step - 1)}>{t.back}</button> : <span />}
        {step < last
          ? <button type="button" className="btn" onClick={(e) => {
              const fs = e.currentTarget.form?.querySelectorAll("fieldset")[step];
              const inputs = fs ? Array.from(fs.querySelectorAll("input")) : [];
              if (inputs.every((i) => i.checkValidity())) setStep(step + 1);
              else inputs.find((i) => !i.checkValidity())?.reportValidity();
            }}>{t.next}</button>
          : <button className="btn" disabled={pending}>{t.finish}</button>}
      </div>
    </form>
  );
}
