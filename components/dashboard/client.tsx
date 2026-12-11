"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { LogoSplash } from "@/components/ui/logo-splash";

const ChartlyDashboard = dynamic(() => import("@/components/ui/chartly-dashboard"), {
  ssr: false,
  loading: () => <div className="min-h-svh bg-[#080706]" />,
});

const SHOW_TEST = process.env.NEXT_PUBLIC_SPLASH_TEST === "on";

export function DashboardClient() {
  const [ready, setReady] = useState(false);
  const [isLoadingPostAuth, setIsLoadingPostAuth] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    setIsLoadingPostAuth(new URLSearchParams(window.location.search).has("welcome"));
    setReady(true);
  }, []);

  const replay = () => {
    setFading(false);
    setIsLoadingPostAuth(true);
  };
  const gone = () => {
    setIsLoadingPostAuth(false);
    setFading(false);
    const url = new URL(window.location.href);
    if (url.searchParams.has("welcome")) {
      url.searchParams.delete("welcome");
      window.history.replaceState(null, "", url);
    }
  };

  return (
    <>
      {ready && (!isLoadingPostAuth || fading) ? <ChartlyDashboard /> : <div className="min-h-svh bg-[#080706]" />}
      {isLoadingPostAuth && <LogoSplash fading={fading} onEnd={() => setFading(true)} onGone={gone} />}
      {SHOW_TEST && ready && !isLoadingPostAuth && (
        <button
          type="button"
          onClick={replay}
          className="fixed bottom-4 right-4 z-40 inline-flex size-8 items-center justify-center rounded-full bg-[#0E0B07]/85 text-[#F3E8D2] opacity-40 shadow-lg backdrop-blur transition-opacity hover:opacity-100 focus-visible:opacity-100 max-lg:bottom-24"
          aria-label="Rejouer l'écran de chargement"
          title="Tester le splash"
        >
          <Play size={13} aria-hidden="true" />
        </button>
      )}
    </>
  );
}
