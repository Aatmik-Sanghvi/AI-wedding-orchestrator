"use client";

import { useState } from "react";
import { RemindersPageHeader } from "@/components/reminders/page-header";
import { ReminderLogsPanel } from "@/components/reminders/reminder-logs-panel";
import { ReminderSettingsPanel } from "@/components/reminders/reminder-settings-panel";
import {
  INITIAL_REMINDER_LOGS,
  INITIAL_REMINDER_RULES,
  LeadHours,
  ReminderLogEntry,
  ReminderRule,
} from "@/lib/reminders";

export default function RemindersPage() {
  const [rules, setRules] = useState<ReminderRule[]>(INITIAL_REMINDER_RULES);
  const [logs, setLogs] = useState<ReminderLogEntry[]>(INITIAL_REMINDER_LOGS);
  const [savedNotice, setSavedNotice] = useState(false);

  function handleChangeLeadHours(id: string, hours: LeadHours) {
    setRules((prev) =>
      prev.map((rule) =>
        rule.id === id ? { ...rule, leadHours: hours } : rule
      )
    );
    setSavedNotice(false);
  }

  function handleSaveSchedule() {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  function handleSendTestReminder() {
    const target = rules[0];
    const testEntry: ReminderLogEntry = {
      id: `log-test-${Date.now()}`,
      guestName: "Priya Sharma (Test)",
      ceremonyLabel: target ? `${target.ceremonyName.split(" ")[0]} (${target.leadHours}h)` : "Test",
      channel: "WhatsApp",
      status: "Sent",
      timestamp: "Just now",
    };
    setLogs((prev) => [testEntry, ...prev]);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1132px] min-w-0 flex-col">
      <RemindersPageHeader />
      <div className="flex min-w-0 flex-col items-stretch gap-6 xl:flex-row xl:items-start">
        <ReminderSettingsPanel
          rules={rules}
          onChangeLeadHours={handleChangeLeadHours}
          onSaveSchedule={handleSaveSchedule}
          savedNotice={savedNotice}
        />
        <ReminderLogsPanel
          nextJobRule={rules[0]}
          logs={logs}
          onSendTestReminder={handleSendTestReminder}
        />
      </div>
    </div>
  );
}
