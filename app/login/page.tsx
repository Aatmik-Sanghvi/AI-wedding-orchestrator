import type { Metadata } from "next";
import { Suspense } from "react";
import { GoogleAuthCard } from "@/components/auth/google-auth-card";

export const metadata: Metadata = {
  title: "Sign In — Vows & Hours",
  description:
    "Sign in or create your Vows & Hours wedding orchestrator workspace with Google.",
};

function AuthCardFallback() {
  return (
    <div className="w-full max-w-[440px] rounded-[24px] border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="flex flex-col items-center gap-4 py-8">
        <div className="h-7 w-36 animate-pulse rounded-full bg-secondary" />
        <div className="h-8 w-64 animate-pulse rounded-lg bg-secondary" />
        <div className="h-12 w-full animate-pulse rounded-full bg-secondary" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background px-4 py-12 sm:px-6">
      <Suspense fallback={<AuthCardFallback />}>
        <GoogleAuthCard />
      </Suspense>
    </main>
  );
}
