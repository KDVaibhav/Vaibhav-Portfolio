"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { BoardData, Task } from "@/lib/gtm/types";
import { STATUSES } from "@/lib/gtm/types";
import { LANES, OWNER_TONE, ownerLabel } from "@/lib/gtm/labels";
import { describeEvent } from "@/lib/gtm/timeline";
import { fmtIst } from "@/lib/gtm/format";

function Pill({ children, tone }: { children: React.ReactNode; tone?: string }) {
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[11px] leading-4 ${tone ?? "border-white-300/40 text-white-100"}`}>
      {children}
    </span>
  );
}

const inputClass =
  "rounded-lg border border-white-300/40 bg-black-100 px-3 py-2 text-sm text-white placeholder:text-white-200/50 focus:border-purple/60 focus:outline-none";

type SendResult = { ok: boolean; status: number; error?: string };

async function send(body: Record<string, unknown>): Promise<SendResult> {
  const res = await fetch("/api/board/events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  return { ok: res.ok, status: res.status, error: data.error };
}

function TaskCard({
  task,
  busy,
  onMove,
}: {
  task: Task;
  busy: boolean;
  onMove: (task: Task, status: string) => void;
}) {
  return (
    <div className="rounded-xl border border-white-300/30 bg-black-100 p-3">
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <Pill>{task.lane}</Pill>
        <Pill tone={OWNER_TONE[task.owner]}>{ownerLabel(task.owner)}</Pill>
      </div>
      <a href={`/gtm/board/t/${encodeURIComponent(task.id)}`} className="block text-sm leading-snug text-white hover:text-purple">
        {task.title}
      </a>
      {task.blocked_reason && <p className="mt-1 text-xs leading-snug text-rose-300">{task.blocked_reason}</p>}
      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-white-200">
        <span>{fmtIst(task.updated_at)} IST</span>
        <span>
          {task.seq} {task.seq === 1 ? "change" : "changes"}
        </span>
      </div>
      <label className="mt-2 flex items-center gap-2 text-[11px] text-white-200">
        Move to
        <select
          value={task.status}
          disabled={busy}
          onChange={(e) => onMove(task, e.target.value)}
          className="flex-1 rounded-md border border-white-300/40 bg-black-100 px-2 py-1 text-[11px] text-white disabled:opacity-50"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function BoardView({ board, error }: { board: BoardData | null; error: string }) {
  const router = useRouter();
  const [lane, setLane] = useState("all");
  const [owner, setOwner] = useState("all");
  const [title, setTitle] = useState("");
  const [newLane, setNewLane] = useState("board");
  const [newOwner, setNewOwner] = useState("vaibhav");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [seenBusy, setSeenBusy] = useState(false);
  const [marked, setMarked] = useState(false);
  const [stale, setStale] = useState("");
  const [formError, setFormError] = useState("");

  const lanes = useMemo(() => Array.from(new Set((board?.tasks ?? []).map((t) => t.lane))).sort(), [board]);
  const shown = useMemo(
    () => (board?.tasks ?? []).filter((t) => (lane === "all" || t.lane === lane) && (owner === "all" || t.owner === owner)),
    [board, lane, owner],
  );

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return;
    setAdding(true);
    setFormError("");
    try {
      const id = `t-${Date.now().toString(36)}`;
      const res = await send({ task: { id, title: name, lane: newLane.trim() || "board", status: "todo", owner: newOwner } });
      if (!res.ok) {
        setFormError(res.error ?? "could not add the task");
        return;
      }
      setTitle("");
      router.refresh();
    } finally {
      setAdding(false);
    }
  };

  const move = async (task: Task, status: string) => {
    if (status === task.status) return;
    setBusyId(task.id);
    setStale("");
    try {
      const res = await send({ task: { id: task.id, status }, expected_seq: task.seq });
      if (res.status === 409) {
        setStale("Someone changed that task while this page was open, so nothing was overwritten. Reload to see it.");
        router.refresh();
        return;
      }
      if (!res.ok) {
        setStale(res.error ?? "could not move the task");
        return;
      }
      router.refresh();
    } finally {
      setBusyId("");
    }
  };

  const markSeen = async () => {
    setSeenBusy(true);
    try {
      const res = await fetch("/api/board/seen", { method: "POST" });
      if (res.ok) {
        setMarked(true);
        router.refresh();
      }
    } finally {
      setSeenBusy(false);
    }
  };

  const head = (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-white">Scratchboard</h1>
        <p className="text-sm text-white-200">
          {board
            ? `${board.tasks.length} ${board.tasks.length === 1 ? "task" : "tasks"} - ${board.eventCount} changes recorded - every change kept`
            : "what is on the board and what is being worked on"}
        </p>
      </div>
    </header>
  );

  if (error) {
    return (
      <div className="space-y-6">
        {head}
        <section className="rounded-2xl border border-rose-300/40 bg-black-200 p-5">
          <h2 className="mb-1 text-sm font-medium text-rose-300">Board unavailable</h2>
          <p className="text-sm text-white-200">The board is wired up but the database did not answer.</p>
          <code className="mt-2 block overflow-x-auto rounded-lg bg-black-100 p-3 text-xs text-white-100">{error}</code>
        </section>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="space-y-6">
        {head}
        <section className="rounded-2xl border border-white-300/40 bg-black-200 p-5">
          <h2 className="mb-2 text-sm font-medium text-white">No database yet</h2>
          <p className="text-sm text-white-200">
            The board is built and waiting for a database. Nothing is written until one exists, so nothing here is stale.
          </p>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-white-100">
            <li>In the Vercel project: Storage, then Neon, then create a database. Vercel injects DATABASE_URL.</li>
            <li>Apply the schema once: psql &quot;$DATABASE_URL&quot; -f db/migrations/0001_events.sql</li>
            <li>Set BOARD_TOKEN (the write token from the vault) and redeploy.</li>
          </ol>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {head}

      <section className="rounded-2xl border border-white-300/40 bg-black-200 p-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white-200">
            {board.lastLookedAt ? "Since you last looked" : "Latest changes"}
          </h2>
          <button
            onClick={markSeen}
            disabled={seenBusy || marked}
            className="rounded-full border border-white-300/40 px-3 py-1 text-xs text-white-100 transition-colors hover:border-purple/60 hover:text-white disabled:opacity-50"
          >
            {marked ? "Marked" : seenBusy ? "Marking..." : "Mark as seen"}
          </button>
        </div>
        <ul className="divide-y divide-white-300/20">
          {board.since.map((ev) => (
            <li
              key={`${ev.entity_id}-${ev.seq}`}
              className="grid gap-1 py-2 text-sm sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-3"
            >
              <span className="text-[11px] text-white-200">{fmtIst(ev.at)}</span>
              <a href={`/gtm/board/t/${encodeURIComponent(ev.entity_id)}`} className="truncate text-white hover:text-purple">
                {ev.title}
              </a>
              <span className="text-xs text-white-100">
                {describeEvent(ev)} <span className="text-white-200/60">by {ev.actor}</span>
              </span>
            </li>
          ))}
          {!board.since.length && <li className="py-2 text-sm text-white-200">Nothing has changed since you last looked.</li>}
        </ul>
        {board.lastLookedAt && (
          <p className="mt-2 text-[11px] text-white-200">
            Last marked seen {fmtIst(board.lastLookedAt)} IST{board.lastLookedBy ? ` by ${board.lastLookedBy}` : ""}.
          </p>
        )}
      </section>

      {stale && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/50 bg-amber-300/10 p-3 text-xs text-amber-200">
          <span>{stale}</span>
          <button
            onClick={() => {
              setStale("");
              router.refresh();
            }}
            className="rounded-full border border-amber-300/50 px-3 py-1"
          >
            Reload
          </button>
        </div>
      )}

      <form onSubmit={addTask} className="rounded-2xl border border-white-300/40 bg-black-200 p-5">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-white-200">Add a task</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs doing"
            aria-label="Task title"
            className={`${inputClass} min-w-[12rem] flex-1`}
          />
          <input
            value={newLane}
            onChange={(e) => setNewLane(e.target.value)}
            placeholder="lane"
            aria-label="Lane"
            className={`${inputClass} w-28`}
          />
          <select
            value={newOwner}
            onChange={(e) => setNewOwner(e.target.value)}
            aria-label="Owner"
            className={`${inputClass} w-32`}
          >
            <option value="vaibhav">Mine</option>
            <option value="instinct">Instinct</option>
          </select>
          <button
            type="submit"
            disabled={adding || !title.trim()}
            className="rounded-lg bg-purple/90 px-4 py-2 text-sm font-medium text-black-100 transition-opacity disabled:opacity-40"
          >
            {adding ? "Adding..." : "Add"}
          </button>
        </div>
        <p className="mt-2 text-[11px] text-white-200">
          It lands in Queued. Move it between lanes on its card. Every change is recorded with your name and kept in the
          task&apos;s history.
        </p>
        {formError && <p className="mt-1 text-[11px] text-rose-300">{formError}</p>}
      </form>

      <div className="flex flex-wrap items-center gap-2">
        {["all", ...lanes].map((l) => (
          <button
            key={l}
            onClick={() => setLane(l)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              lane === l ? "border-purple/60 bg-purple/10 text-white" : "border-white-300/40 text-white-100 hover:border-white-200"
            }`}
          >
            {l === "all" ? `All lanes (${board.tasks.length})` : `${l} (${board.tasks.filter((t) => t.lane === l).length})`}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-white-300/40" />
        {["all", "instinct", "vaibhav"].map((o) => (
          <button
            key={o}
            onClick={() => setOwner(o)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              owner === o ? "border-purple/60 bg-purple/10 text-white" : "border-white-300/40 text-white-100 hover:border-white-200"
            }`}
          >
            {o === "all" ? "Anyone" : ownerLabel(o)}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {LANES.map((l) => {
          const rows = shown.filter((t) => t.status === l.id);
          return (
            <section key={l.id} className="rounded-2xl border border-white-300/30 bg-black-200/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-white">{l.label}</h3>
                <span className="rounded-full border border-white-300/40 px-2 text-[11px] text-white-200">{rows.length}</span>
              </div>
              <p className="mb-3 mt-0.5 text-[11px] text-white-200/70">{l.sub}</p>
              <div className="space-y-2">
                {rows.map((t) => (
                  <TaskCard key={t.id} task={t} busy={busyId === t.id} onMove={move} />
                ))}
                {!rows.length && <p className="text-xs text-white-200/60">nothing</p>}
              </div>
            </section>
          );
        })}
      </div>

      <p className="text-xs text-white-200">
        You can add a task and move cards between lanes; agents write through the same endpoint with a token. Both go
        through one function, so a task&apos;s current state and its history cannot disagree. Open a card for its full
        history, with what changed before and after, and any past version.
      </p>
    </div>
  );
}
