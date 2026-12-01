import { Guest, GuestSide, isValidWhatsAppPhone } from "@/lib/guests";

interface GuestKpiBarProps {
  side: GuestSide;
  guests: Guest[];
}

export function GuestKpiBar({ side, guests }: GuestKpiBarProps) {
  const total = guests.length;
  const confirmed = guests.filter((g) => g.rsvpStatus === "Yes").length;
  const declined = guests.filter((g) => g.rsvpStatus === "No").length;
  const pending = guests.filter((g) => g.rsvpStatus === "Pending").length;
  const validPhones = guests.filter((g) =>
    isValidWhatsAppPhone(g.phone)
  ).length;

  const confirmedPct = total > 0 ? Math.round((confirmed / total) * 100) : 0;
  const declinedPct = total > 0 ? Math.round((declined / total) * 100) : 0;
  const validPhonePct = total > 0 ? Math.round((validPhones / total) * 100) : 0;
  const sideLabel = side === "bride" ? "Bride's list" : "Groom's list";

  return (
    <section
      aria-label="Guest RSVP summary"
      data-tour="guests-kpi-bar"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="flex flex-col gap-1.5 rounded-[14px] border border-border bg-card px-5 py-4">
        <span className="text-[11px] font-medium text-muted-foreground">
          Total invited ({sideLabel})
        </span>
        <span className="font-heading text-[30px] font-semibold leading-tight text-foreground tabular-nums">
          {total}
        </span>
        <span className="text-[12px] font-medium text-muted-foreground tabular-nums">
          {validPhonePct}% valid WhatsApp numbers
        </span>
      </div>

      <div className="flex flex-col gap-1.5 rounded-[14px] border border-border bg-success px-5 py-4">
        <span className="text-[11px] font-medium text-muted-foreground">
          Confirmed (Yes)
        </span>
        <span className="font-heading text-[30px] font-semibold leading-tight text-success-foreground tabular-nums">
          {confirmed}
        </span>
        <span className="text-[12px] font-medium text-success-foreground tabular-nums">
          {confirmedPct}% confirmed
        </span>
      </div>

      <div className="flex flex-col gap-1.5 rounded-[14px] border border-border bg-secondary px-5 py-4">
        <span className="text-[11px] font-medium text-muted-foreground">
          Declined (No)
        </span>
        <span className="font-heading text-[30px] font-semibold leading-tight text-primary tabular-nums">
          {declined}
        </span>
        <span className="text-[12px] font-medium text-primary-muted tabular-nums">
          {declinedPct}% declined
        </span>
      </div>

      <div className="flex flex-col gap-1.5 rounded-[14px] border border-border bg-muhurat px-5 py-4">
        <span className="text-[11px] font-medium text-muted-foreground">
          Pending RSVP
        </span>
        <span className="font-heading text-[30px] font-semibold leading-tight text-muhurat-foreground tabular-nums">
          {pending}
        </span>
        <span className="text-[12px] font-medium text-muhurat-foreground">
          Awaiting Yes/No reply
        </span>
      </div>
    </section>
  );
}
