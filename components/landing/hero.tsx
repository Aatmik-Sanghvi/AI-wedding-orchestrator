import Link from "next/link";
import { Button } from "@/components/ui/button";

const PREVIEW_CEREMONIES = [
  {
    name: "Haldi & Phoolon Ki Holi",
    meta: "Nov 20 • 10:00 AM – 1:00 PM • Courtyard Lawn",
    badge: "WhatsApp T-24h Armed",
    isMuhurat: false,
  },
  {
    name: "Sangeet Night",
    meta: "Nov 20 • 7:30 PM – 11:30 PM • Darbar Ballroom",
    badge: "WhatsApp + SMS Armed",
    isMuhurat: false,
  },
  {
    name: "Baraat & Pheras (Muhurat)",
    meta: "Nov 21 • 7:15 AM Auspicious Window • Lakefront Mandap",
    badge: "Muhurat Anchor",
    isMuhurat: true,
  },
];

export function Hero() {
  return (
    <section id="schedule" className="w-full bg-background">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-12 px-6 py-14 md:px-12 lg:flex-row lg:gap-10 lg:px-20 lg:py-[72px]">
        <div className="flex w-full max-w-[580px] flex-col items-start gap-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-muhurat-border bg-muhurat px-3.5 py-1.5">
            <span className="size-1.5 rounded-full bg-muhurat-foreground" />
            <span className="text-[12px] font-medium leading-none text-muhurat-foreground whitespace-nowrap">
              Built for Indian multi-day weddings
            </span>
          </div>

          <h1 className="font-heading text-4xl font-semibold leading-[1.12] text-foreground sm:text-[52px]">
            Orchestrate Every Ceremony, Muhurat &amp; Guest Moment
          </h1>

          <p className="text-[17px] font-normal leading-[1.55] text-muted-foreground">
            From AI hashtags and invite posters to budget-filtered vegetarian
            banquet menus, T-7 day WhatsApp RSVPs, and Muhurat-anchored guest
            reminders—all in one calm workspace.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Button
              render={<Link href="/workspace/ceremonies" />}
              nativeButton={false}
              className="h-auto w-full justify-center rounded-full bg-primary px-6 py-3.5 text-[14px] font-semibold leading-none text-primary-foreground hover:bg-primary/90 sm:w-auto"
            >
              Create Your Wedding Timeline →
            </Button>
            {/* <Button
              variant="outline"
              render={<Link href="/workspace/ceremonies" />}
              nativeButton={false}
              className="h-auto w-full justify-center rounded-full border-border-strong bg-card px-6 py-3.5 text-[14px] font-semibold leading-none text-primary hover:bg-secondary/60 sm:w-auto"
            >
              Explore Live Prototype
            </Button> */}
          </div>

          <p className="text-[13px] font-medium leading-normal text-primary-muted">
            ✓ Pure Veg &amp; Jain Menu Explorer &nbsp;&nbsp;•&nbsp;&nbsp; ✓
            WhatsApp &amp; SMS Ready &nbsp;&nbsp;•&nbsp;&nbsp; ✓ Zero App
            Download for Guests
          </p>
        </div>

        <div className="flex w-full max-w-[644px] flex-col gap-4 rounded-[20px] border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <p className="font-heading text-[24px] font-semibold leading-tight text-foreground">
                Aarav &amp; Meera
              </p>
              <p className="text-[12px] font-medium text-muted-foreground tabular-nums">
                #MeeraKiAarav &nbsp;•&nbsp; Udaipur &nbsp;•&nbsp; Nov 20–21
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-muhurat-border bg-muhurat px-3 py-1.5">
              <span className="size-1.5 rounded-full bg-muhurat-foreground" />
              <span className="text-[11px] font-medium leading-none text-muhurat-foreground tabular-nums whitespace-nowrap">
                Muhurat: Nov 21, 7:15 AM
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {PREVIEW_CEREMONIES.map((ceremony) => (
              <div
                key={ceremony.name}
                className={
                  ceremony.isMuhurat
                    ? "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-muhurat-border bg-muhurat px-4 py-3.5"
                    : "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3.5"
                }
              >
                <div className="flex flex-col gap-1">
                  <p className="text-[14px] font-semibold leading-tight text-foreground">
                    {ceremony.name}
                  </p>
                  <p className="text-[12px] font-normal leading-tight text-muted-foreground tabular-nums">
                    {ceremony.meta}
                  </p>
                </div>
                <span
                  className={
                    ceremony.isMuhurat
                      ? "inline-flex items-center justify-center rounded-full border border-muhurat-border bg-card px-2.5 py-1 text-[11px] font-medium leading-none text-muhurat-foreground whitespace-nowrap"
                      : "inline-flex items-center justify-center rounded-full bg-success px-2.5 py-1 text-[11px] font-medium leading-none text-success-foreground whitespace-nowrap"
                  }
                >
                  {ceremony.badge}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 rounded-lg bg-secondary px-4 py-3.5">
              <span className="text-[11px] font-medium text-primary">
                AI invite poster
              </span>
              <span className="text-[13px] font-semibold text-foreground">
                Generated with #MeeraKiAarav
              </span>
              <span className="text-[12px] text-muted-foreground">
                One-click share to WhatsApp &amp; IG
              </span>
            </div>
            <div className="flex flex-col gap-1.5 rounded-lg bg-success px-4 py-3.5">
              <span className="text-[11px] font-medium text-success-foreground">
                T-7 days Yes/No RSVP
              </span>
              <span className="text-[13px] font-semibold text-foreground tabular-nums">
                184 / 210 Guests Confirmed
              </span>
              <span className="text-[12px] text-muted-foreground">
                WhatsApp + SMS reminder active
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
