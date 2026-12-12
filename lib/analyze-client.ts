import type { ChartAnalysis, UsageInfo } from "@/lib/analysis";

export type AnalyzeError = { code: string; message: string };

/** Réduit l'image avant l'envoi : l'analyse reste lisible et Vercel limite le corps à 4,5 Mo. */
export async function shrinkImage(file: Blob, maxDim = 1800, quality = 0.88): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    return blob ?? file;
  } catch {
    return file;
  }
}

export async function requestAnalysis(file: Blob): Promise<{ analysis: ChartAnalysis; usage: UsageInfo }> {
  const body = new FormData();
  body.append("file", await shrinkImage(file), "chart.jpg");
  let res: Response;
  try {
    res = await fetch("/api/analyze", { method: "POST", body });
  } catch {
    throw { code: "network", message: "Connexion impossible. Vérifiez votre réseau et réessayez." } satisfies AnalyzeError;
  }
  const data = (await res.json().catch(() => null)) as { analysis?: ChartAnalysis; usage?: UsageInfo; error?: AnalyzeError } | null;
  if (!res.ok || !data?.analysis || !data.usage) {
    throw (data?.error ?? { code: "unknown", message: "L’analyse a échoué. Réessayez." }) satisfies AnalyzeError;
  }
  return { analysis: data.analysis, usage: data.usage };
}

/** Image en attente pendant la connexion Google (la page se recharge). */
const PENDING_KEY = "chartly-pending-chart";

export async function savePendingChart(file: Blob) {
  try {
    const small = await shrinkImage(file, 1500, 0.8);
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(small);
    });
    window.sessionStorage.setItem(PENDING_KEY, dataUrl);
    return true;
  } catch {
    return false;
  }
}

export async function takePendingChart(): Promise<Blob | null> {
  try {
    const dataUrl = window.sessionStorage.getItem(PENDING_KEY);
    if (!dataUrl) return null;
    window.sessionStorage.removeItem(PENDING_KEY);
    return await (await fetch(dataUrl)).blob();
  } catch {
    return null;
  }
}
