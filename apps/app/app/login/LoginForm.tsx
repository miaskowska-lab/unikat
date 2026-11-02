"use client";

import { useActionState } from "react";
import { sendLink } from "./actions";
import type { Messages } from "@/lib/i18n";

export function LoginForm({ t }: { t: Messages["login"] }) {
  const [state, action, pending] = useActionState(sendLink, null);
  if (state?.status === "sent") return <p className="card">{t.sent}</p>;
  return (
    <form action={action} className="space-y-3">
      <label className="block text-sm text-muted" htmlFor="email">{t.email}</label>
      <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      <button className="btn w-full" disabled={pending}>{t.send}</button>
      {state?.status === "error" && <p className="text-sm text-warn">{t.error}</p>}
      {state?.status === "invalid" && <p className="text-sm text-warn">{t.email}?</p>}
    </form>
  );
}
