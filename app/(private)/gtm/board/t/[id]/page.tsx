import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { DEFAULT_SCOPE, getTask, stateAt } from "@/lib/gtm/private";
import { buildTimeline } from "@/lib/gtm/timeline";
import { FIELD_LABEL, OWNER_TONE, STATUS_TONE, ownerLabel } from "@/lib/gtm/labels";
import { fmtIst } from "@/lib/gtm/format";
import { EDITABLE } from "@/lib/gtm/types";
import { hasDb, safeError } from "@/lib/db";
import { TaskEditor } from "./TaskEditor";

export const dynamic = "force-dynamic";

export const metadata = { title: "Task history", robots: { index: false, follow: false } };

function Pill({ children, tone }: { children: React.ReactNode; tone?: string }) {
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[11px] leading-4 ${tone ?? "border-white-300/40 text-white-100"}`}>
      {children}
    </span>
  );
}

export default async function TaskPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { seq?: string };
}) {
  await requireUser();

  const back = (
    <Link href="/gtm/board" className="text-xs text-white-200 transition-colors hover:text-white">
      Back to the board
    </Link>
  );

  if (!hasDb()) {
    return (
      <div className="space-y-4">
        {back}
        <p className="text-sm text-white-200">No database is connected yet, so there is no history to show.</p>
      </div>
    );
  }

  let data = null;
  let error = "";
  try {
    data = await getTask(DEFAULT_SCOPE, params.id);
  } catch (e) {
    error = safeError(e);
  }

  if (error) {
    return (
      <div className="space-y-4">
        {back}
        <code className="block overflow-x-auto rounded-lg bg-black-200 p-3 text-xs text-rose-300">{error}</code>
      </div>
    );
  }
  if (!data) notFound();

  const seqParam = searchParams.seq && /^\d+$/.test(searchParams.seq) ? Number(searchParams.seq) : null;
  const atSeq = seqParam && data.events.some((e) => e.seq === seqParam) ? seqParam : null;
  const state = atSeq ? await stateAt("task", DEFAULT_SCOPE, params.id, atSeq) : data.current;
  const { rows } = buildTimeline(data.events);
  const history = [...rows].reverse();

  return (
    <div className="space-y-6">
      {back}

      <header className="space-y-2">
        <h1 className="text-2xl font-semibold leading-snug text-white">{data.task.title}</h1>
        <div className="flex flex-wrap items-center gap-1.5">
          <Pill>{data.task.lane}</Pill>
          <Pill tone={STATUS_TONE[data.task.status]}>{data.task.status}</Pill>
          <Pill tone={OWNER_TONE[data.task.owner]}>{ownerLabel(data.task.owner)}</Pill>
          <span className="text-[11px] text-white-200">
            created {fmtIst(data.task.created_at)} IST by {data.task.created_by} - {data.events.length} changes - last{" "}
            {fmtIst(data.task.updated_at)} IST
          </span>
        </div>
        {data.task.blocked_reason && <p className="text-sm text-rose-300">{data.task.blocked_reason}</p>}
      </header>

      <section className="rounded-2xl border border-white-300/40 bg-black-200 p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white-200">
            {atSeq ? `State after change #${atSeq}` : "Current state"}
          </h2>
          <span className="text-[11px] text-white-200">
            {atSeq
              ? `${fmtIst(data.events.find((e) => e.seq === atSeq)?.at)} IST, by ${data.events.find((e) => e.seq === atSeq)?.actor}`
              : "replayed from the events"}
          </span>
        </div>
        <dl className="divide-y divide-white-300/20 text-sm">
          {EDITABLE.map((field) => (
            <div key={field} className="grid gap-1 py-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
              <dt className="text-white-200">{FIELD_LABEL[field]}</dt>
              <dd className="text-white">{state[field] ?? <span className="text-white-200/60">empty</span>}</dd>
            </div>
          ))}
          {/* The one field that decides whether this can ever appear on a public page. */}
          <div className="grid gap-1 py-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="text-white-200">{FIELD_LABEL.visibility}</dt>
            <dd className="text-white">{state.visibility ?? <span className="text-white-200/60">empty</span>}</dd>
          </div>
        </dl>
        {atSeq && (
          <div className="mt-4 border-t border-white-300/20 pt-3">
            <p className="text-xs text-white-200">
              This is what the task looked like after change #{atSeq}. Nothing was changed to show it; it is a replay. To put
              the task back to this version, an agent posts a revert, which is recorded as a new change:
            </p>
            <code className="mt-2 block overflow-x-auto rounded-lg bg-black-100 p-3 text-[11px] text-white-100">
              {`POST /api/board/events {"actor":"instinct","mode":"revert","to_seq":${atSeq},"task":{"id":"${data.task.id}"}}`}
            </code>
          </div>
        )}
      </section>

      {!atSeq && <TaskEditor task={data.task} />}

      <section className="rounded-2xl border border-white-300/40 bg-black-200 p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white-200">Versions</h2>
          <span className="text-[11px] text-white-200">pick one to see the task at that point</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/gtm/board/t/${encodeURIComponent(data.task.id)}`}
            className={`rounded-full border px-3 py-1 text-xs ${
              atSeq ? "border-white-300/40 text-white-100" : "border-purple/60 bg-purple/10 text-white"
            }`}
          >
            current
          </Link>
          {history.map((ev) => (
            <Link
              key={ev.seq}
              href={`/gtm/board/t/${encodeURIComponent(data.task.id)}?seq=${ev.seq}`}
              className={`rounded-full border px-3 py-1 text-xs ${
                atSeq === ev.seq ? "border-purple/60 bg-purple/10 text-white" : "border-white-300/40 text-white-100"
              }`}
            >
              #{ev.seq}
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white-300/40 bg-black-200 p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-white-200">History</h2>
          <span className="text-[11px] text-white-200">newest first, nothing edited or deleted</span>
        </div>
        <ol className="space-y-3">
          {history.map((ev) => (
            <li key={ev.seq} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-t border-white-300/20 pt-3 first:border-0 first:pt-0">
              <Link
                href={`/gtm/board/t/${encodeURIComponent(data.task.id)}?seq=${ev.seq}`}
                className="text-[11px] text-white-200 hover:text-purple"
              >
                #{ev.seq}
              </Link>
              <div className="space-y-1">
                <p className="text-sm text-white">
                  <span className="font-medium">{ev.actor}</span>{" "}
                  <span className="text-white-200">
                    {ev.type === "created"
                      ? "created the task"
                      : ev.type === "commented"
                        ? "left a note"
                        : ev.type === "reverted"
                          ? "reverted"
                          : "changed"}
                  </span>{" "}
                  <span className="text-[11px] text-white-200/70">{fmtIst(ev.at)} IST</span>
                </p>
                {ev.changes.map((c) => (
                  <p key={c.field} className="flex flex-wrap items-baseline gap-2 text-xs">
                    <span className="min-w-[4.5rem] text-white-200">{FIELD_LABEL[c.field] ?? c.field}</span>
                    <code className="rounded bg-black-100 px-1.5 py-0.5 text-white-200 line-through">{c.before ?? "empty"}</code>
                    <span className="text-white-200/50">to</span>
                    <code className="rounded bg-black-100 px-1.5 py-0.5 text-emerald-300">{c.after ?? "empty"}</code>
                  </p>
                ))}
                {ev.note && <p className="text-xs text-white-100">{ev.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
