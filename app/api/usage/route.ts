import { NextResponse, type NextRequest } from "next/server";
import { getUsage, resolveAccount } from "@/lib/usage";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const account = await resolveAccount(request);
  const usage = await getUsage(account);
  return NextResponse.json({ user: account.user, usage }, { headers: { "Cache-Control": "no-store" } });
}
