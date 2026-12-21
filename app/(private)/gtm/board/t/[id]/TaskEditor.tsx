"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { Task } from "@/lib/gtm/types";
import { STATUSES, OWNERS } from "@/lib/gtm/types";
import { ownerLabel } from "@/lib/gtm/labels";

const inputClass =
  "rounded-lg border border-white-300/40 bg-black-100 px-3 py-2 text-sm text-white placeholder:text-white-200/50 focus:border-purple/60 focus:outline-none";

// His edit path on one task. It posts to the same endpoint the agents use, so the
// change lands as an event with his name and the history cannot drift from the state.
export function TaskEditor({ task }: { task: Task }) {
  const router = useRouter();
  const [status, setStatus] = useState(task.status);
  const [owner, setOwner] = useState(task.owner);
  const [blocked, setBlocked] = useState(task.blocked_reason ?? "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [stale, setStale] = useState(false);

  const changed = status !== task.status || owner !== task.owner || blocked !== (task.blocked_reason ?? "");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!changed && !note.trim()) return;
    setBusy(true);
    setMessage("");
    setStale(false);
    try {
      const payload: Record<string, unknown> = { id: task.id };
      if (status !== task.status) payload.status = status;
      if (owner !== task.owner) payload.owner = owner;
      if (blocked !== (task.blocked_reason ?? "")) payload.blocked_reason = blocked;
      const res = await fetch("/api/board/events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ task: payload, note: note.trim() || undefined, expected_seq: task.seq }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 409) {
        setStale(true);
        setMessage("Someone changed this task while the page was open, so nothing was overwritten. Reload to see it.");
        return;
      }
      if (!res.ok) {
        setMessage(data.error ?? "could not save");
        return;
      }
      setNote("");
      setMessage("Saved.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-white-300/40 bg-black-200 p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-white-200">Change it</h2>
        <span className="text-[11px] text-white-200">saved as a change, with your name on it</span>
      </div>
      <form onSubmit={save} className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <label className="flex items-center gap-2 text-xs text-white-200">
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value as Task["status"])} className={inputClass}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-white-200">
            Owner
            <select value={owner} onChange={(e) => setOwner(e.target.value as Task["owner"])} className={inputClass}>
              {OWNERS.map((o) => (
                <option key={o} value={o}>
                  {ownerLabel(o)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-xs text-white-200">
          Blocked by
          <input
            value={blocked}
            onChange={(e) => setBlocked(e.target.value)}
            placeholder="what is in the way, if anything"
            className={`${inputClass} mt-1 w-full`}
          />
        </label>
        <label className="block text-xs text-white-200">
          Note
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="why, in one line"
            className={`${inputClass} mt-1 w-full`}
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy || (!changed && !note.trim())}
            className="rounded-lg bg-purple/90 px-4 py-2 text-sm font-medium text-black-100 transition-opacity disabled:opacity-40"
          >
            {busy ? "Saving..." : "Save"}
          </button>
          {message && <span className={`text-[11px] ${stale ? "text-amber-200" : "text-white-200"}`}>{message}</span>}
        </div>
      </form>
    </section>
  );
}
