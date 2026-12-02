"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Menu, X } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { deriveDateRangeFromCeremonies } from "@/lib/ceremonies";
import { useWorkspaceData } from "@/lib/workspace-store";
import { createClient } from "@/lib/supabase/client";

const WORKSPACE_NAV_ITEMS = [
  {
    number: "01",
    label: "Ceremony & Muhurat",
    href: "/workspace/ceremonies",
    ready: true,
  },
  {
    number: "02",
    label: "AI Creative Studio",
    href: "/workspace/studio",
    ready: true,
  },
  {
    number: "03",
    label: "Guest List & RSVPs",
    href: "/workspace/guests",
    ready: true,
  },
];

const UPCOMING_MODULES = [
  "Banquet & Menu",
  "WhatsApp Reminders",
];

function SidebarContent({
  onNavigate,
  user,
  isSigningOut,
  onSignOut,
  weddingTitle,
  weddingSubtitle,
  hideBrand = false,
}: {
  onNavigate?: () => void;
  user: User | null;
  isSigningOut: boolean;
  onSignOut: () => void;
  weddingTitle: string;
  weddingSubtitle: string;
  hideBrand?: boolean;
}) {
  const pathname = usePathname();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const userName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email ||
    null;

  useEffect(() => {
    if (!accountMenuOpen) return;
    function handlePointerDown(e: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setAccountMenuOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

  return (
    <div className="flex h-full flex-col justify-between px-4 py-7">
      <div className="flex flex-col gap-6">
        {!hideBrand && (
          <div className="px-2">
            <Link
              href="/"
              onClick={onNavigate}
              className="flex items-center gap-2.5 font-heading text-[24px] font-normal leading-tight text-primary"
            >
              <Image
                src="/images/landing/brand-mark.svg"
                alt="Vows & Hours mark"
                width={24}
                height={24}
                className="size-6 shrink-0"
              />
              <span>vows &amp; hours</span>
            </Link>
            <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">
              The Wedding Orchestrator
            </p>
          </div>
        )}

        <div className="rounded-[10px] bg-background p-4">
          <p className="text-[15px] font-semibold leading-snug text-foreground">
            {weddingTitle}
          </p>
          <p className="mt-1 text-[12px] font-normal text-muted-foreground tabular-nums">
            {weddingSubtitle}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="px-2 text-[11px] font-medium text-muted-foreground">
            Workspace
          </p>
          <nav aria-label="Workspace navigation" className="flex flex-col gap-1.5">
            {WORKSPACE_NAV_ITEMS.map((item) => {
              const isActive = item.ready && pathname === item.href;
              if (!item.ready) {
                return (
                  <div
                    key={item.number}
                    title="Coming in next sprint"
                    className="flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-[13px] font-normal text-muted-foreground/75"
                  >
                    <span className="w-6 text-[11px] font-semibold tabular-nums">
                      {item.number}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              }
              return (
                <Link
                  key={item.number}
                  href={item.href}
                  onClick={onNavigate}
                  className={
                    isActive
                      ? "flex items-center gap-3 rounded-[8px] bg-secondary px-3 py-2.5 text-[13px] font-semibold text-primary"
                      : "flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-[13px] font-normal text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-primary"
                  }
                >
                  <span className="w-6 text-[11px] font-semibold tabular-nums">
                    {item.number}
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-border/60 pt-4">
            <p className="px-2 text-[11px] font-medium text-muted-foreground">
              Coming Soon
            </p>
            <div className="mt-1.5 flex flex-col gap-1">
              {UPCOMING_MODULES.map((label) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-[12px] text-muted-foreground/80"
                >
                  <span className="truncate">{label}</span>
                  <span className="shrink-0 rounded-full bg-muhurat px-2 py-0.5 text-[10px] font-medium text-muhurat-foreground">
                    Soon
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 pt-8">
        {/* <div className="flex flex-col gap-3 rounded-[12px] bg-background p-4">
          <div className="flex flex-col gap-1.5">
            <p className="text-[14px] font-semibold leading-snug text-primary">
              One link. All your guests.
            </p>
            <p className="text-[12px] font-normal leading-relaxed text-muted-foreground">
              A personal RSVP experience, without an app download.
            </p>
          </div>
          <Link
            href="/"
            onClick={onNavigate}
            className="text-[13px] font-semibold text-primary transition-opacity hover:opacity-80"
          >
            View guest page ↗
          </Link>
        </div> */}

        {user && (
          <div
            ref={accountMenuRef}
            className="relative border-t border-border/70 px-1 pt-4"
          >
            {accountMenuOpen && (
              <div
                role="menu"
                aria-label="Account menu"
                className="mb-2 rounded-[10px] border border-border bg-card p-1.5 shadow-[var(--shadow-card)]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onSignOut();
                  }}
                  disabled={isSigningOut}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-3 py-2 text-left text-[12px] font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary disabled:opacity-50"
                >
                  <LogOut className="size-3.5" />
                  <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
                </button>
              </div>
            )}

            <button
              type="button"
              aria-expanded={accountMenuOpen}
              aria-haspopup="menu"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] px-2 py-2 text-left transition-colors hover:bg-secondary/60"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-foreground">
                  {userName ?? "Account"}
                </p>
                {user.email && userName !== user.email && (
                  <p className="truncate text-[11px] text-muted-foreground">
                    {user.email}
                  </p>
                )}
              </div>
              <ChevronDown
                className={`size-4 shrink-0 text-muted-foreground transition-transform ${
                  accountMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function WorkspaceSidebar() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { wedding, ceremonies } = useWorkspaceData();

  const weddingTitle = wedding.coupleNames.trim() || "Your Wedding";
  const derivedDates =
    wedding.shortDateRange.trim() ||
    wedding.dateRange.trim() ||
    deriveDateRangeFromCeremonies(ceremonies);
  const weddingSubtitle =
    wedding.city.trim() && derivedDates
      ? `${wedding.city.trim()} · ${derivedDates}`
      : wedding.city.trim() || derivedDates || "Set up couple & dates in 01";

  useEffect(() => {
    const supabase = createClient();
    let active = true;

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
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setMobileOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between border-b border-border bg-card px-5 py-3.5 lg:hidden">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-heading text-[22px] font-normal leading-none text-primary"
        >
          <Image
            src="/images/landing/brand-mark.svg"
            alt="Vows & Hours mark"
            width={22}
            height={22}
            className="size-[22px] shrink-0"
          />
          <span>vows &amp; hours</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close workspace menu" : "Open workspace menu"}
          className="inline-flex size-9 items-center justify-center rounded-[8px] border border-border bg-background text-primary"
        >
          {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-border bg-card lg:hidden">
          <SidebarContent
            hideBrand
            onNavigate={() => setMobileOpen(false)}
            user={user}
            isSigningOut={isSigningOut}
            onSignOut={handleSignOut}
            weddingTitle={weddingTitle}
            weddingSubtitle={weddingSubtitle}
          />
        </div>
      )}

      <aside className="hidden w-[236px] shrink-0 border-r border-border/60 bg-sidebar lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent
            user={user}
            isSigningOut={isSigningOut}
            onSignOut={handleSignOut}
            weddingTitle={weddingTitle}
            weddingSubtitle={weddingSubtitle}
          />
        </div>
      </aside>
    </>
  );
}
