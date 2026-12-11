import type { ChartAnalysis } from "@/lib/analysis";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

const SYSTEM = `Tu es un analyste de marchés financiers. On te donne une capture d'écran d'un graphique de trading (TradingView, MetaTrader, cTrader, NinjaTrader, ProRealTime, Bybit, Binance ou autre).
Réponds en français, uniquement avec le JSON demandé.

Règles :
- Si l'image n'est pas un graphique de prix (chandeliers, barres ou courbe de marché), mets is_chart à false et explique en une phrase dans reason.
- Base-toi uniquement sur ce qui est visible : structure de marché (BOS, CHoCH, tendance, range), liquidité (creux ou sommets égaux, balayages), zones (order block, support, résistance, FVG).
- Lis les prix sur l'échelle de prix du graphique. Si l'échelle n'est pas lisible ou si aucun plan de trade cohérent n'existe, mets entry, stop et target à null et side à "Aucun".
- Long : stop < entry < target. Short : target < entry < stop. Sinon mets les trois niveaux à null.
- instrument et timeframe : recopie ce qui est affiché (ex. XAUUSD, H1), sinon null.
- probability : estimation prudente entre 20 et 85, jamais une certitude. confidence reflète la lisibilité de l'image et la clarté du signal.
- summary : 2 phrases maximum. risks : 3 éléments maximum, courts et concrets (événements, niveaux invalidants).
- Ne promets aucun gain. Tu fournis une lecture technique, pas un conseil en investissement.`;

const str = (nullable = false) => ({ type: "STRING", ...(nullable ? { nullable: true } : {}) });
const num = { type: "NUMBER", nullable: true };

const SCHEMA = {
  type: "OBJECT",
  properties: {
    is_chart: { type: "BOOLEAN" },
    reason: str(),
    instrument: str(true),
    timeframe: str(true),
    bias: { type: "STRING", enum: ["Haussier", "Baissier", "Neutre"] },
    side: { type: "STRING", enum: ["Long", "Short", "Aucun"] },
    structure: str(),
    liquidity: str(),
    zone: str(),
    probability: { type: "INTEGER" },
    confidence: { type: "STRING", enum: ["Faible", "Moyenne", "Élevée"] },
    entry: num,
    stop: num,
    target: num,
    summary: str(),
    risks: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["is_chart", "reason", "bias", "side", "structure", "liquidity", "zone", "probability", "confidence", "summary", "risks"],
};

export type GeminiResult =
  | { ok: true; analysis: ChartAnalysis }
  | { ok: false; code: "config" | "not_chart" | "upstream" | "parse"; message: string };

type Raw = {
  is_chart?: boolean;
  reason?: string;
  instrument?: string | null;
  timeframe?: string | null;
  bias?: string;
  side?: string;
  structure?: string;
  liquidity?: string;
  zone?: string;
  probability?: number;
  confidence?: string;
  entry?: number | null;
  stop?: number | null;
  target?: number | null;
  summary?: string;
  risks?: string[];
};

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function normalize(raw: Raw): ChartAnalysis {
  const bias = raw.bias === "Haussier" || raw.bias === "Baissier" ? raw.bias : "Neutre";
  let side: ChartAnalysis["side"] = raw.side === "Long" || raw.side === "Short" ? raw.side : "Aucun";
  let { entry = null, stop = null, target = null } = raw;
  const valid =
    finite(entry) &&
    finite(stop) &&
    finite(target) &&
    ((side === "Long" && stop < entry && entry < target) || (side === "Short" && target < entry && entry < stop));
  if (!valid) {
    entry = stop = target = null;
    side = "Aucun";
  }
  return {
    instrument: raw.instrument?.trim() || null,
    timeframe: raw.timeframe?.trim() || null,
    bias,
    side,
    structure: raw.structure?.trim() || "Non déterminée",
    liquidity: raw.liquidity?.trim() || "Non déterminée",
    zone: raw.zone?.trim() || "Non déterminée",
    probability: Math.min(85, Math.max(20, Math.round(finite(raw.probability) ? raw.probability : 50))),
    confidence: raw.confidence === "Élevée" || raw.confidence === "Moyenne" ? raw.confidence : "Faible",
    entry: entry ?? null,
    stop: stop ?? null,
    target: target ?? null,
    summary: raw.summary?.trim() || "",
    risks: Array.isArray(raw.risks) ? raw.risks.filter((r) => typeof r === "string" && r.trim()).slice(0, 3) : [],
  };
}

export async function analyzeChart(image: { mimeType: string; base64: string }): Promise<GeminiResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { ok: false, code: "config", message: "Clé Gemini manquante côté serveur." };

  let res: Response;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [
          {
            role: "user",
            parts: [{ inlineData: { mimeType: image.mimeType, data: image.base64 } }, { text: "Analyse ce graphique." }],
          },
        ],
        generationConfig: { responseMimeType: "application/json", responseSchema: SCHEMA, maxOutputTokens: 8192 },
      }),
      signal: AbortSignal.timeout(55_000),
    });
  } catch {
    return { ok: false, code: "upstream", message: "Le service d'analyse ne répond pas. Réessayez dans un instant." };
  }

  if (!res.ok) {
    console.error("[gemini] HTTP", res.status, (await res.text()).slice(0, 300));
    return { ok: false, code: "upstream", message: "Le service d'analyse est indisponible. Réessayez dans un instant." };
  }

  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    promptFeedback?: { blockReason?: string };
  };
  const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) {
    return { ok: false, code: "parse", message: "L'image n'a pas pu être analysée. Essayez une autre capture." };
  }

  let raw: Raw;
  try {
    raw = JSON.parse(text) as Raw;
  } catch {
    return { ok: false, code: "parse", message: "La réponse d'analyse est illisible. Réessayez." };
  }
  if (raw.is_chart === false) {
    return { ok: false, code: "not_chart", message: raw.reason?.trim() || "Cette image ne ressemble pas à un graphique de trading." };
  }
  return { ok: true, analysis: normalize(raw) };
}
