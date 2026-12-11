import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/** Pages qui exigent un compte. Le dashboard reste public (test sans inscription). */
const PROTECTED = ["/onboarding"];

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const { pathname, searchParams } = request.nextUrl;

  const redirect = (path: string) => {
    const res = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach((cookie) => res.cookies.set(cookie));
    return res;
  };

  if (!user && PROTECTED.some((p) => pathname.startsWith(p))) {
    return redirect(`/auth?mode=login&next=${encodeURIComponent(pathname + request.nextUrl.search)}`);
  }
  if (user && pathname === "/auth" && searchParams.get("mode") !== "reset") {
    return redirect("/auth/continue");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/stripe/webhook|logos/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
