import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth-redirect";
import { createClient } from "@/lib/supabase/server";

/** Après connexion : onboarding si le profil trader n'existe pas encore, sinon destination. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.redirect(`${origin}/auth?mode=login&next=${encodeURIComponent(next)}`);
  if (next.startsWith("/auth")) return NextResponse.redirect(`${origin}${next}`);

  const { data } = await supabase.from("trader_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!data) return NextResponse.redirect(`${origin}/onboarding?next=${encodeURIComponent(next)}`);
  return NextResponse.redirect(`${origin}${next}`);
}
