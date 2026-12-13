"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Bell, Check, ChartColumn, LayoutGrid, ListChecks, Moon, ScanLine, ShieldCheck, Sun, TriangleAlert, type LucideIcon } from "lucide-react";
import { Glyph, Logo } from "@/components/shared/brand";
import { AccountMenu } from "@/components/auth/account-menu";
import { useAccount } from "@/components/auth/use-account";
import { AnalyzerSheet, requestAnalysis, SAMPLE_ANALYSIS, type AnalyzeError, type Upload } from "@/components/dashboard/analyzer";
import { hasLevels } from "@/lib/analysis";
import { closeSetup, type ActivityRow, type Setup, type View } from "@/components/dashboard/data";
import { Avatar, BACK, EXPO, Odometer, PillTabs, RiseTitle } from "@/components/dashboard/kit";
import { EmptyPanel } from "@/components/dashboard/empty";
import { NEXT, SetupSheet, SetupsView } from "@/components/dashboard/setups";
import { loadSetups, saveSetups } from "@/components/dashboard/storage";
import { STYLE } from "@/components/dashboard/style";
import { resultBadge, type Outcome } from "@/lib/trade-result";

export type ChartlyTheme = "light" | "dark";

export interface ChartlyDashboardProps {
  ownerName?: string;
  initialTheme?: ChartlyTheme;
  className?: string;
}

const PAGES: { id: View; label: string; title: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", title: "Tableau de bord", icon: LayoutGrid },
  { id: "performance", label: "Performance", title: "Performance", icon: ChartColumn },
  { id: "setups", label: "Setups", title: "Setups", icon: ListChecks },
];

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");
const clock = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const routeFromHash = (): View => PAGES.find((p) => p.id === window.location.hash.slice(1))?.id ?? "dashboard";

