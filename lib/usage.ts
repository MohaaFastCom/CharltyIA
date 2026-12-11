import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import type { AccountUser, UsageInfo } from "@/lib/analysis";
import { isPlanId, QUOTAS, type Tier } from "@/lib/plans";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type Account = {
  user: AccountUser | null;
  tier: Tier;
  ipHash: string;
};

export function hashIp(request: NextRequest | Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  return createHash("sha256")
    .update(`${ip}|${process.env.IP_HASH_SALT ?? "chartly"}`)
    .digest("hex")
    .slice(0, 32);
}

export async function resolveAccount(request: NextRequest | Request): Promise<Account> {
  const ipHash = hashIp(request);
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { user: null, tier: "guest", ipHash };

    const meta = user.user_metadata as { full_name?: string; name?: string } | undefined;
    const info: AccountUser = { id: user.id, email: user.email ?? null, name: meta?.full_name ?? meta?.name ?? null };

    const { data: sub } = await supabase
      .from("subscriptions")
      .select("plan,status")
      .eq("user_id", user.id)
      .maybeSingle();
    const paid = sub && (sub.status === "active" || sub.status === "trialing") && isPlanId(sub.plan);
    return { user: info, tier: paid ? (sub.plan as Tier) : "free", ipHash };
  } catch {
    return { user: null, tier: "guest", ipHash };
  }
}

export async function getUsage(account: Account): Promise<UsageInfo> {
  const quota = QUOTAS[account.tier];
  const admin = createAdminClient();
  let used = 0;
  if (admin) {
    const since = new Date(Date.now() - (quota.window === "day" ? 24 : 24 * 30) * 3600 * 1000).toISOString();
    let query = admin.from("analyses").select("id", { count: "exact", head: true }).gte("created_at", since);
    query = account.user ? query.eq("user_id", account.user.id) : query.is("user_id", null).eq("ip_hash", account.ipHash);
    const { count } = await query;
    used = count ?? 0;
  }
  return { tier: account.tier, used, limit: quota.limit, remaining: Math.max(0, quota.limit - used), window: quota.window };
}
