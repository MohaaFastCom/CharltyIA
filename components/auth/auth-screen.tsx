"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Mail } from "lucide-react";
import { ChromeArcs } from "@/components/ui/chrome-arcs";
import { Logo } from "@/components/shared/brand";
import { safeNext } from "@/lib/auth-redirect";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup" | "forgot" | "reset";

const COPY: Record<Mode, { title: string; text: string; cta: string }> = {
  login: { title: "Heureux de vous revoir", text: "Accédez à votre compte et reprenez l’analyse de vos graphiques.", cta: "Se connecter" },
  signup: { title: "Créez votre compte", text: "5 analyses par jour, sans carte bancaire.", cta: "Créer mon compte" },
  forgot: { title: "Mot de passe oublié", text: "Entrez votre e-mail. Nous vous envoyons un lien pour en choisir un nouveau.", cta: "Envoyer le lien" },
  reset: { title: "Nouveau mot de passe", text: "Choisissez un mot de passe d’au moins 8 caractères.", cta: "Enregistrer" },
};

function translate(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "E-mail ou mot de passe incorrect.";
  if (m.includes("email not confirmed")) return "Confirmez d’abord votre e-mail avec le lien que nous vous avons envoyé.";
  if (m.includes("already registered")) return "Un compte existe déjà avec cet e-mail. Connectez-vous.";
  if (m.includes("password should be at least")) return "Le mot de passe doit contenir au moins 8 caractères.";
  if (m.includes("rate limit") || m.includes("too many")) return "Trop de tentatives. Patientez une minute avant de réessayer.";
  if (m.includes("same password")) return "Choisissez un mot de passe différent de l’ancien.";
  if (m.includes("session")) return "Le lien a expiré. Demandez-en un nouveau.";
  return "Une erreur est survenue. Réessayez.";
}

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

const CANDLES = [
  [0.62, 0.7, 0.55, 0.66], [0.66, 0.74, 0.6, 0.62], [0.62, 0.68, 0.5, 0.52], [0.52, 0.6, 0.46, 0.58], [0.58, 0.66, 0.54, 0.64],
  [0.64, 0.72, 0.58, 0.6], [0.6, 0.7, 0.56, 0.68], [0.68, 0.78, 0.64, 0.75], [0.75, 0.82, 0.68, 0.7], [0.7, 0.8, 0.66, 0.78],
  [0.78, 0.88, 0.74, 0.85], [0.85, 0.92, 0.78, 0.8], [0.8, 0.9, 0.76, 0.88],
];

function Candles() {
  const w = 22;
  const gap = 12;
  const h = 220;
  const y = (v: number) => h - v * h;
  const line = CANDLES.map((c, i) => `${i ? "L" : "M"}${i * (w + gap) + w / 2} ${y((c[0] + c[3]) / 2)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${CANDLES.length * (w + gap)} ${h}`} className="absolute bottom-[26%] right-[8%] w-[62%] max-w-[520px] opacity-90" aria-hidden="true">
      {CANDLES.map(([o, hi, lo, c], i) => {
        const x = i * (w + gap);
        const up = c >= o;
        const color = up ? "#e8cf9f" : "#9a7a47";
        return (
          <g key={i} fill={color} stroke={color}>
            <line x1={x + w / 2} x2={x + w / 2} y1={y(hi)} y2={y(lo)} strokeWidth={2} />
            <rect x={x} y={y(Math.max(o, c))} width={w} height={Math.max(6, Math.abs(y(o) - y(c)))} rx={2} fillOpacity={up ? 0.9 : 0.55} />
          </g>
        );
      })}
      <path d={line} fill="none" stroke="#fff3d6" strokeOpacity={0.7} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3a7.2 7.2 0 0 1-10.72-3.78H1.35v3.09A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.34 14.31a7.2 7.2 0 0 1 0-4.62V6.6H1.35a12 12 0 0 0 0 10.8l3.99-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.35 6.6l3.99 3.09A7.15 7.15 0 0 1 12 4.75z" />
    </svg>
  );
}

const field =
  "h-12 w-full rounded-xl border border-cream/15 bg-white/[0.04] px-4 text-[14px] text-cream placeholder:text-cream/35 outline-none transition-colors focus:border-gold focus:bg-white/[0.06]";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 text-[12.5px] font-medium text-cream/70">
      {label}
      {children}
    </label>
  );
}

