import type { ChartAnalysis } from "@/lib/analysis";
import { ZONE_KINDS, buildPlan, type RawPlan } from "@/lib/chart-plan";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

const SYSTEM = `Tu es un analyste de marchés financiers. On te donne une capture d'écran d'un graphique de trading (TradingView, MetaTrader, cTrader, NinjaTrader, ProRealTime, Bybit, Binance ou autre).
Réponds en français, uniquement avec le JSON demandé.

Règles :
- Si l'image n'est pas un graphique de prix (chandeliers, barres ou courbe de marché), mets is_chart à false et explique en une phrase dans reason.
- Base-toi uniquement sur ce qui est visible : structure de marché (BOS, CHoCH, tendance, range), liquidité (creux ou sommets égaux, balayages), zones (order block, support, résistance, FVG).
- Lis les prix sur l'échelle de prix du graphique. Si l'échelle n'est pas lisible ou si aucun plan de trade cohérent n'existe, mets entry, stop et target à null et side à "Aucun".
- Long : stop < entry < target. Short : target < entry < stop. Sinon mets les trois niveaux à null.
- instrument : cherche le symbole dans le titre en haut à gauche, la légende, un onglet ou la barre d'outils (ex. XAUUSD, EURUSD, BTCUSDT, NAS100). Écris-le sans espace ni barre oblique (BTC/USDT devient BTCUSDT). null seulement s'il est vraiment illisible.
- timeframe : cherche l'intervalle à côté du symbole ou dans la barre des intervalles (1m, 5m, 15m, 1h, 4h, 1D, 1W). S'il n'est pas affiché, déduis-le de l'axe du temps (écart entre deux étiquettes de date ou d'heure, et nombre de bougies entre elles). Format : M1, M5, M15, M30, H1, H4, D1, W1. null si tu ne peux pas le déduire.
- probability : estimation prudente entre 20 et 85, jamais une certitude. confidence reflète la lisibilité de l'image et la clarté du signal.
- summary : 2 phrases maximum. risks : 3 éléments maximum, courts et concrets (événements, niveaux invalidants).
- Ne promets aucun gain. Tu fournis une lecture technique, pas un conseil en investissement.

Méthode pour le biais et le sens, à suivre dans cet ordre :
1. lecture : décris en une ou deux phrases les derniers sommets et creux visibles, de gauche à droite, et la dernière cassure de structure.
2. bias : Haussier si les sommets et les creux récents sont de plus en plus hauts, ou si une cassure haussière vient d'avoir lieu. Baissier s'ils sont de plus en plus bas, ou si une cassure baissière vient d'avoir lieu. Neutre si le prix évolue dans un range sans cassure claire. Juge la structure récente (le dernier quart du graphique environ), pas la forme de tout le graphique.
3. side : Long ou Short selon un scénario d'entrée cohérent avec le biais (retest d'une zone de demande, d'un order block ou d'un FVG haussier pour un Long ; d'une zone d'offre, d'un order block ou d'un FVG baissier pour un Short). Les deux sens sont également probables : n'aie aucune préférence par défaut et ne choisis pas Short par prudence. Un setup à contre-tendance n'est permis qu'après un changement de caractère (CHoCH) clairement visible.

Tracé sur l'image (pour dessiner l'analyse sur la capture) :
- Toutes les positions sont des entiers dans un repère de 0 à 1000 couvrant l'image entière : x = 0 à gauche, 1000 à droite ; y = 0 en haut, 1000 en bas.
- entry_y, stop_y, target_y : position verticale exacte des niveaux entry, stop et target (les mêmes que les prix lus sur l'échelle). Long : target_y < entry_y < stop_y. Short : stop_y < entry_y < target_y. Mets null si ces niveaux sont null.
- trade_x_start : position x de la dernière bougie visible, là où le plan démarre. trade_x_end : jusqu'où prolonger la boîte de trade vers la droite (1000 maximum), dans l'espace libre à droite s'il existe.
- zones : 0 à 6 zones réellement visibles sur le graphique, jamais inventées. kind : bullish_fvg, bearish_fvg, buyside_liquidity (liquidité au-dessus d'un sommet), sellside_liquidity (liquidité sous un creux), mss (cassure de structure) ou order_block. label : 1 à 3 mots (ex. Bullish FVG, MSS). Boîte : x_left, x_right, y_top, y_bottom (y_top < y_bottom). Pour une liquidité ou un mss, c'est une ligne horizontale : y_top et y_bottom identiques, de x_left à x_right sur la longueur de la ligne. price_top et price_bottom : prix lus sur l'échelle, null s'ils sont illisibles.
- path : 3 à 8 points {x, y}, de gauche à droite, de la trajectoire projetée du prix : de la dernière bougie jusqu'à la zone d'entrée, puis jusqu'à la cible. Liste vide si side est "Aucun".`;

const str = (nullable = false) => ({ type: "STRING", ...(nullable ? { nullable: true } : {}) });
const num = { type: "NUMBER", nullable: true };
const int = { type: "INTEGER", nullable: true };
const pos = { type: "INTEGER" };

