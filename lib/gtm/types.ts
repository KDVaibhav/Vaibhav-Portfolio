// Shared shapes for the GTM side. No queries here, so both the public and the private
// data modules can import it.

export const STATUSES = ["todo", "doing", "blocked", "waiting", "done"] as const;
export type TaskStatus = (typeof STATUSES)[number];

export const OWNERS = ["instinct", "vaibhav"] as const;
export type Owner = (typeof OWNERS)[number];

export const EDITABLE = ["title", "lane", "status", "owner", "blocked_reason"] as const;
export type Editable = (typeof EDITABLE)[number];

export type Task = {
  scope: string;
  id: string;
  title: string;
  lane: string;
  status: TaskStatus;
  owner: Owner;
  blocked_reason: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  seq: number;
  visibility: "private" | "public";
};

export type EventKind = "created" | "updated" | "reverted" | "commented";

export type TaskEvent = {
  scope: string;
  entity_id: string;
  seq: number;
  at: string;
  actor: string;
  type: EventKind;
  // Only the fields this event changed. An update carries one key; a create carries
  // the whole starting state; a note carries nothing.
  payload: Record<string, unknown>;
  note: string | null;
  visibility: "private" | "public";
};

export type BoardData = {
  scope: string;
  tasks: Task[];
  since: (TaskEvent & { title: string })[];
  lastLookedAt: string | null;
  lastLookedBy: string | null;
  eventCount: number;
};

export type TaskPage = {
  task: Task;
  events: TaskEvent[];
  current: TaskState;
};

// visibility is state too, but only the server sets it, so it is not in EDITABLE.
export type TaskState = Partial<Record<Editable | "visibility", string | null>>;

export type DriftRow = { entity_scope: string; entity_id: string; problem: string };
