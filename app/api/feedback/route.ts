import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveAccount } from "@/lib/usage";

const OPINIONS = new Set(["tres_bien", "bien", "moyen", "decevant"]);
const BLOCKERS = new Set(["prix", "precision", "fonctions", "tester_plus", "pas_trader", "rien"]);

export async function POST(request: NextRequest) {
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ ok: false }, { status: 503 });

  const body = (await request.json().catch(() => null)) as {
    sessionId?: string;
    opinion?: string;
    blockers?: string[];
    comment?: string;
    page?: string;
  } | null;
  if (!body) return NextResponse.json({ ok: false }, { status: 400 });

  const sessionId = typeof body.sessionId === "string" ? body.sessionId.slice(0, 64) : null;
  const opinion = body.opinion && OPINIONS.has(body.opinion) ? body.opinion : null;
  const blockers = Array.isArray(body.blockers) ? body.blockers.filter((b) => BLOCKERS.has(b)).slice(0, 6) : [];
  const comment = typeof body.comment === "string" ? body.comment.trim().slice(0, 1000) : "";
  if (!opinion && blockers.length === 0 && !comment) return NextResponse.json({ ok: false }, { status: 400 });

  if (sessionId) {
    const { count } = await admin.from("feedback").select("id", { count: "exact", head: true }).eq("session_id", sessionId);
    if ((count ?? 0) >= 3) return NextResponse.json({ ok: true });
  }

  const account = await resolveAccount(request);
  const { error } = await admin.from("feedback").insert({
    user_id: account.user?.id ?? null,
    session_id: sessionId,
    opinion,
    blockers,
    comment: comment || null,
    page: typeof body.page === "string" ? body.page.slice(0, 200) : null,
  });
  if (error) {
    console.error("[feedback] insert", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
