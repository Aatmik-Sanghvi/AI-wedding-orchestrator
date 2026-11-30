"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "Schedule & Muhurat", href: "#schedule" },
  { label: "AI Studio", href: "#studio" },
  { label: "Veg Menus", href: "#menus" },
  { label: "Guest RSVPs", href: "#rsvps" },
  { label: "How It Works", href: "#how-it-works" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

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
          <span className="hidden md:inline-flex items-center justify-center rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] font-medium leading-none text-primary whitespace-nowrap">
            AI Wedding Orchestrator
          </span>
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

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
          <Link
            href="/workspace/ceremonies"
            className="hidden sm:inline-block text-[14px] font-medium text-primary transition-opacity hover:opacity-80 whitespace-nowrap"
          >
            Log In
          </Link>
          <Button
            render={<Link href="/workspace/ceremonies" />}
            nativeButton={false}
            className="h-auto rounded-full bg-primary px-3.5 py-2 text-[12px] font-semibold leading-none text-primary-foreground hover:bg-primary/90 sm:px-5 sm:py-2.5 sm:text-[13px]"
          >
            Start Free Timeline →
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
            className="rounded-[8px] px-3 py-2 text-[14px] font-medium text-primary sm:hidden"
          >
            Log In
          </Link>
        </nav>
      )}
    </header>
  );
}
