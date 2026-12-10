"use client";

import { useActionState } from "react";
import { runMatch } from "./actions";
import type { Messages } from "@/lib/i18n";

type Props = { t: Messages["match"]; defaults: { major: string; grades: string; tests: string } };

export function MatchForm({ t, defaults }: Props) {
  const [state, action, pending] = useActionState(runMatch, undefined);
  const priority = (value: keyof Messages["match"]["priorities"]) => (
    <label key={value} className="card flex cursor-pointer items-center gap-3 has-checked:border-navy">
      <input type="checkbox" name="priorities" value={value} className="accent-navy" />
      {t.priorities[value]}
    </label>
  );

  return (
    <form action={action} className="space-y-5">
      <label className="block space-y-1">
        <span className="font-medium">{t.major}</span>
        <input name="major" required maxLength={120} defaultValue={defaults.major} placeholder={t.majorHint} className="input" />
      </label>
      <label className="block space-y-1">
        <span className="font-medium">{t.grades}</span>
        <textarea name="grades" required maxLength={600} rows={3} defaultValue={defaults.grades} placeholder={t.gradesHint} className="input" />
      </label>
      <label className="block space-y-1">
        <span className="font-medium">{t.tests}</span>
        <input name="tests" maxLength={300} defaultValue={defaults.tests} placeholder={t.testsHint} className="input" />
      </label>
      <fieldset className="space-y-2">
        <legend className="mb-1 font-medium">{t.prioritiesTitle}</legend>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {(["low_cost", "scholarships", "prestige", "big_city", "practical", "small_classes"] as const).map(priority)}
        </div>
      </fieldset>
      <label className="block space-y-1">
        <span className="font-medium">{t.about}</span>
        <textarea name="about" maxLength={1000} rows={3} placeholder={t.aboutHint} className="input" />
      </label>
      <p className="text-xs text-muted">{t.privacyNote}</p>
      {state?.error && <p className="text-sm text-warn">{t.errors[state.error]}</p>}
      <button className="btn w-full" disabled={pending}>{pending ? t.thinking : t.submit}</button>
    </form>
  );
}
