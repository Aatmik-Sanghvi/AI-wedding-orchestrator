import { Users } from "lucide-react";
import { GuestSide } from "@/lib/guests";

interface GuestSideSelectorProps {
  onSelectSide: (side: GuestSide) => void;
}

export function GuestSideSelector({ onSelectSide }: GuestSideSelectorProps) {
  return (
    <section
      aria-label="Select wedding side"
      data-tour="guests-side-control"
      className="flex flex-col gap-5 rounded-[16px] border border-border bg-card p-6 sm:p-8"
    >
      <div className="flex flex-col gap-2 max-w-xl">
        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1 text-[11px] font-medium text-primary">
          <Users className="size-3.5" />
          <span>Select your side</span>
        </div>
        <h2 className="font-heading text-[26px] font-normal leading-snug text-foreground">
          Are you planning from the Bride&apos;s side or Groom&apos;s side?
        </h2>
        <p className="text-[14px] leading-relaxed text-muted-foreground">
          Each side manages their own relatives and guest list separately. Choose
          your side to set up your guest list for this wedding.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onSelectSide("bride")}
          className="group flex cursor-pointer flex-col items-start gap-2 rounded-[14px] border border-border bg-background p-5 text-left transition-colors hover:border-primary hover:bg-secondary/40"
        >
          <span className="font-heading text-[22px] font-normal text-foreground group-hover:text-primary">
            Bride&apos;s Side
          </span>
          <span className="text-[13px] text-muted-foreground">
            Manage invitations, WhatsApp RSVPs, and personal links for the
            bride&apos;s family, friends, and VIPs.
          </span>
          <span className="mt-2 inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-[12px] font-medium text-primary-foreground">
            Continue as Bride&apos;s Side
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSide("groom")}
          className="group flex cursor-pointer flex-col items-start gap-2 rounded-[14px] border border-border bg-background p-5 text-left transition-colors hover:border-primary hover:bg-secondary/40"
        >
          <span className="font-heading text-[22px] font-normal text-foreground group-hover:text-primary">
            Groom&apos;s Side
          </span>
          <span className="text-[13px] text-muted-foreground">
            Manage invitations, WhatsApp RSVPs, and personal links for the
            groom&apos;s family, friends, and VIPs.
          </span>
          <span className="mt-2 inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-[12px] font-medium text-primary-foreground">
            Continue as Groom&apos;s Side
          </span>
        </button>
      </div>
    </section>
  );
}
