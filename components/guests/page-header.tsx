import { Compass } from "lucide-react";
import { GuestSide, getGuestSideTitle } from "@/lib/guests";

interface GuestsPageHeaderProps {
  side: GuestSide | null;
  tourOpen: boolean;
  onStartTour: () => void;
  onSwitchSide?: () => void;
}

export function GuestsPageHeader({
  side,
  tourOpen,
  onStartTour,
  onSwitchSide,
}: GuestsPageHeaderProps) {
  const title = side ? getGuestSideTitle(side) : "Guest List & RSVPs";
  const subtitle = side
    ? `Manage invitations, WhatsApp RSVPs, and personal links for the ${
        side === "bride" ? "bride's" : "groom's"
      } side.`
    : "Choose your side of the wedding to manage invitations and responses.";

  return (
    <header className="flex flex-col gap-2 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] font-medium text-muted-foreground">
          Wedding workspace &nbsp;/&nbsp; {title}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onStartTour}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-1 text-[12px] font-medium transition-colors ${
              tourOpen
                ? "border-muhurat-border bg-muhurat text-muhurat-foreground"
                : "border-border bg-card text-primary hover:bg-secondary"
            }`}
          >
            <Compass className="size-3.5" />
            <span>{tourOpen ? "Tour Active" : "Product Tour"}</span>
          </button>
          {side && onSwitchSide ? (
            <button
              type="button"
              data-tour="guests-side-control"
              onClick={onSwitchSide}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-border bg-card px-3 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>
                {side === "bride" ? "Bride's side" : "Groom's side"}
              </span>
              <span className="text-border-strong">·</span>
              <span className="text-primary">
                Switch to {side === "bride" ? "Groom's" : "Bride's"}
              </span>
            </button>
          ) : (
            <span className="inline-flex items-center rounded-[8px] bg-card px-3 py-1 text-[12px] font-medium text-muted-foreground">
              Single-side view
            </span>
          )}
        </div>
      </div>

      <h1 className="font-heading text-3xl font-normal leading-tight text-foreground sm:text-[34px]">
        {title}
      </h1>
      <p className="text-[14px] font-normal text-muted-foreground">
        {subtitle}
      </p>
    </header>
  );
}
