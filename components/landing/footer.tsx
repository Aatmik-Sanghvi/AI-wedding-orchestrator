const FOOTER_LINKS = [
  { label: "Ceremony Dashboard", href: "/workspace/ceremonies" },
  { label: "AI Studio", href: "/workspace/studio" },
  { label: "Veg Menu Explorer", href: "/workspace/menus" },
  { label: "Guest RSVPs", href: "/workspace/guests" },
  { label: "DESIGN.md", href: "#how-it-works" },
];

export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 px-6 py-8 text-[13px] font-medium md:flex-row md:items-center md:px-12 lg:px-20">
        <p className="text-muted-foreground">
          Vows &amp; Hours &nbsp;•&nbsp; AI Wedding Timeline Orchestrator
          (Phase 1 Prototype)
        </p>
        <div className="flex flex-wrap items-center gap-6 text-primary">
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="transition-opacity hover:opacity-80"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
