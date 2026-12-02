"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const NAV_LINKS = [
  { label: "Schedule & Muhurat", href: "#schedule" },
  { label: "AI Studio", href: "#studio" },
  { label: "Guest RSVPs", href: "#rsvps" },
  { label: "How It Works", href: "#how-it-works" },
];

function getUserDisplay(user: User) {
  const fullName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    null;
  const email = user.email ?? null;
  const label = fullName || email || "Signed in";
  const initial = label.charAt(0).toUpperCase();
  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined) ||
    (user.user_metadata?.picture as string | undefined) ||
    null;

  return { fullName, email, label, initial, avatarUrl };
}

export function Navbar() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setProfileOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let active = true;
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      if (active) setUser(data.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    if (!isSupabaseConfigured()) return;
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setUser(null);
      setProfileOpen(false);
      setMobileOpen(false);
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  const userInfo = user ? getUserDisplay(user) : null;

  return (
    <header className="w-full border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 md:px-12 lg:px-20">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Image
            src="/images/landing/brand-mark.svg"
            alt="Vows & Hours mark"
            width={28}
            height={28}
            className="size-7 shrink-0"
            priority
          />
          <span className="font-heading text-[20px] font-semibold leading-none text-foreground whitespace-nowrap sm:text-[22px]">
            Vows &amp; Hours
          </span>
          {/* <span className="hidden md:inline-flex items-center justify-center rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] font-medium leading-none text-primary whitespace-nowrap">
            AI Wedding Orchestrator
          </span> */}
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-8 text-[14px] font-medium text-muted-foreground whitespace-nowrap"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
          {userInfo ? (
            <div ref={profileMenuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1.5 pr-2.5 text-[13px] font-medium text-foreground transition-colors hover:border-border-strong hover:bg-secondary/50"
              >
                {userInfo.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={userInfo.avatarUrl}
                    alt={userInfo.label}
                    referrerPolicy="no-referrer"
                    className="size-6 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-primary">
                    {userInfo.initial}
                  </span>
                )}
                <span className="max-w-[140px] truncate">{userInfo.label}</span>
                <ChevronDown
                  className={`size-3.5 text-muted-foreground transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  aria-label="User profile menu"
                  className="absolute right-0 z-50 mt-2 w-60 rounded-[14px] border border-border bg-popover p-1.5 text-popover-foreground shadow-[var(--shadow-card)]"
                >
                  <div className="border-b border-border px-3 py-2.5">
                    <p className="truncate text-[13px] font-semibold text-foreground">
                      {userInfo.label}
                    </p>
                    {userInfo.email && userInfo.label !== userInfo.email && (
                      <p className="truncate text-[11px] text-muted-foreground">
                        {userInfo.email}
                      </p>
                    )}
                  </div>
                  <div className="py-1">
                    <Link
                      href="/workspace/ceremonies"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
                    >
                      <LayoutDashboard className="size-3.5 text-primary" />
                      <span>Open Workspace</span>
                    </Link>
                  </div>
                  <div className="border-t border-border pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                      className="flex w-full items-center gap-2 rounded-[8px] px-3 py-2 text-left text-[13px] font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                    >
                      <LogOut className="size-3.5" />
                      <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-block text-[14px] font-medium text-primary transition-opacity hover:opacity-80 whitespace-nowrap"
            >
              Log In
            </Link>
          )}
          <Button
            render={<Link href="/workspace/ceremonies" />}
            nativeButton={false}
            className="hidden h-auto rounded-full bg-primary px-5 py-2.5 text-[13px] font-semibold leading-none text-primary-foreground hover:bg-primary/90 sm:inline-flex"
          >
            {userInfo ? "Go to Workspace →" : "Start Free Timeline →"}
          </Button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex size-9 items-center justify-center rounded-[8px] border border-border bg-card text-primary lg:hidden"
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-1 border-t border-border bg-card px-4 py-3 lg:hidden"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-[8px] px-3 py-2 text-[14px] font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/workspace/ceremonies"
            onClick={() => setMobileOpen(false)}
            className="mt-1 inline-flex w-full items-center justify-center rounded-full bg-primary px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:hidden"
          >
            {userInfo ? "Go to Workspace →" : "Start Free Timeline →"}
          </Link>
          {userInfo ? (
            <div className="mt-1 flex items-center justify-between gap-3 border-t border-border pt-3 sm:hidden">
              <div className="flex min-w-0 items-center gap-2.5 px-1">
                {userInfo.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={userInfo.avatarUrl}
                    alt={userInfo.label}
                    referrerPolicy="no-referrer"
                    className="size-7 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-[12px] font-semibold text-primary">
                    {userInfo.initial}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-foreground">
                    {userInfo.label}
                  </p>
                  {userInfo.email && userInfo.label !== userInfo.email && (
                    <p className="truncate text-[11px] text-muted-foreground">
                      {userInfo.email}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] border border-border px-2.5 py-1.5 text-[12px] font-medium text-primary hover:bg-secondary disabled:opacity-50"
              >
                <LogOut className="size-3.5" />
                <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-[8px] px-3 py-2 text-[14px] font-medium text-primary sm:hidden"
            >
              Log In
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
