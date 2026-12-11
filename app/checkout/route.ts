import { NextResponse, type NextRequest } from "next/server";
import { checkoutUrl, isInterval, isPlanId } from "@/lib/plans";
import { createClient } from "@/lib/supabase/server";

/** /checkout?plan=pro&interval=year : exige un compte, puis redirige vers Stripe avec l'identifiant utilisateur. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const plan = searchParams.get("plan");
  const interval = searchParams.get("interval");
  if (!isPlanId(plan) || !isInterval(interval)) return NextResponse.redirect(`${origin}/#pricing`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const back = `/checkout?plan=${plan}&interval=${interval}`;
    return NextResponse.redirect(`${origin}/auth?mode=signup&next=${encodeURIComponent(back)}`);
  }
  return NextResponse.redirect(checkoutUrl(plan, interval, { id: user.id, email: user.email }));
}
