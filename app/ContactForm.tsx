"use client";

import { useState } from "react";
import type { Lang } from "./JourneyMap";

const KONTAKT_EMAIL = "martamiaskowska15@gmail.com";

const T = {
  title: { pl: "Zajmie Ci to mniej niż minutę", en: "It takes less than a minute" },
  sub: {
    pl: "Zostaw kontakt, odezwiemy się w ciągu 24 godzin.",
    en: "Leave your details and we'll get back to you within 24 hours.",
  },
  student: { pl: "Jestem uczniem", en: "I'm a student" },
  parent: { pl: "Jestem rodzicem", en: "I'm a parent" },
  name: { pl: "Imię i nazwisko", en: "Full name" },
  email: { pl: "Adres e-mail", en: "Email address" },
  phone: { pl: "Numer telefonu", en: "Phone number" },
  message: {
    pl: "Np. kierunek studiów, kraj, uczelnia lub pytanie",
    en: "E.g. your major, country, university or a question",
  },
  consent1: { pl: "Potwierdzam zapoznanie się z", en: "I confirm I have read the" },
  policy: { pl: "Polityką prywatności", en: "Privacy Policy" },
  consent2: {
    pl: "i wyrażam zgodę na przetwarzanie podanych danych w celu kontaktu w sprawie konsultacji. Jeśli masz mniej niż 16 lat, formularz powinien wysłać Twój rodzic lub opiekun.",
    en: "and consent to the processing of my data to contact me about the consultation. If you are under 16, a parent or guardian should submit this form.",
  },
  send: { pl: "Wyślij formularz", en: "Send the form" },
  sending: { pl: "Wysyłanie...", en: "Sending..." },
  free: {
    pl: "Konsultacja jest w 100% bezpłatna i bez zobowiązań.",
    en: "The consultation is 100% free with no strings attached.",
  },
  thanksTitle: { pl: "Dziękujemy!", en: "Thank you!" },
  thanks: {
    pl: "Twoje zgłoszenie dotarło. Odezwiemy się w ciągu 24 godzin.",
    en: "We got your message and will reply within 24 hours.",
  },
  error: {
    pl: "Coś poszło nie tak. Napisz bezpośrednio:",
    en: "Something went wrong. Email us directly:",
  },
  mailSubject: {
    pl: "Darmowa konsultacja: studia za granicą",
    en: "Free consultation: studying abroad",
  },
};

export default function ContactForm({ lang = "pl" }: { lang?: Lang }) {
  const [role, setRole] = useState<"uczen" | "rodzic">("uczen");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const t = (x: Record<Lang, string>) => x[lang];

  function mailtoFallback() {
    const body = [
      `Jestem: ${role === "uczen" ? "uczniem/studentem" : "rodzicem"}`,
      `Imię: ${name}`,
      `E-mail: ${email}`,
      `Telefon: ${phone}`,
      "",
      message,
    ].join("\n");
    window.location.href = `mailto:${KONTAKT_EMAIL}?subject=${encodeURIComponent(
      t(T.mailSubject),
    )}&body=${encodeURIComponent(body)}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/kontakt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, name, email, phone, message }),
      });
      if (res.ok) {
        setStatus("sent");
        return;
      }
      const data = await res.json().catch(() => null);
      if (data?.reason === "no_key") {
        mailtoFallback();
        setStatus("idle");
        return;
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  const inputClass =
    "w-full rounded-lg border border-line bg-white px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-navy";

  if (status === "sent") {
    return (
      <div className="rounded-xl bg-background p-8 text-center text-foreground shadow-2xl">
        <h3 className="text-2xl font-extrabold">{t(T.thanksTitle)}</h3>
        <p className="mt-3 text-muted">{t(T.thanks)}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-background p-6 text-foreground shadow-2xl sm:p-8"
    >
      <h3 className="text-xl font-bold">{t(T.title)}</h3>
      <p className="mt-1 text-sm text-muted">{t(T.sub)}</p>

      <div className="mt-5 flex rounded-xl bg-line/60 p-1 text-sm font-semibold">
        <button
          type="button"
          onClick={() => setRole("uczen")}
          className={`flex-1 rounded-xl px-4 py-2.5 transition ${
            role === "uczen" ? "bg-white shadow" : "text-muted"
          }`}
        >
          {t(T.student)}
        </button>
        <button
          type="button"
          onClick={() => setRole("rodzic")}
          className={`flex-1 rounded-xl px-4 py-2.5 transition ${
            role === "rodzic" ? "bg-white shadow" : "text-muted"
          }`}
        >
          {t(T.parent)}
        </button>
      </div>

      <div className="mt-4 space-y-3">
        <input
          className={inputClass}
          placeholder={t(T.name)}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          className={inputClass}
          type="email"
          placeholder={t(T.email)}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className={inputClass}
          type="tel"
          placeholder={t(T.phone)}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <textarea
          className={`${inputClass} min-h-24 resize-y`}
          placeholder={t(T.message)}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <label className="mt-4 flex items-start gap-2.5 text-xs text-muted">
        <input type="checkbox" required className="mt-0.5 accent-navy" />
        <span>
          {t(T.consent1)}{" "}
          <a
            href="/polityka-prywatnosci"
            className="underline underline-offset-2 hover:text-foreground"
          >
            {t(T.policy)}
          </a>{" "}
          {t(T.consent2)}
        </span>
      </label>

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-5 w-full rounded-xl bg-accent px-5 py-4 font-bold text-navy-deep transition hover:bg-accent-dark disabled:opacity-60"
      >
        {status === "sending" ? t(T.sending) : t(T.send)}
      </button>
      {status === "error" && (
        <p className="mt-3 text-center text-xs font-semibold text-red-600">
          {t(T.error)} {KONTAKT_EMAIL}
        </p>
      )}
      <p className="mt-3 text-center text-xs text-muted">{t(T.free)}</p>
    </form>
  );
}
