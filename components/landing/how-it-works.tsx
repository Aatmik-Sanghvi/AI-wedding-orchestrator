const STEPS = [
  {
    number: "01",
    title: "Set Muhurat & Ceremonies",
    description:
      "Add your auspicious Muhurat window, ceremony dates, and venues into one master event schedule.",
  },
  {
    number: "02",
    title: "Create Poster & Shortlist Menus",
    description:
      "Generate your #hashtag + invite poster with AI, share to WhatsApp, and filter vegetarian menus by plate budget.",
  },
  {
    number: "03",
    title: "Automate RSVPs & Reminders",
    description:
      "Import your guest list, trigger T-7 day Yes/No RSVPs, and let scheduled WhatsApp & SMS reminders run on autopilot.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="w-full bg-background">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-9 px-6 py-14 md:px-12 lg:px-20 lg:py-[72px]">
        <h2 className="text-center font-heading text-3xl font-semibold leading-tight text-foreground sm:text-[34px]">
          From First Muhurat to Final Bidai in Three Steps
        </h2>

        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6"
            >
              <span className="font-heading text-[28px] font-semibold leading-none text-primary tabular-nums">
                {step.number}
              </span>
              <h3 className="font-sans text-[16px] font-semibold leading-snug text-foreground">
                {step.title}
              </h3>
              <p className="text-[14px] font-normal leading-[1.5] text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
