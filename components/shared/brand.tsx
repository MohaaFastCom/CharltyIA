import { Wordmark } from "@/components/shared/wordmark";

export function Glyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M5.4 10h1.2v2H8v7H6.6v2H5.4v-2H4v-7h1.4zM11.4 6h1.2v2H14v8h-1.4v2h-1.2v-2H10V8h1.4zM17.4 2h1.2v2H20v9h-1.4v2h-1.2v-2H16V4h1.4z" />
    </svg>
  );
}

export function Logo({ className = "h-[17px]" }: { className?: string }) {
  return <Wordmark className={`w-auto ${className}`} candles="#c8a46e" />;
}
