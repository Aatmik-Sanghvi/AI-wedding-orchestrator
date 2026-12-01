export default function WorkspaceLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading workspace page"
      className="mx-auto flex w-full max-w-[1132px] animate-pulse flex-col gap-5"
    >
      <div className="flex flex-col gap-2 pb-4">
        <div className="h-3.5 w-48 rounded-full bg-secondary/70" />
        <div className="mt-1 h-9 w-72 rounded-[10px] bg-secondary" />
        <div className="h-4 w-96 max-w-full rounded-full bg-secondary/70" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="flex flex-col gap-2.5 rounded-[14px] border border-border bg-card px-5 py-4"
          >
            <div className="h-3 w-24 rounded-full bg-secondary/70" />
            <div className="h-8 w-16 rounded-[8px] bg-secondary" />
            <div className="h-3 w-32 rounded-full bg-secondary/60" />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-[16px] border border-border bg-card p-6">
        <div className="h-9 w-64 max-w-full rounded-[10px] bg-secondary/70" />
        <div className="h-12 w-full rounded-[10px] bg-background" />
        <div className="h-12 w-full rounded-[10px] bg-background" />
        <div className="h-12 w-full rounded-[10px] bg-background" />
      </div>
    </div>
  );
}
