import Link from "next/link";
import type { Messages } from "@/lib/i18n";

export function Wordmark() {
  return (
    <span className="text-xl font-semibold tracking-tight">
      <span className="text-navy">uni</span>kat
    </span>
  );
}

export function Shell({ t, children, isAdmin = false }: { t: Messages; children: React.ReactNode; isAdmin?: boolean }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-4 pb-16">
      <header className="flex items-center justify-between py-5">
        <Link href="/plan"><Wordmark /></Link>
        <nav className="flex gap-4 text-sm text-muted">
          <Link href="/plan" className="hover:text-navy">{t.nav.plan}</Link>
          <Link href="/match" className="hover:text-navy">{t.nav.match}</Link>
          <Link href="/universities" className="hover:text-navy">{t.nav.universities}</Link>
          {isAdmin && <Link href="/admin/review" className="hover:text-navy">Review</Link>}
          <Link href="/settings" className="hover:text-navy">{t.nav.settings}</Link>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

/** "Source · verified 05.10.2026": shown under every number. */
export function SourceLink({ url, verifiedAt, label }: { url: string | null; verifiedAt: string | null; label: string }) {
  if (!url) return null;
  const date = verifiedAt ? verifiedAt.split("-").reverse().join(".") : "";
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted underline decoration-line underline-offset-2 hover:text-navy">
      {label}{date ? ` · ${date}` : ""}
    </a>
  );
}
