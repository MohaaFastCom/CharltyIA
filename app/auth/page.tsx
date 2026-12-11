import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = { title: "Connexion — Chartly" };

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-ink" />}>
      <AuthScreen />
    </Suspense>
  );
}
