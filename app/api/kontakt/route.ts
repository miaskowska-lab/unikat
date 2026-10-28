import { NextResponse } from "next/server";

const DO_ADRESATA = "martamiaskowska15@gmail.com";
// Przed weryfikacją domeny w Resend wysyłamy z adresu onboarding@resend.dev;
// po dodaniu domeny unikatedu.com w Resend zmień na np. formularz@unikatedu.com
const NADAWCA = "Unikat <onboarding@resend.dev>";

export async function POST(req: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // brak klucza (np. lokalnie) - frontend przełącza się na mailto
    return NextResponse.json({ ok: false, reason: "no_key" }, { status: 503 });
  }

  let data: {
    role?: string;
    name?: string;
    email?: string;
    phone?: string;
    message?: string;
  };
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_json" }, { status: 400 });
  }

  const name = (data.name ?? "").trim().slice(0, 200);
  const email = (data.email ?? "").trim().slice(0, 200);
  const phone = (data.phone ?? "").trim().slice(0, 50);
  const message = (data.message ?? "").trim().slice(0, 5000);
  const role = data.role === "rodzic" ? "rodzic" : "uczeń/student";

  if (!name || !email || !email.includes("@")) {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  const text = [
    `Nowe zgłoszenie z formularza unikatedu.com`,
    ``,
    `Jestem: ${role}`,
    `Imię i nazwisko: ${name}`,
    `E-mail: ${email}`,
    `Telefon: ${phone || "nie podano"}`,
    ``,
    `Wiadomość:`,
    message || "(brak)",
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: NADAWCA,
      to: [DO_ADRESATA],
      reply_to: email,
      subject: `Darmowa konsultacja: ${name}`,
      text,
    }),
  });

  if (!res.ok) {
    return NextResponse.json({ ok: false, reason: "send_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
