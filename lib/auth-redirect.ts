/** N'accepte que les chemins internes, pour éviter les redirections ouvertes. */
export function safeNext(value: string | null | undefined, fallback = "/dashboard?welcome") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}
