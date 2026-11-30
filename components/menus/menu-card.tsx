import Image from "next/image";
import { VenueMenu } from "@/lib/menus";

interface MenuCardProps {
  menu: VenueMenu;
  isTastingRequested: boolean;
  onToggleTasting: (id: string) => void;
  onToggleShortlist: (id: string) => void;
}

export function MenuCard({
  menu,
  isTastingRequested,
  onToggleTasting,
  onToggleShortlist,
}: MenuCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[12px] border border-border-subtle bg-card">
      <div className="relative h-[126px] w-full bg-secondary">
        {menu.imageUrl ? (
          <Image
            src={menu.imageUrl}
            alt={`${menu.venueName} venue`}
            fill
            sizes="(max-width: 768px) 100vw, 364px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-secondary px-4 text-center text-[12px] font-medium text-primary">
            Uploaded Venue Quote
          </div>
        )}

        <span className="absolute top-3 left-3.5 inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[12px] font-medium text-primary">
          {menu.meal} · {menu.serviceHours}
        </span>

        <button
          type="button"
          onClick={() => onToggleShortlist(menu.id)}
          className={`absolute right-3.5 bottom-3 inline-flex cursor-pointer items-center rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors ${
            menu.isShortlisted
              ? "bg-secondary text-primary"
              : "bg-card/90 text-muted-foreground hover:text-primary"
          }`}
        >
          {menu.isShortlisted ? "Shortlisted" : "Shortlist"}
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="font-heading text-[22px] font-normal leading-snug text-foreground">
              {menu.venueName}
            </h3>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              {menu.sublocation}
            </p>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-[23px] font-semibold leading-none text-primary tabular-nums">
              ₹{menu.pricePerPlate.toLocaleString("en-IN")}
            </span>
            <span className="text-[12px] text-muted-foreground tabular-nums">
              / plate · {menu.guestCapacity} guests
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[12px] font-medium text-primary">
              {menu.dietaryTag}
            </span>
            {menu.secondaryTags.slice(0, 1).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full bg-background px-2.5 py-1 text-[12px] font-medium text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <p className="text-[11px] font-medium text-muted-foreground">
              Items included in plate
            </p>

            <div>
              <p className="text-[10px] font-semibold text-muted-foreground">
                Starters
              </p>
              <p className="text-[12px] leading-snug text-foreground">
                {menu.plateItems.starters}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold text-muted-foreground">
                Mains
              </p>
              <p className="text-[12px] leading-snug text-foreground">
                {menu.plateItems.mains}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold text-muted-foreground">
                Breads / Rice
              </p>
              <p className="text-[12px] leading-snug text-foreground">
                {menu.plateItems.breadsAndRice}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold text-muted-foreground">
                Desserts
              </p>
              <p className="text-[12px] leading-snug text-foreground">
                {menu.plateItems.desserts}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold text-muted-foreground">
                Live Counters
              </p>
              <p className="text-[12px] leading-snug text-foreground">
                {menu.plateItems.liveCounters}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <p className="text-[11px] text-muted-foreground">{menu.footerNote}</p>
          <button
            type="button"
            onClick={() => onToggleTasting(menu.id)}
            className={
              isTastingRequested
                ? "inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-[8px] bg-success px-4 text-[13px] font-semibold text-success-foreground transition-opacity hover:opacity-90"
                : "inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-[8px] bg-primary px-4 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            }
          >
            {isTastingRequested ? "Tasting Requested ✓" : "Request Tasting"}
          </button>
        </div>
      </div>
    </article>
  );
}
