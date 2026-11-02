// Plain-text email through Resend. Without a key (local, preview) the message
// is logged instead of sent, so jobs can be dry-run safely.

export async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email dry-run] to=${to.replace(/(.).*@/, "$1***@")} subject=${subject}\n${text}`);
    return true;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "Unikat <plan@unikatedu.com>", to, subject, text }),
  });
  return res.ok;
}

export function isCron(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret) && request.headers.get("authorization") === `Bearer ${secret}`;
}
