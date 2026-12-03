const METRICS = [
  {
    value: "5+ Ceremonies",
    label: "Anchored around your exact Muhurat window",
  },
  {
    value: "AI Studio",
    label: "Custom wedding hashtags & WhatsApp-ready invite posters",
  },
  {
    value: "T-7 Days RSVP",
    label: "Automated WhatsApp & SMS Yes/No confirmation",
  },
  {
    value: "0 Guest Apps",
    label: "One-tap mobile RSVP link & ceremony nudges",
  },
];

export function MetricsStrip() {
  return (
    <section className="w-full border-y border-border bg-card">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-6 px-6 py-8 sm:grid-cols-2 md:px-12 lg:grid-cols-4 lg:px-20">
        {METRICS.map((metric) => (
          <div key={metric.value} className="flex flex-col gap-1">
            <p className="font-heading text-[24px] font-semibold leading-tight text-primary tabular-nums">
              {metric.value}
            </p>
            <p className="text-[13px] font-normal leading-[1.4] text-muted-foreground">
              {metric.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
