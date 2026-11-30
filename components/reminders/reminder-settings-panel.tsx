"use client";

import { ChevronDown } from "lucide-react";
import {
  LEAD_HOUR_OPTIONS,
  LeadHours,
  ReminderRule,
  computeSendTimeLabel,
} from "@/lib/reminders";

interface ReminderSettingsPanelProps {
  rules: ReminderRule[];
  onChangeLeadHours: (id: string, hours: LeadHours) => void;
  onSaveSchedule: () => void;
  savedNotice: boolean;
}

export function ReminderSettingsPanel({
  rules,
  onChangeLeadHours,
  onSaveSchedule,
  savedNotice,
}: ReminderSettingsPanelProps) {
  return (
    <section
      aria-label="Per-ceremony reminder timing"
      className="flex w-full min-w-0 flex-col gap-4 rounded-[16px] border border-border bg-card p-5 sm:p-6 xl:w-[460px] xl:shrink-0 2xl:w-[520px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-primary-muted">
          01 / Per-ceremony reminder timing
        </span>
        <span className="inline-flex items-center rounded-full bg-success px-3 py-1 text-[11px] font-medium text-success-foreground">
          WhatsApp Only (Phase 1)
        </span>
      </div>

      <h2 className="font-heading text-[24px] font-normal leading-snug text-foreground">
        Set Hours Before Each Function
      </h2>

      <p className="text-[13px] font-normal leading-relaxed text-muted-foreground">
        Guests automatically receive a WhatsApp reminder before each ceremony at
        the exact hours you configure below (SMS deferred to Phase 2).
      </p>

      <div className="flex flex-col gap-3">
        {rules.map((rule) => {
          const sendLabel = computeSendTimeLabel(
            rule.dateTimeIso,
            rule.leadHours
          );

          return (
            <div
              key={rule.id}
              className={`flex flex-col gap-3 rounded-[10px] border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between ${
                rule.isMuhurat
                  ? "border-muhurat-border bg-muhurat"
                  : "border-border bg-background"
              }`}
            >
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-[14px] font-semibold text-foreground">
                  {rule.ceremonyName}
                </p>
                <p className="text-[12px] text-muted-foreground tabular-nums">
                  {rule.displayDateTime} • Sends {sendLabel}
                </p>
              </div>

              <div className="relative w-full shrink-0 sm:w-auto">
                <select
                  aria-label={`Reminder timing for ${rule.ceremonyName}`}
                  value={rule.leadHours}
                  onChange={(e) =>
                    onChangeLeadHours(
                      rule.id,
                      Number(e.target.value) as LeadHours
                    )
                  }
                  className="h-9 w-full cursor-pointer appearance-none rounded-[7px] border border-border-strong bg-card pr-7 pl-3 text-[12px] font-medium text-primary focus:border-primary focus:outline-none sm:h-8 sm:w-auto"
                >
                  {LEAD_HOUR_OPTIONS.map((hrs) => (
                    <option key={hrs} value={hrs}>
                      {hrs} hours before
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <span className="text-[12px] text-muted-foreground">
          Time zone: Asia/Kolkata (IST) • Bride&apos;s &amp; Groom&apos;s Lists
        </span>

        <button
          type="button"
          onClick={onSaveSchedule}
          className="cursor-pointer rounded-[8px] bg-primary px-4 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {savedNotice ? "Schedule Saved ✓" : "Save Reminder Schedule"}
        </button>
      </div>
    </section>
  );
}
