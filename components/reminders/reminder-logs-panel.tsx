import {
  ReminderLogEntry,
  ReminderRule,
  computeSendTimeLabel,
} from "@/lib/reminders";

interface ReminderLogsPanelProps {
  nextJobRule: ReminderRule | undefined;
  logs: ReminderLogEntry[];
  onSendTestReminder: () => void;
}

export function ReminderLogsPanel({
  nextJobRule,
  logs,
  onSendTestReminder,
}: ReminderLogsPanelProps) {
  const nextSendLabel = nextJobRule
    ? computeSendTimeLabel(nextJobRule.dateTimeIso, nextJobRule.leadHours)
    : "13 Feb, 10:00 AM";

  return (
    <section
      aria-label="WhatsApp sandbox and delivery logs"
      className="flex w-full min-w-0 flex-1 flex-col gap-4 rounded-[16px] border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-primary-muted">
            02 / WhatsApp sandbox &amp; delivery logs
          </span>
          <h2 className="font-heading text-[24px] font-normal leading-snug text-foreground">
            Scheduled &amp; Sent Reminders
          </h2>
        </div>

        <button
          type="button"
          onClick={onSendTestReminder}
          className="cursor-pointer rounded-[8px] bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Test WhatsApp Now
        </button>
      </div>

      {nextJobRule && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-border bg-background p-4">
          <div className="flex flex-col gap-1">
            <p className="text-[13px] font-semibold text-foreground">
              Next scheduled job: {nextJobRule.ceremonyName} (
              {nextJobRule.leadHours}h before)
            </p>
            <p className="text-[12px] text-muted-foreground tabular-nums">
              {nextSendLabel} IST • 210 Confirmed Guests (WhatsApp)
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-muhurat px-3 py-1 text-[11px] font-medium text-muhurat-foreground">
            Queued
          </span>
        </div>
      )}

      <div className="flex flex-col divide-y divide-border rounded-[12px] border border-border md:hidden">
        {logs.map((entry) => (
          <div
            key={entry.id}
            className="flex flex-col gap-2 bg-card p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[13px] font-medium text-foreground">
                  {entry.guestName}
                </p>
                <p className="text-[12px] text-muted-foreground">
                  {entry.ceremonyLabel} · {entry.channel}
                </p>
              </div>
              {entry.status === "Sent" ? (
                <span className="inline-flex shrink-0 items-center rounded-full bg-success px-2.5 py-0.5 text-[11px] font-medium text-success-foreground">
                  ✓ Sent
                </span>
              ) : entry.status === "Failed" ? (
                <span className="inline-flex shrink-0 items-center rounded-full bg-destructive/10 px-2.5 py-0.5 text-[11px] font-medium text-destructive">
                  Failed
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center rounded-full bg-muhurat px-2.5 py-0.5 text-[11px] font-medium text-muhurat-foreground">
                  Queued
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {entry.timestamp}
            </p>
          </div>
        ))}
      </div>

      <div className="hidden rounded-[12px] border border-border md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-background text-[11px] font-medium text-muted-foreground">
              <th className="px-4 py-2.5 font-medium">Guest</th>
              <th className="px-3 py-2.5 font-medium">Ceremony</th>
              <th className="px-3 py-2.5 font-medium">Channel</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 text-right font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((entry) => (
              <tr
                key={entry.id}
                className="border-b border-border bg-card last:border-b-0"
              >
                <td className="px-4 py-3 text-[13px] font-medium text-foreground">
                  {entry.guestName}
                </td>
                <td className="px-3 py-3 text-[12px] text-muted-foreground">
                  {entry.ceremonyLabel}
                </td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                    {entry.channel}
                  </span>
                </td>
                <td className="px-3 py-3">
                  {entry.status === "Sent" ? (
                    <span className="inline-flex items-center rounded-full bg-success px-2.5 py-0.5 text-[11px] font-medium text-success-foreground">
                      ✓ Sent
                    </span>
                  ) : entry.status === "Failed" ? (
                    <span className="inline-flex items-center rounded-full bg-destructive/10 px-2.5 py-0.5 text-[11px] font-medium text-destructive">
                      Failed
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-muhurat px-2.5 py-0.5 text-[11px] font-medium text-muhurat-foreground">
                      Queued
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right text-[12px] text-muted-foreground tabular-nums">
                  {entry.timestamp}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
