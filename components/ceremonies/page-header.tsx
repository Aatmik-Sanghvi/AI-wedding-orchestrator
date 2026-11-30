export function CeremonyPageHeader() {
  return (
    <header className="flex flex-col gap-2 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] font-medium text-muted-foreground">
          Wedding workspace &nbsp;/&nbsp; Ceremony &amp; Muhurat
        </p>
        <span className="inline-flex items-center rounded-[8px] bg-card px-3 py-1 text-[12px] font-medium text-muted-foreground">
          Planning together
        </span>
      </div>

      <h1 className="font-heading text-3xl font-normal leading-tight text-foreground sm:text-[34px]">
        Every moment, in harmony
      </h1>
      <p className="text-[14px] font-normal text-muted-foreground">
        Your wedding schedule, beautifully in sync
      </p>
    </header>
  );
}