export function AuthScreen() {
  const params = useSearchParams();
  const requested = params.get("mode");
  const [mode, setMode] = useState<Mode>(requested === "signup" || requested === "forgot" || requested === "reset" ? requested : "login");
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(params.get("error") ? "Le lien a expiré ou a déjà été utilisé. Reconnectez-vous ou demandez-en un nouveau." : "");
  const [info, setInfo] = useState("");
  const wide = useWide();
  const copy = COPY[mode];

  const go = (target: Mode) => {
    setMode(target);
    setError("");
    setInfo("");
  };
  const origin = () => window.location.origin;
  const finish = () => window.location.assign(`/auth/continue?next=${encodeURIComponent(next)}`);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setInfo("");
    const supabase = createClient();
    try {
      if (mode === "login") {
        const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (err) setError(translate(err.message));
        else finish();
      } else if (mode === "signup") {
        if (password.length < 8) {
          setError("Le mot de passe doit contenir au moins 8 caractères.");
          return;
        }
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${origin()}/auth/callback?next=${encodeURIComponent(next)}` },
        });
        if (err) setError(translate(err.message));
        else if (data.user && data.user.identities?.length === 0) setError("Un compte existe déjà avec cet e-mail. Connectez-vous.");
        else if (data.session) finish();
        else setInfo(`Un e-mail de confirmation vient d’être envoyé à ${email.trim()}. Cliquez sur le lien pour continuer.`);
      } else if (mode === "forgot") {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${origin()}/auth/callback?next=${encodeURIComponent("/auth?mode=reset")}`,
        });
        if (err) setError(translate(err.message));
        else setInfo("Si un compte existe pour cet e-mail, un lien de réinitialisation vient d’être envoyé.");
      } else {
        if (password.length < 8) {
          setError("Le mot de passe doit contenir au moins 8 caractères.");
          return;
        }
        const { error: err } = await supabase.auth.updateUser({ password });
        if (err) setError(translate(err.message));
        else finish();
      }
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError("");
    const { error: err } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${origin()}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (err) setError(translate(err.message));
  };

  const hasEmail = mode !== "reset";
  const hasPassword = mode === "login" || mode === "signup" || mode === "reset";

  return (
    <main className="grid min-h-svh bg-ink text-cream lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
      <section className="relative flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-[clamp(48px,7vw,112px)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,rgb(200_164_110/0.14),transparent_70%)]" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-[400px]">
          <Link href="/" className="mb-12 inline-flex items-center gap-3" aria-label="Retour à l’accueil Chartly">
            <Logo className="h-[22px]" />
            <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-gold">VISION IA</span>
          </Link>

          <h1 className="headline !text-[clamp(1.9rem,3.2vw,2.5rem)]">{copy.title}</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-cream/65">{copy.text}</p>

          <form onSubmit={submit} className="mt-8 grid gap-4" noValidate={false}>
            {hasEmail && (
              <Field label="Adresse e-mail">
                <span className="relative block">
                  <input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" className={`${field} pr-11`} />
                  <Mail size={17} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-cream/40" aria-hidden="true" />
                </span>
              </Field>
            )}
            {hasPassword && (
              <Field label={mode === "reset" ? "Nouveau mot de passe" : "Mot de passe"}>
                <span className="relative block">
                  <input
                    type={show ? "text" : "password"}
                    required
                    minLength={mode === "login" ? undefined : 8}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${field} pr-11`}
                  />
                  <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-cream/50 transition-colors hover:text-cream">
                    {show ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                  </button>
                </span>
              </Field>
            )}
            {mode === "login" && (
              <button type="button" onClick={() => go("forgot")} className="-mt-1 justify-self-end text-[12.5px] text-gold underline-offset-4 hover:underline">
                Mot de passe oublié ?
              </button>
            )}

            <div aria-live="polite" className="grid gap-2">
              {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-3.5 py-2.5 text-[13px] text-red-200">{error}</p>}
              {info && <p className="rounded-xl border border-gold/30 bg-gold/10 px-3.5 py-2.5 text-[13px] text-champagne">{info}</p>}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="relative h-12 w-full rounded-xl bg-gradient-to-b from-[#f6e8cf] to-[#d8b985] text-[14px] font-semibold text-[#0d0c0b] shadow-[inset_0_1px_0_rgb(255_255_255/0.75),0_14px_34px_-14px_rgb(229_201_155/0.6)] transition-[transform,filter] duration-100 hover:brightness-105 active:scale-[0.985] disabled:opacity-60"
            >
              {busy ? <span className="mx-auto block h-4 w-4 animate-spin rounded-full border-2 border-[#0d0c0b]/25 border-t-[#0d0c0b]" aria-label="Chargement" /> : copy.cta}
            </button>
          </form>

          {(mode === "login" || mode === "signup") && (
            <>
              <div className="my-6 flex items-center gap-4 text-[12px] text-cream/40">
                <span className="h-px flex-1 bg-cream/12" />
                Ou continuer avec
                <span className="h-px flex-1 bg-cream/12" />
              </div>
              <button type="button" onClick={google} className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-cream/15 bg-white/[0.04] text-[14px] font-medium transition-[transform,background-color] duration-100 hover:bg-white/[0.08] active:scale-[0.985]">
                <GoogleMark />
                Continuer avec Google
              </button>
            </>
          )}

          <p className="mt-7 text-center text-[13px] text-cream/55">
            {mode === "login" && (
              <>
                Nouveau sur Chartly ?{" "}
                <button type="button" onClick={() => go("signup")} className="text-gold underline-offset-4 hover:underline">Créer un compte</button>
              </>
            )}
            {mode === "signup" && (
              <>
                Déjà un compte ?{" "}
                <button type="button" onClick={() => go("login")} className="text-gold underline-offset-4 hover:underline">Se connecter</button>
              </>
            )}
            {(mode === "forgot" || mode === "reset") && (
              <button type="button" onClick={() => go("login")} className="text-gold underline-offset-4 hover:underline">Retour à la connexion</button>
            )}
          </p>
          <p className="mt-3 text-center text-[12.5px] text-cream/40">
            <Link href="/dashboard?analyser" className="underline-offset-4 hover:text-cream/70 hover:underline">Tester sans compte</Link>
          </p>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden lg:block" aria-hidden="true">
        {wide && <ChromeArcs label="" interactive={false} tint={["#d9ab5f", "#f7e6bd"]} intensity={0.95} style={{ position: "absolute", inset: 0 }} />}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/10 to-transparent" />
        <Candles />
        <div className="glass-dark absolute bottom-10 right-10 w-[min(340px,70%)] rounded-2xl p-5">
          <p className="text-[11px] font-medium text-cream/50">Exemple de lecture</p>
          <p className="mt-1 text-[15px] font-semibold">XAUUSD · H1</p>
          <dl className="mt-3 grid gap-2 text-[13px]">
            {[["Biais", "Haussier"], ["Structure", "BOS haussier"], ["Zone", "Order block en retest"], ["Ratio R/R", "1 : 2,7"]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-cream/10 pb-2 last:border-0 last:pb-0">
                <dt className="text-cream/55">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </main>
  );
}
