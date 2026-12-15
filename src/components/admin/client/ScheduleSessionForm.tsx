"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { scheduleClientSessionAction } from "@/lib/admin/actions/clients";

export type ScheduleSessionService = {
  id: string;
  title: string;
  durationMinutes?: number;
};

export function ScheduleSessionForm({
  clientId,
  services,
}: {
  clientId: string;
  services: ScheduleSessionService[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [scheduledAt, setScheduledAt] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (services.length === 0) return null;

  return (
    <div>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg border border-accent px-3 py-1.5 text-sm text-accent"
        >
          + Add session
        </button>
      ) : (
        <div className="rounded-2xl border border-border p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="schedule-service" className="type-caption">
                Service
              </label>
              <select
                id="schedule-service"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                    {s.durationMinutes ? ` · ${s.durationMinutes} min` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="schedule-at" className="type-caption">
                Date and time (Riga)
              </label>
              <input
                id="schedule-at"
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isPending || !serviceId || !scheduledAt}
              onClick={() =>
                startTransition(async () => {
                  setError("");
                  setNotice("");
                  const r = await scheduleClientSessionAction(clientId, {
                    serviceId,
                    scheduledAt,
                  });
                  if (r.error) setError(r.error);
                  else {
                    setNotice("Session scheduled and added to the calendar.");
                    setScheduledAt("");
                    setOpen(false);
                    router.refresh();
                  }
                })
              }
              className="rounded-lg bg-accent px-3 py-1.5 text-sm text-white disabled:opacity-40"
            >
              Schedule session
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="type-caption text-ink-subtle hover:text-ink"
            >
              Cancel
            </button>
            {error && <span className="text-sm text-red-600">{error}</span>}
            {notice && <span className="text-sm text-green-700">{notice}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
