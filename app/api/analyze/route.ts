import { NextResponse, type NextRequest } from "next/server";
import { GEMINI_MODEL, analyzeChart } from "@/lib/gemini";
import { createAdminClient } from "@/lib/supabase/admin";
import { FREE_RULE } from "@/lib/plans";
import { getUsage, resolveAccount } from "@/lib/usage";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 4_000_000; // Vercel refuse les corps de requête au-delà de 4,5 Mo
const TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

const fail = (status: number, code: string, message: string, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ error: { code, message }, ...extra }, { status });

export async function POST(request: NextRequest) {
  const admin = createAdminClient();
  if (!admin || !process.env.GEMINI_API_KEY) {
    return fail(503, "config", "Le service d'analyse n'est pas encore configuré.");
  }

  const account = await resolveAccount(request);
  const before = await getUsage(account);
  if (before.remaining <= 0) {
    const trialOver = account.tier === "free" && !!account.trialEndsAt && Date.now() > Date.parse(account.trialEndsAt);
    const message =
      account.tier === "guest"
        ? `Vous avez utilisé vos analyses sans compte du jour. Créez un compte pour continuer : ${FREE_RULE}`
        : trialOver
          ? "Votre semaine d’essai gratuite est terminée. Passez à un abonnement payant pour continuer à analyser."
          : account.tier === "free"
            ? "Vous avez utilisé vos 5 analyses gratuites du jour. Elles reviennent d’ici 24 h, ou passez à un abonnement pour analyser davantage."
            : "Vous avez atteint votre limite de ce mois.";
    return fail(429, "quota", message, { usage: before });
  }

  let file: File | null = null;
  try {
    const form = await request.formData();
    const entry = form.get("file");
    file = entry instanceof File ? entry : null;
  } catch {
    return fail(400, "bad_request", "Envoi invalide.");
  }
  if (!file || !TYPES.has(file.type)) return fail(400, "bad_file", "Importez une image PNG, JPG ou WebP.");
  if (file.size > MAX_BYTES) return fail(413, "too_large", "Image trop lourde. Réduisez sa taille et réessayez.");

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const result = await analyzeChart({ mimeType: file.type, base64 });
  if (!result.ok) {
    const status = result.code === "not_chart" ? 422 : result.code === "config" ? 503 : 502;
    return fail(status, result.code, result.message);
  }

  const a = result.analysis;
  const { error } = await admin.from("analyses").insert({
    user_id: account.user?.id ?? null,
    ip_hash: account.user ? null : account.ipHash,
    instrument: a.instrument,
    timeframe: a.timeframe,
    bias: a.bias,
    side: a.side,
    probability: a.probability,
    entry: a.entry,
    stop: a.stop,
    target: a.target,
    model: GEMINI_MODEL,
  });
  if (error) console.error("[analyses] insert", error.message);

  const used = before.used + 1;
  return NextResponse.json({ analysis: a, usage: { ...before, used, remaining: Math.max(0, before.limit - used) } });
}
