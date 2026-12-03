"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-[18px] shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const ERROR_MESSAGES: Record<string, string> = {
  auth_callback_failed:
    "We couldn't complete your Google sign-in. Please try again.",
  missing_code:
    "Google sign-in was cancelled or did not return an authorization code.",
};

function sanitizeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/workspace/ceremonies";
  }
  return rawNext;
}

export function GoogleAuthCard() {
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const nextPath = sanitizeNextPath(searchParams.get("next"));
  const urlErrorCode = searchParams.get("error");
  const urlErrorMessage = urlErrorCode
    ? ERROR_MESSAGES[urlErrorCode] ??
      "Authentication failed. Please try signing in again."
    : null;
  const displayError = localError ?? urlErrorMessage;

  async function handleGoogleSignIn() {
    setLocalError(null);
    setIsLoading(true);

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });

      if (error) {
        setLocalError(error.message);
        setIsLoading(false);
      }
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : "Unable to start Google sign-in. Check your Supabase configuration."
      );
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[440px] rounded-[24px] border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="flex flex-col items-center text-center">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/images/landing/brand-mark.svg"
            alt="Vows & Hours mark"
            width={28}
            height={28}
            className="size-7 shrink-0"
            priority
          />
          <span className="font-heading text-[22px] font-semibold leading-none text-foreground">
            Vows &amp; Hours
          </span>
        </Link>

        <span className="mt-5 inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-[11px] font-medium text-primary">
          Couple &amp; Planner Access
        </span>

        <h1 className="mt-4 font-heading text-[28px] font-semibold leading-tight text-foreground sm:text-[32px]">
          Welcome to your wedding workspace
        </h1>

        <p className="mt-2.5 text-[14px] leading-relaxed text-muted-foreground">
          Log in or create your account in one step with Google. Your
          ceremonies, Muhurat schedule, creative studio, and guest RSVPs stay in
          sync.
        </p>
      </div>

      {displayError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-[13px] text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{displayError}</span>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <Button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className="h-12 w-full rounded-full border border-border-strong bg-card px-5 text-[14px] font-semibold text-foreground shadow-xs transition-colors hover:bg-secondary/60 hover:text-primary disabled:opacity-60"
          variant="outline"
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin text-primary" />
              <span>Redirecting to Google…</span>
            </>
          ) : (
            <>
              <GoogleMark />
              <span>Continue with Google</span>
            </>
          )}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[12px] text-muted-foreground">
          <ShieldCheck className="size-3.5 shrink-0 text-primary" />
          <span>
            New here? Signing in with Google automatically sets up your account.
          </span>
        </p>
      </div>

      <div className="mt-7 border-t border-border pt-5 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-primary transition-opacity hover:opacity-80"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to landing page</span>
        </Link>
      </div>
    </div>
  );
}
