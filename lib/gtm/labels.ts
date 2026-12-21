import type { TaskStatus } from "./types";

// How a lane reads on the page. The ids are the statuses stored in the database.
export const LANES: { id: TaskStatus; label: string; sub: string }[] = [
  { id: "doing", label: "In progress", sub: "being worked on now" },
  { id: "todo", label: "Queued", sub: "next up" },
  { id: "waiting", label: "Waiting on you", sub: "needs a decision or a reply" },
  { id: "blocked", label: "Blocked", sub: "stuck on something outside" },
  { id: "done", label: "Done", sub: "finished, kept in the history" },
];

export const STATUS_TONE: Record<string, string> = {
  doing: "border-purple/50 text-purple",
  todo: "border-white-300/50 text-white-100",
  waiting: "border-amber-300/50 text-amber-300",
  blocked: "border-rose-300/50 text-rose-300",
  done: "border-emerald-300/50 text-emerald-300",
};

export const OWNER_TONE: Record<string, string> = {
  instinct: "border-sky-300/50 text-sky-300",
  vaibhav: "border-amber-300/50 text-amber-300",
};

export const FIELD_LABEL: Record<string, string> = {
  title: "Title",
  lane: "Lane",
  status: "Status",
  owner: "Owner",
  blocked_reason: "Blocked",
  visibility: "Visibility",
};

export function ownerLabel(owner: string): string {
  return owner === "vaibhav" ? "Vaibhav" : "Instinct";
}
