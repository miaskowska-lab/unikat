import { htmlToText } from "./facts.ts";

/** Fetch an official page as plain text. Only https, 15 s timeout, 3 MB cap. */
export async function fetchPageText(url: string): Promise<{ status: number; text: string }> {
  if (!url.startsWith("https://")) throw new Error("Only https sources");
  const res = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(15_000),
    headers: { "user-agent": "UnikatSourceCheck/1.0 (+https://unikatedu.com)", accept: "text/html,application/xhtml+xml" },
  });
  const body = (await res.text()).slice(0, 3_000_000);
  return { status: res.status, text: htmlToText(body) };
}
