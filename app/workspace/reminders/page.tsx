import Link from "next/link";
import { Clock } from "lucide-react";
import { RemindersPageHeader } from "@/components/reminders/page-header";

export default function RemindersPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1132px] min-w-0 flex-col">
      <RemindersPageHeader />

      <section
        aria-label="Coming soon"
        className="flex flex-col items-start gap-5 rounded-[16px] border border-border bg-card p-6 sm:p-8"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-muhurat-border bg-muhurat px-3 py-1 text-[11px] font-medium text-muhurat-foreground">
          <Clock className="size-3.5" />
          <span>Coming Soon</span>
        </div>

        <div className="flex max-w-xl flex-col gap-2">
          <h2 className="font-heading text-[28px] font-normal leading-snug text-foreground">
            Automated WhatsApp reminders are on the way
          </h2>
          <p className="text-[14px] leading-relaxed text-muted-foreground">
            Soon you&apos;ll be able to configure lead times for each ceremony
            and track automated WhatsApp reminder deliveries from this page. In
            the meantime, you can share personal RSVP links directly from your
            guest list.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/workspace/guests"
            className="inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Go to Guest List &amp; RSVPs
          </Link>
          <Link
            href="/workspace/ceremonies"
            className="inline-flex items-center rounded-full border border-border-strong bg-background px-5 py-2.5 text-[13px] font-medium text-primary transition-colors hover:bg-secondary/60"
          >
            Back to Ceremonies
          </Link>
        </div>
      </section>
    </div>
  );
}
