"use client";

import { useRouter } from "next/navigation";
import { setLocale } from "@/app/login/actions";

export function LocaleSwitch({ locale }: { locale: "pl" | "en" }) {
  const router = useRouter();
  const pick = async (l: "pl" | "en") => {
    await setLocale(l);
    router.refresh();
  };
  return (
    <div className="flex gap-2 text-sm">
      {(["pl", "en"] as const).map((l) => (
        <button key={l} type="button" onClick={() => pick(l)} className={l === locale ? "font-semibold text-navy" : "text-muted hover:text-navy"}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
