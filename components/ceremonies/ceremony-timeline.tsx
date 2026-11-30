"use client";

import { useState } from "react";
import {
  Ceremony,
  formatShortDate,
  formatTime12h,
  formatTimeRange12h,
  getPreviousDayShortDate,
  getTimeOfDayLabel,
  groupCeremoniesByDate,
} from "@/lib/ceremonies";

interface CeremonyTimelineProps {
  ceremonies: Ceremony[];
  onAddCeremony: () => void;
  onSetMuhurat: () => void;
  onEditCeremony: (ceremony: Ceremony) => void;
}

export function CeremonyTimeline({
  ceremonies,
  onAddCeremony,
  onSetMuhurat,
  onEditCeremony,
}: CeremonyTimelineProps) {
  const [viewMode, setViewMode] = useState<"timeline" | "calendar">("timeline");
  const groups = groupCeremoniesByDate(ceremonies);

  return (
    <section aria-label="The celebration timeline" className="flex flex-col gap-5 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-[25px] font-normal leading-snug text-foreground">
            The celebration timeline
          </h2>
          <p className="text-[12px] font-normal text-muted-foreground">
            All times in India Standard Time (IST)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            data-tour="ceremonies-view-toggle"
            role="group"
            aria-label="Schedule view mode"
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              className={`cursor-pointer rounded-[7px] px-3 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                viewMode === "timeline"
                  ? "bg-secondary text-primary"
                  : "bg-card text-muted-foreground hover:text-primary"
              }`}
            >
              Timeline
            </button>
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`cursor-pointer rounded-[7px] px-3 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                viewMode === "calendar"
                  ? "bg-secondary text-primary"
                  : "bg-card text-muted-foreground hover:text-primary"
              }`}
            >
              Calendar
            </button>
          </div>

          <button
            data-tour="ceremonies-add-button"
            type="button"
            onClick={onAddCeremony}
            className="inline-flex cursor-pointer items-center justify-center rounded-[8px] bg-primary px-4 py-2.5 text-[14px] font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            + Add ceremony
          </button>
        </div>
      </div>

      {ceremonies.length === 0 ? (
        <div
          data-tour="ceremonies-timeline-area"
          className="flex flex-col items-start gap-4 rounded-[14px] bg-card p-6 sm:max-w-md"
        >
          <span className="inline-flex items-center rounded-[7px] bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
            Empty / First visit
          </span>
          <span className="font-heading text-[42px] font-normal leading-none text-muhurat-foreground tabular-nums">
            01
          </span>
          <h3 className="font-heading text-[25px] font-normal leading-snug text-foreground">
            Begin with your Muhurat
          </h3>
          <p className="text-[14px] font-normal leading-relaxed text-muted-foreground">
            Set the auspicious date and time first. We&apos;ll build your
            celebration timeline around it.
          </p>
          <button
            type="button"
            onClick={onSetMuhurat}
            className="mt-2 inline-flex w-full cursor-pointer items-center justify-center rounded-[8px] bg-primary px-4 py-3 text-[14px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Set Muhurat
          </button>
          <p className="text-[11px] font-normal text-muted-foreground">
            Step 1 of 2 · Muhurat → Ceremonies
          </p>
        </div>
      ) : viewMode === "timeline" ? (
        <div data-tour="ceremonies-timeline-area" className="flex flex-col gap-6">
          {groups.map((group) => {
            const isDenseDay = group.items.length > 2;
            const dayHeading =
              isDenseDay
                ? `${group.heading} · ${group.items.length} ceremonies`
                : group.heading;

            return (
              <div key={group.date} className="flex flex-col gap-3">
                <p className="text-[12px] font-medium text-muted-foreground">
                  {dayHeading}
                </p>

                <div className="flex flex-col gap-3">
                  {group.items.map((ceremony) => {
                    const timeRange = formatTimeRange12h(
                      ceremony.startTime,
                      ceremony.endTime
                    );
                    const prevDay = getPreviousDayShortDate(ceremony.date);
                    const start12 = formatTime12h(ceremony.startTime);

                    return (
                      <div
                        key={ceremony.id}
                        className={`flex flex-col justify-between gap-4 rounded-[12px] p-4 transition-colors md:flex-row md:items-center ${
                          ceremony.isMuhurat ? "bg-muhurat" : "bg-card"
                        }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                          {isDenseDay ? (
                            <div className="flex min-w-[128px] flex-col gap-1 px-1">
                              <span
                                className={`text-[16px] font-semibold tabular-nums ${
                                  ceremony.isMuhurat
                                    ? "text-muhurat-foreground"
                                    : "text-primary"
                                }`}
                              >
                                {timeRange}
                              </span>
                              <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                                {formatShortDate(ceremony.date)}
                              </span>
                            </div>
                          ) : (
                            <div
                              className={`flex min-w-[112px] flex-col gap-1 rounded-[8px] px-3 py-3 ${
                                ceremony.isMuhurat
                                  ? "bg-card/80"
                                  : "bg-background"
                              }`}
                            >
                              <span
                                className={`text-[18px] font-semibold leading-tight tabular-nums ${
                                  ceremony.isMuhurat
                                    ? "text-muhurat-foreground"
                                    : "text-primary"
                                }`}
                              >
                                {start12}
                              </span>
                              <span className="text-[11px] font-medium text-muted-foreground">
                                {getTimeOfDayLabel(ceremony.startTime)}
                              </span>
                            </div>
                          )}

                          <div className="flex flex-col gap-1">
                            <h3 className="text-[18px] font-semibold leading-snug text-foreground">
                              {ceremony.name}
                            </h3>
                            <p className="text-[13px] font-normal text-muted-foreground tabular-nums">
                              {isDenseDay
                                ? ceremony.venueName
                                : `${timeRange}  ·  ${ceremony.venueName}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 md:justify-end">
                          <div className="flex flex-col items-start gap-1.5 md:items-end">
                            <span
                              className={
                                ceremony.isMuhurat
                                  ? "inline-flex items-center rounded-[7px] bg-muhurat-border px-2.5 py-1 text-[12px] font-medium text-muhurat-foreground"
                                  : "inline-flex items-center rounded-[7px] bg-success px-2.5 py-1 text-[12px] font-medium text-success-foreground"
                              }
                            >
                              {ceremony.isMuhurat
                                ? "Auspicious Muhurat"
                                : ceremony.reminderChannel}
                            </span>
                            <span className="text-[11px] font-normal text-muted-foreground tabular-nums">
                              {ceremony.isMuhurat
                                ? `WhatsApp + SMS · ${prevDay}, ${start12}`
                                : `Next reminder · ${prevDay}, ${start12}`}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onEditCeremony(ceremony)}
                            className="cursor-pointer px-2 py-1 text-[12px] font-semibold text-primary transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          data-tour="ceremonies-timeline-area"
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {groups.map((group) => (
            <div
              key={group.date}
              className="flex flex-col gap-3 rounded-[14px] border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <span className="text-[12px] font-semibold text-primary">
                  {formatShortDate(group.date)}
                </span>
                <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                  {group.items.length}{" "}
                  {group.items.length === 1 ? "ceremony" : "ceremonies"}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {group.items.map((ceremony) => (
                  <button
                    key={ceremony.id}
                    type="button"
                    onClick={() => onEditCeremony(ceremony)}
                    className={`flex cursor-pointer flex-col gap-1 rounded-[10px] p-3 text-left transition-colors ${
                      ceremony.isMuhurat
                        ? "border border-muhurat-border bg-muhurat hover:bg-muhurat/80"
                        : "border border-border bg-background hover:bg-secondary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-semibold tabular-nums ${
                          ceremony.isMuhurat
                            ? "text-muhurat-foreground"
                            : "text-primary"
                        }`}
                      >
                        {formatTimeRange12h(ceremony.startTime, ceremony.endTime)}
                      </span>
                      {ceremony.isMuhurat && (
                        <span className="rounded bg-muhurat-border px-1.5 py-0.5 text-[10px] font-medium text-muhurat-foreground">
                          Muhurat
                        </span>
                      )}
                    </div>
                    <p className="text-[14px] font-semibold text-foreground">
                      {ceremony.name}
                    </p>
                    <p className="text-[12px] text-muted-foreground">
                      {ceremony.venueName}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {ceremonies.length > 0 && (
        <p className="pt-2 text-[12px] font-normal text-muted-foreground">
          All {ceremonies.length}{" "}
          {ceremonies.length === 1 ? "ceremony is" : "ceremonies are"} scheduled.
          Only event timings live here—no task lists.
        </p>
      )}
    </section>
  );
}