const SCHEMA = {
  type: "OBJECT",
  properties: {
    is_chart: { type: "BOOLEAN" },
    reason: str(),
    instrument: str(true),
    timeframe: str(true),
    lecture: str(),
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
    entry_y: int,
    stop_y: int,
    target_y: int,
    trade_x_start: int,
    trade_x_end: int,
    zones: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          kind: { type: "STRING", enum: ZONE_KINDS },
          label: str(),
          x_left: pos,
          x_right: pos,
          y_top: pos,
          y_bottom: pos,
          price_top: num,
          price_bottom: num,
        },
        propertyOrdering: ["kind", "label", "x_left", "x_right", "y_top", "y_bottom", "price_top", "price_bottom"],
        required: ["kind", "label", "x_left", "x_right", "y_top", "y_bottom"],
      },
    },
    path: {
      type: "ARRAY",
      items: { type: "OBJECT", properties: { x: pos, y: pos }, propertyOrdering: ["x", "y"], required: ["x", "y"] },
    },
  },
  // Gemini trie les champs par ordre alphabétique si on ne précise rien : « bias » était alors écrit en premier,
  // avant toute lecture du graphique. Cet ordre force : identifier, lire la structure, puis conclure.
  propertyOrdering: [
    "is_chart", "reason", "instrument", "timeframe", "lecture", "structure", "liquidity", "zone", "bias", "side", "probability", "confidence",
    "entry", "stop", "target", "entry_y", "stop_y", "target_y", "trade_x_start", "trade_x_end", "zones", "path", "summary", "risks",
  ],
  required: ["is_chart", "reason", "lecture", "bias", "side", "structure", "liquidity", "zone", "probability", "confidence", "summary", "risks", "zones", "path"],
};

export type GeminiResult =
  | { ok: true; analysis: ChartAnalysis }
  | { ok: false; code: "config" | "not_chart" | "upstream" | "parse"; message: string };

type Raw = RawPlan & {
  is_chart?: boolean;
  reason?: string;
  lecture?: string;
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
    plan: buildPlan(raw, { side, entry: entry ?? null, stop: stop ?? null, target: target ?? null }),
  };
}

/* ── Appel à Gemini avec nouvelles tentatives ──
   Les erreurs 503 « ServiceUnavailable » (serveurs de Google surchargés) sont passagères : Google recommande de
   réessayer avec un délai croissant. Le total reste sous la limite de 60 s de la route (maxDuration). */
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL?.trim() || "";
const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const DEADLINE_MS = 56_000;
const MAX_ATTEMPTS = 3;
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type Attempt = { ok: true; res: Response } | { ok: false; kind: "timeout" | "network" | "http"; status?: number };

async function attemptOnce(model: string, body: string, key: string, timeoutMs: number): Promise<Attempt> {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.ok) return { ok: true, res };
    console.error("[gemini] HTTP", res.status, model, (await res.text()).slice(0, 300));
    return { ok: false, kind: "http", status: res.status };
  } catch (error) {
    const timeout = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    console.error("[gemini]", timeout ? "timeout" : "réseau", model, error instanceof Error ? error.message : error);
    return { ok: false, kind: timeout ? "timeout" : "network" };
  }
}

export async function analyzeChart(image: { mimeType: string; base64: string }): Promise<GeminiResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { ok: false, code: "config", message: "Clé Gemini manquante côté serveur." };

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [
      {
        role: "user",
        parts: [{ inlineData: { mimeType: image.mimeType, data: image.base64 } }, { text: "Analyse ce graphique." }],
      },
    ],
    generationConfig: { responseMimeType: "application/json", responseSchema: SCHEMA, maxOutputTokens: 8192 },
  });

  const started = Date.now();
  let res: Response | null = null;
  let failure: Extract<Attempt, { ok: false }> = { ok: false, kind: "network" };

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const remaining = DEADLINE_MS - (Date.now() - started);
    if (remaining < 5_000) break;
    // 3e essai : modèle de secours si GEMINI_FALLBACK_MODEL est défini
    const model = attempt === MAX_ATTEMPTS - 1 && FALLBACK_MODEL ? FALLBACK_MODEL : GEMINI_MODEL;
    const result = await attemptOnce(model, body, key, attempt === 0 ? Math.min(remaining, 40_000) : remaining);
    if (result.ok) {
      res = result.res;
      break;
    }
    failure = result;
    if (result.kind === "http" && !RETRYABLE.has(result.status ?? 0)) break; // 400, 401, 403… : inutile de réessayer
    if (attempt < MAX_ATTEMPTS - 1) await sleep(1_200 * (attempt + 1));
  }

  if (!res) {
    const busy = failure.kind === "http" && (failure.status === 503 || failure.status === 429);
    const message = busy
      ? "Les serveurs d'analyse sont très sollicités en ce moment. Réessayez dans une minute."
      : failure.kind === "timeout"
        ? "L'analyse a pris trop de temps. Réessayez, ou importez une capture plus légère."
        : "Le service d'analyse est momentanément indisponible. Réessayez dans un instant.";
    return { ok: false, code: "upstream", message };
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