export default function ChartlyDashboard({ ownerName: ownerNameProp, initialTheme = "light", className = "" }: ChartlyDashboardProps) {
  const reduce = useReducedMotion();
  const account = useAccount();
  const ownerName = ownerNameProp ?? account.user?.name ?? account.user?.email?.split("@")[0] ?? "Trader Chartly";
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const [theme, setTheme] = useState<ChartlyTheme>(() => {
    try {
      const saved = window.localStorage.getItem("chartly-theme");
      return saved === "light" || saved === "dark" ? saved : initialTheme;
    } catch {
      return initialTheme;
    }
  });
  const [view, setView] = useState<View>(routeFromHash);
  const [setups, setSetups] = useState<Setup[]>([]);
  const [, setActivity] = useState<ActivityRow[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [analyzer, setAnalyzer] = useState(() => new URLSearchParams(window.location.search).has("analyser"));
  const [upload, setUpload] = useState<Upload | null>(null);
  const [bell, setBell] = useState(false);
  const [read, setRead] = useState<Set<string>>(() => new Set());
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem("chartly-theme", theme);
    } catch {}
  }, [theme]);

  // Les setups sont enregistrés dans le navigateur, séparément pour chaque compte : ils survivent au rechargement de la page.
  const storeKey = account.status === "ready" ? `chartly-setups:${account.user?.id ?? "guest"}` : null;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  useEffect(() => {
    if (!storeKey || loadedKey === storeKey) return;
    setSetups(loadSetups(storeKey));
    setLoadedKey(storeKey);
  }, [storeKey, loadedKey]);
  useEffect(() => {
    if (storeKey && loadedKey === storeKey) saveSetups(storeKey, setups);
  }, [setups, storeKey, loadedKey]);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const go = useCallback((next: View) => {
    setView(next);
    setBell(false);
    mainRef.current?.scrollTo({ top: 0 });
    if (window.location.hash !== `#${next}`) window.history.pushState(null, "", `#${next}`);
    if (window.matchMedia("(max-width: 1023.98px)").matches) {
      const top = rootRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) window.scrollBy({ top, behavior: reduce ? "auto" : "smooth" });
    }
  }, [reduce]);

  useEffect(() => {
    const sync = () => setView(routeFromHash());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const setThemeTo = (next: ChartlyTheme, btn?: HTMLElement | null) => {
    if (next === theme) return;
    const flip = () => {
      if (rootRef.current) rootRef.current.dataset.theme = next;
      setTheme(next);
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || reduce || !btn) {
      flip();
      return;
    }
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    doc.startViewTransition(flip).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 620, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" },
      );
    }).catch(() => {});
  };

  useEffect(() => {
    if (!bell) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setBell(false); };
    const onDown = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest("[data-cb-bell]")) setBell(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [bell]);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("paid")) return;
    toast("Paiement reçu. Activation de votre offre en cours…");
    const timers = [2000, 6000, 12000].map((ms) => window.setTimeout(() => void account.refresh(), ms));
    return () => timers.forEach(window.clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const url = upload?.url;
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const pending = setups.filter((s) => s.status === "À valider").length;
  const running = setups.filter((s) => s.status === "En cours").length;
  const notices = useMemo(() => setups.filter((s) => s.status === "À valider" || s.status === "Alertes"), [setups]);
  const unread = notices.filter((s) => !read.has(s.id)).length;
  const page = PAGES.find((p) => p.id === view) ?? PAGES[0];
  const open = setups.find((s) => s.id === openId) ?? null;

  const advance = (id: string) => {
    const target = setups.find((s) => s.id === id);
    const step = target && NEXT[target.status];
    if (!target || !step) return;
    setSetups((items) => items.map((s) => (s.id === id ? { ...s, status: step.status } : s)));
    toast(`${target.name} ${target.status === "À valider" ? "validé" : "marqué comme exécuté"}`);
    if (step.status === "Exécutés") setOpenId(null);
  };

  const closeTrade = (id: string, outcome: Outcome) => {
    const target = setups.find((s) => s.id === id);
    if (!target || target.status !== "En cours") return;
    const closed = closeSetup(setups, id, outcome).find((s) => s.id === id);
    if (!closed || closed.status !== "Exécutés") return;
    setSetups((items) => closeSetup(items, id, outcome));
    toast(`${target.name} clôturé : ${resultBadge(outcome, closed.realizedR ?? null).text}`);
    setOpenId(null);
  };

  const analyze = async (file: File) => {
    const id = Date.now();
    setUpload({ id, name: file.name, url: URL.createObjectURL(file), status: "loading", sample: false, added: false });
    try {
      const { analysis, usage } = await requestAnalysis(file);
      account.setUsage(usage);
      setUpload((v) => (v && v.id === id ? { ...v, status: "done", result: analysis } : v));
    } catch (error) {
      const err = error as AnalyzeError;
      if (err.code === "quota") void account.refresh();
      setUpload((v) => (v && v.id === id ? { ...v, status: "error", error: { code: err.code ?? "unknown", message: err.message ?? "L’analyse a échoué. Réessayez." } } : v));
    }
  };
  const showSample = () => setUpload({ id: Date.now(), name: "Exemple XAUUSD H1", url: null, status: "done", sample: true, result: SAMPLE_ANALYSIS, added: false });
  const addSetup = () => {
    const r = upload?.result;
    if (!upload || upload.added || upload.sample || !r || !hasLevels(r) || r.side === "Aucun") return;
    const name = r.instrument ? `${r.instrument}${r.timeframe ? ` ${r.timeframe}` : ""}` : upload.name.replace(/\.[a-z0-9]+$/i, "");
    const time = clock();
    setSetups((items) => [{ id: `AI-${upload.id}`, name, description: r.summary || `Lecture : ${r.structure.toLowerCase()}.`, source: "Import", side: r.side as "Long" | "Short", status: "À valider", time, entry: r.entry!, stop: r.stop!, target: r.target! }, ...items]);
    setActivity((rows) => [{ id: `AI-${upload.id}`, chart: name, bias: r.side === "Short" ? "Baissier" : "Haussier", status: "En attente", time }, ...rows]);
    setUpload({ ...upload, added: true });
    setAnalyzer(false);
    go("setups");
    toast("Setup ajouté, en attente de validation");
  };

  const dock: { id: string; label: string; icon: LucideIcon; onClick: (el: HTMLButtonElement) => void; current?: boolean; expanded?: boolean; bell?: boolean; className?: string; count?: number }[] = [
    { id: "analyze", label: "Analyser un graphique", icon: ScanLine, onClick: () => { setBell(false); setAnalyzer(true); } },
    { id: "bell", label: "Notifications", icon: Bell, onClick: () => setBell((b) => !b), expanded: bell, bell: true },
    { id: "theme", label: theme === "dark" ? "Passer au thème clair" : "Passer au thème sombre", icon: theme === "dark" ? Sun : Moon, onClick: (el) => setThemeTo(theme === "dark" ? "light" : "dark", el) },
  ];
  const badge = "absolute right-px top-0.5 h-[18px] min-w-[18px] rounded-full bg-[var(--cb-accent)] px-[5px] text-center text-[11px] font-bold leading-[18px] text-[#16110A]";

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} data-theme={theme} className={`cb relative isolate min-h-[100dvh] w-full min-w-0 overflow-x-clip lg:h-[100dvh] lg:overflow-hidden ${className}`}>
        <style>{STYLE}</style>
        <div className="cb-mesh pointer-events-none fixed inset-0 -z-10 overflow-hidden lg:absolute" aria-hidden="true"><i /><i /><i /></div>

        <div className="relative flex w-full flex-col lg:h-full">
          <div className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex justify-center lg:absolute lg:inset-x-auto lg:bottom-0 lg:left-5 lg:top-0 lg:items-center">
            <motion.nav
              aria-label="Navigation et outils"
              data-cb-bell=""
              className="relative flex gap-1 rounded-full bg-[var(--cb-dock)] p-1.5 text-[var(--cb-on-dock)] shadow-[0_20px_40px_-18px_rgba(10,8,3,.55)] lg:flex-col lg:p-2 [.cb[data-theme=dark]_&]:shadow-[inset_0_0_0_1px_var(--cb-line),0_20px_40px_-18px_rgba(0,0,0,.6)] [.cb[data-theme=dark]_&]:backdrop-blur-[18px]"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: EXPO, delay: 0.1 }}
            >
              {PAGES.map((p) => (
                <button key={p.id} type="button" onClick={() => go(p.id)} aria-current={view === p.id ? "page" : undefined} aria-label={p.id === "setups" ? `${p.label}, ${pending} à valider` : p.label} className="cb-dock-btn lg:hidden">
                  {p.id === "dashboard" ? <Glyph className="h-[19px] w-[19px]" /> : <p.icon size={18} aria-hidden="true" />}
                  {p.id === "setups" && pending > 0 && <span className={badge}>{pending}</span>}
                </button>
              ))}
              <span className="mx-1 my-2.5 w-px bg-white/15 lg:hidden" aria-hidden="true" />
              <Link href="/" aria-label="Retour au site Chartly" className="cb-dock-btn max-lg:hidden">
                <ArrowLeft size={18} aria-hidden="true" />
                <span className="cb-tipr">Retour au site</span>
              </Link>
              {dock.map((b) => (
                <div key={b.id} className="contents">
                  {b.id === "bell" && <span className="mx-1 my-2.5 w-px bg-white/15 lg:mx-2.5 lg:my-1 lg:h-px lg:w-auto" aria-hidden="true" />}
                  <button
                    type="button"
                    onClick={(e) => b.onClick(e.currentTarget)}
                    aria-label={b.id === "bell" && unread > 0 ? `${b.label}, ${unread} non lues` : b.label}
                    aria-expanded={b.bell ? b.expanded : undefined}
                    aria-haspopup={b.bell ? "dialog" : undefined}
                    className="cb-dock-btn"
                  >
                    <motion.span key={b.id === "theme" ? theme : b.id} className="inline-flex" initial={b.id === "theme" ? { opacity: 0, scale: 0.8 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease: BACK }}>
                      <b.icon size={18} aria-hidden="true" />
                    </motion.span>
                    {b.bell && unread > 0 && <span className="absolute right-[11px] top-[10px] h-2 w-2 rounded-full bg-[var(--cb-accent)] shadow-[0_0_0_2px_var(--cb-dock)]" aria-hidden="true" />}
                    <span className="cb-tipr">{b.id === "theme" ? "Thème" : b.label}</span>
                  </button>
                </div>
              ))}

              <AnimatePresence>
                {bell && (
                  <div className="absolute bottom-[calc(100%+10px)] left-1/2 w-[min(360px,calc(100vw-24px))] -translate-x-1/2 lg:bottom-auto lg:left-[calc(100%+14px)] lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2">
                    <motion.div role="dialog" aria-label="Notifications" className="cb-float overflow-hidden rounded-[22px] text-[var(--cb-text)]" initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.15 } }} transition={{ duration: 0.35, ease: BACK }}>
                      <div className="flex items-center justify-between border-b border-[var(--cb-line)] px-4 py-3.5">
                        <b className="text-sm font-bold">Notifications</b>
                        <button type="button" className="text-[12.5px] font-semibold underline-offset-2 hover:underline" onClick={() => setRead(new Set(notices.map((s) => s.id)))}>Tout marquer comme lu</button>
                      </div>
                      <ul className="m-0 max-h-[60dvh] list-none overflow-y-auto p-0">
                        {notices.map((s, i) => {
                          const isNew = !read.has(s.id);
                          const Icon = s.status === "Alertes" ? TriangleAlert : ShieldCheck;
                          return (
                            <motion.li key={s.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04, duration: 0.4 }}>
                              <button type="button" onClick={() => { go("setups"); setOpenId(s.id); setRead((r) => new Set(r).add(s.id)); }} className={`flex w-full gap-[11px] border-b border-[var(--cb-line)] px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-[var(--cb-surface-2)] ${isNew ? "bg-[color-mix(in_srgb,var(--cb-primary-soft)_55%,transparent)]" : ""}`}>
                                <span className="cb-well grid h-8 w-8 flex-none place-items-center rounded-full"><Icon size={16} aria-hidden="true" /></span>
                                <span className="min-w-0"><p className="text-[13.5px]">{s.name} {s.status === "Alertes" ? ": alerte" : "à valider"}</p><small className="cb-faint text-xs">Aujourd&apos;hui, {s.time}{isNew ? " · nouveau" : ""}</small></span>
                              </button>
                            </motion.li>
                          );
                        })}
                        {notices.length === 0 && <li className="cb-muted px-4 py-8 text-center text-[13.5px]">Tous vos setups sont traités.</li>}
                      </ul>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.nav>
          </div>

          <motion.header
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5 px-4 pb-3 pt-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-5 lg:pb-5 lg:pl-[104px] lg:pr-7 lg:pt-[22px]"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EXPO }}
          >
            <button type="button" onClick={() => go("dashboard")} className="inline-flex min-w-0 items-center gap-3 justify-self-start rounded-[14px] text-left" aria-label="Chartly : tableau de bord">
              <span className="grid min-w-0 gap-1 leading-none">
                <Logo className="h-[19px] max-md:h-[17px]" />
                <small className="cb-muted whitespace-nowrap text-xs">Espace trading</small>
              </span>
            </button>
            <div className="hidden min-w-0 justify-self-center lg:block">
              <PillTabs<View> label="Pages" value={view} onSelect={go} items={PAGES.map((p) => ({ id: p.id, label: p.label, count: p.id === "setups" ? pending : undefined }))} />
            </div>
            <div className="flex items-center gap-2.5 justify-self-end">
              {account.status === "ready" && !account.user && (
                <>
                  <Link href="/auth?mode=login" className="cb-btn cb-btn-ghost max-sm:hidden">Connexion</Link>
                  <Link href="/auth?mode=signup&next=/onboarding" className="cb-btn cb-btn-ink">Créer un compte</Link>
                </>
              )}
              {account.user ? (
                <AccountMenu user={account.user} usage={account.usage} />
              ) : (
                account.status === "loading" && (
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--cb-glass-2)] p-0.5 shadow-[inset_0_0_0_1px_var(--cb-rim)]" aria-hidden="true">
                    <Avatar label={initials(ownerName)} size={38} />
                  </span>
                )
              )}
            </div>
          </motion.header>

          <main ref={mainRef} className="cb-scroll min-w-0 flex-1 px-4 pb-[120px] sm:px-6 lg:overflow-y-auto lg:pb-10 lg:pl-[104px] lg:pr-7">
            <div className="mb-5 flex min-h-12 flex-wrap items-center gap-x-[clamp(20px,2.4vw,36px)] gap-y-3 max-md:mb-4">
              <RiseTitle key={view} text={page.title} />
              <div className="ml-auto inline-flex h-[34px] items-center gap-[7px] rounded-full bg-[var(--cb-glass-2)] pl-3 pr-[13px] text-[13.5px] font-semibold shadow-[inset_0_0_0_1px_var(--cb-line)]" title="Setups validés qui sont actuellement suivis">
                <span className="cb-ping relative h-[7px] w-[7px] rounded-full bg-[var(--cb-up)] text-[var(--cb-up)]" aria-hidden="true" />
                <Odometer value={running} />
                <span className="sr-only">{running} setups en cours</span>
                <span className="font-medium max-md:hidden">{running > 1 ? "setups en cours" : "setup en cours"}</span>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={view} exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}>
                {(view === "dashboard" || view === "performance") && (
                  <EmptyPanel kind={view} usage={account.usage} pending={pending} running={setups.filter((x) => x.status === "En cours").length} executed={setups.filter((x) => x.status === "Exécutés").length} onAnalyze={() => setAnalyzer(true)} setups={setups} />
                )}
                {view === "setups" && <SetupsView setups={setups} onOpen={setOpenId} />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        <SetupSheet setup={open} onClose={() => setOpenId(null)} onAdvance={advance} onResult={closeTrade} />
        <AnalyzerSheet open={analyzer} upload={upload} usage={account.usage} signedIn={!!account.user} onClose={() => setAnalyzer(false)} onFile={analyze} onSample={showSample} onAdd={addSetup} onReset={() => setUpload(null)} />

        <div className="pointer-events-none fixed inset-x-3 bottom-[92px] z-[90] grid justify-items-center gap-2 lg:bottom-[18px]" role="status" aria-live="polite">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div key={t.id} layout className="pointer-events-auto flex max-w-[min(400px,calc(100vw-36px))] items-center gap-2.5 rounded-full bg-[var(--cb-pill)] py-2.5 pl-2.5 pr-4 text-[13.5px] font-semibold text-[var(--cb-on-pill)] shadow-[var(--cb-shadow-pop)]" initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.2 } }} transition={{ duration: 0.45, ease: BACK }}>
                <span className="grid h-[26px] w-[26px] flex-none place-items-center rounded-full bg-[var(--cb-accent)] text-[#16110A]"><Check size={14} strokeWidth={2.4} aria-hidden="true" /></span>
                {t.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}

export { ChartlyDashboard };
