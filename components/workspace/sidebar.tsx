"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { INITIAL_WEDDING } from "@/lib/ceremonies";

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
    label: "Banquet & Menu",
    href: "/workspace/menus",
    ready: true,
  },
  {
    number: "04",
    label: "Guest List & RSVPs",
    href: "/workspace/guests",
    ready: true,
  },
  {
    number: "05",
    label: "Reminders & Settings",
    href: "/workspace/reminders",
    ready: true,
  },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col justify-between px-4 py-7">
      <div className="flex flex-col gap-6">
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

        <div className="rounded-[10px] bg-background p-4">
          <p className="text-[15px] font-semibold leading-snug text-foreground">
            {INITIAL_WEDDING.coupleNames}
          </p>
          <p className="mt-1 text-[12px] font-normal text-muted-foreground tabular-nums">
            {INITIAL_WEDDING.shortDateRange}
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
        </div>
      </div>

      <div className="flex flex-col gap-6 pt-8">
        <div className="flex flex-col gap-3 rounded-[12px] bg-background p-4">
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
        </div>

        <div className="px-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            Aanya &amp; Rohan&apos;s Wedding
          </p>
          <Link
            href="/workspace/ceremonies"
            onClick={onNavigate}
            className="mt-1.5 block text-[13px] font-normal text-primary transition-opacity hover:opacity-80"
          >
            Workspace settings
          </Link>
        </div>
      </div>
    </div>
  );
}

export function WorkspaceSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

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
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </div>
      )}

      <aside className="hidden w-[236px] shrink-0 border-r border-border/60 bg-sidebar lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent />
        </div>
      </aside>
    </>
  );
}
