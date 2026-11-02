import { buildCalendar } from "@/lib/calendar/ics";
import { createAdminClient } from "@/lib/supabase/admin";

// Calendar apps can't log in, so the feed is protected by a long random token
// that the student can rotate in settings.
export async function GET(_: Request, { params }: RouteContext<"/api/calendar/[token]">) {
  const { token } = await params;
  const clean = token.replace(/\.ics$/, "");
  if (!/^[0-9a-f]{48}$/.test(clean)) return new Response("Not found", { status: 404 });

  const db = createAdminClient();
  const { data: profile } = await db.from("profiles").select("id, locale").eq("calendar_token", clean).maybeSingle();
  if (!profile) return new Response("Not found", { status: 404 });

  const { data: tasks } = await db.from("tasks").select("id, title, details, link, due_date").eq("user_id", profile.id).eq("status", "todo").order("due_date");
  const app = process.env.NEXT_PUBLIC_APP_URL ?? "https://app.unikatedu.com";
  const ics = buildCalendar(
    "Unikat",
    (tasks ?? []).map((t) => ({
      uid: t.id,
      date: t.due_date,
      title: t.title,
      description: [t.details, `${app}/plan`].filter(Boolean).join("\n"),
      url: t.link,
    })),
    new Date(),
  );
  return new Response(ics, {
    headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "private, max-age=900", "x-robots-tag": "noindex" },
  });
}
