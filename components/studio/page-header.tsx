import { Compass } from "lucide-react";

interface StudioPageHeaderProps {
  tourOpen: boolean;
  onStartTour: () => void;
}

export function StudioPageHeader({
  tourOpen,
  onStartTour,
}: StudioPageHeaderProps) {
  return (
    <header className="flex flex-col gap-2 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] font-medium text-muted-foreground">
          Wedding workspace &nbsp;/&nbsp; AI Creative Studio
        </p>
        <div className="flex items-center gap-2">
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
          <span className="inline-flex items-center rounded-[8px] bg-card px-3 py-1 text-[12px] font-medium text-muted-foreground">
            Planning together
          </span>
        </div>
      </div>

      <h1 className="font-heading text-3xl font-normal leading-tight text-foreground sm:text-[34px]">
        A little magic, made yours
      </h1>
      <p className="text-[14px] font-normal text-muted-foreground">
        Create invitations, hashtags and messages with AI
      </p>
    </header>
  );
}
