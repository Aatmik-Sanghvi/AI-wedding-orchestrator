import Image from "next/image";

const TOP_MODULES = [
  {
    id: "schedule-module",
    icon: "/images/landing/icon-ceremony.svg",
    tag: "Event schedule",
    title: "Ceremony & Muhurat Dashboard",
    description:
      "Master event calendar anchoring Haldi, Mehendi, Sangeet, Baraat, Muhurat, and Reception with automated reminder triggers.",
  },
  {
    id: "studio",
    icon: "/images/landing/icon-studio.svg",
    tag: "AI hashtag + poster",
    title: "AI Creative Studio",
    description:
      "Generate personalized wedding hashtags and custom invite posters with Muhurat & venue baked in—share to WhatsApp & Instagram in one click.",
  },
  {
    id: "menu-module",
    icon: "/images/landing/icon-menu.svg",
    tag: "Coming Soon",
    comingSoon: true,
    title: "Banquet & Hotel Menu Explorer",
    description:
      "Upcoming: Filter curated vegetarian & Jain menus by price/plate, parse uploaded venue PDF quotes with AI, and request tastings.",
  },
];

const BOTTOM_MODULES = [
  {
    id: "rsvps",
    icon: "/images/landing/icon-rsvp.svg",
    tag: "WhatsApp + Personal Link",
    comingSoon: false,
    title: "Personal Link & WhatsApp RSVPs",
    description:
      "Import your guest list via CSV and share zero-login personal RSVP links directly on WhatsApp—scoped per side and per ceremony.",
  },
  {
    id: "reminders-module",
    icon: "/images/landing/icon-reminders.svg",
    tag: "Coming Soon",
    comingSoon: true,
    title: "Automated Ceremony Reminders",
    description:
      "Upcoming: Scheduled WhatsApp nudges ahead of every Baraat or Muhurat with exact start times, auspicious windows, and venue pins.",
  },
];

export function Capabilities() {
  return (
    <section className="w-full bg-background">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-10 px-6 py-14 md:px-12 lg:px-20 lg:py-[72px]">
        <div className="flex max-w-[760px] flex-col items-center gap-3 text-center">
          <span className="inline-flex items-center justify-center rounded-full border border-border bg-secondary px-3.5 py-1.5 text-[12px] font-medium leading-none text-primary">
            The orchestrator platform
          </span>
          <h2 className="font-heading text-3xl font-semibold leading-tight text-foreground sm:text-[38px]">
            Five Modules. One Calm Wedding Journey
          </h2>
          <p className="text-[16px] font-normal leading-[1.5] text-muted-foreground">
            Designed specifically for Indian multi-day weddings—eliminating
            scattered spreadsheets, missed Muhurat timings, and last-minute
            guest confusion.
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-3">
          {TOP_MODULES.map((mod) => (
            <div
              key={mod.title}
              id={mod.id}
              className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center justify-center rounded-md bg-secondary p-2.5">
                  <Image
                    src={mod.icon}
                    alt=""
                    width={20}
                    height={20}
                    className="size-5"
                  />
                </div>
                <span
                  className={`inline-flex items-center justify-center rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none ${
                    "comingSoon" in mod && mod.comingSoon
                      ? "border-muhurat-border bg-muhurat text-muhurat-foreground"
                      : "border-border bg-background text-primary-muted"
                  }`}
                >
                  {mod.tag}
                </span>
              </div>
              <h3 className="font-heading text-[20px] font-semibold leading-snug text-foreground">
                {mod.title}
              </h3>
              <p className="text-[14px] font-normal leading-[1.5] text-muted-foreground">
                {mod.description}
              </p>
            </div>
          ))}
        </div>

        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2">
          {BOTTOM_MODULES.map((mod) => (
            <div
              key={mod.title}
              id={mod.id}
              className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center justify-center rounded-md bg-secondary p-2.5">
                  <Image
                    src={mod.icon}
                    alt=""
                    width={20}
                    height={20}
                    className="size-5"
                  />
                </div>
                <span
                  className={`inline-flex items-center justify-center rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none ${
                    "comingSoon" in mod && mod.comingSoon
                      ? "border-muhurat-border bg-muhurat text-muhurat-foreground"
                      : "border-border bg-background text-primary-muted"
                  }`}
                >
                  {mod.tag}
                </span>
              </div>
              <h3 className="font-heading text-[20px] font-semibold leading-snug text-foreground">
                {mod.title}
              </h3>
              <p className="text-[14px] font-normal leading-[1.5] text-muted-foreground">
                {mod.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
