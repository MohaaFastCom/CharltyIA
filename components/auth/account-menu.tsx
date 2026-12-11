"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AccountUser, UsageInfo } from "@/lib/analysis";
import { PLANS } from "@/lib/plans";

const initials = (value: string) =>
  value
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

export function AccountMenu({ user, usage }: { user: AccountUser; usage: UsageInfo | null }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const label = user.name ?? user.email ?? "Compte";
  const tier = usage?.tier ?? "free";
  const plan = tier === "starter" || tier === "pro" ? PLANS[tier].name : "Gratuit";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const signOut = async () => {
    setBusy(true);
    await createClient().auth.signOut();
    window.location.assign("/");
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Compte de ${label}`}
        className="grid h-11 w-11 place-items-center rounded-full bg-[var(--cb-glass-2)] p-0.5 text-[13px] font-bold shadow-[inset_0_0_0_1px_var(--cb-rim)] transition-transform active:scale-95"
      >
        <span className="grid h-[38px] w-[38px] place-items-center rounded-full bg-[var(--cb-accent)] text-[#16110A]">{initials(label)}</span>
      </button>
      {open && (
        <div role="menu" className="cb-float absolute right-0 top-[calc(100%+10px)] z-50 w-[min(280px,calc(100vw-24px))] overflow-hidden rounded-[20px] text-[var(--cb-text)]">
          <div className="border-b border-[var(--cb-line)] px-4 py-3.5">
            <p className="truncate text-[13.5px] font-semibold">{label}</p>
            {user.email && user.email !== label && <p className="cb-faint truncate text-xs">{user.email}</p>}
            <p className="cb-muted mt-2 text-xs">
              Offre {plan}
              {usage ? ` · ${usage.remaining} analyses restantes ${usage.window === "day" ? "aujourd’hui" : "ce mois-ci"}` : ""}
            </p>
          </div>
          {(tier === "free" || tier === "starter") && (
            <Link href="/#pricing" role="menuitem" className="block px-4 py-3 text-[13.5px] font-semibold hover:bg-[var(--cb-surface-2)]">
              {tier === "free" ? "Voir les offres" : "Passer à Trader Pro"}
            </Link>
          )}
          <button type="button" role="menuitem" onClick={signOut} disabled={busy} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[13.5px] hover:bg-[var(--cb-surface-2)] disabled:opacity-60">
            <LogOut size={15} aria-hidden="true" />
            Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}
