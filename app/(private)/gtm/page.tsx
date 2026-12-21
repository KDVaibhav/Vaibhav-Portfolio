import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { getFloor } from "@/lib/gtm/floor";
import type { FloorAgent } from "@/lib/gtm/floor";
import { hasDb, safeError } from "@/lib/db";
import { fmtIst } from "@/lib/gtm/format";

// The floor: the fleet at this moment. Server-rendered, no client fetching, read-only.
export const dynamic = "force-dynamic";

export const metadata = { title: "The floor", robots: { index: false, follow: false } };

const STATE_COLOR: Record<FloorAgent["state"], string> = {
  working: "#8b5cf6",
  waiting: "#f59e0b",
  blocked: "#f43f5e",
  idle: "#4b5563",
  done: "#10b981",
};

const STATE_LABEL: Record<FloorAgent["state"], string> = {
  working: "working",
  waiting: "waiting on you",
  blocked: "blocked",
  idle: "idle",
  done: "done",
};

const ZONES: { id: FloorAgent["zone"]; label: string }[] = [
  { id: "research", label: "RESEARCH" },
  { id: "content", label: "CONTENT" },
  { id: "build", label: "BUILD" },
  { id: "ops", label: "OPS" },
];

// Geometry. Four zones across the width, each a stack of desks on a skewed floor plate.
// Figures sit ~2x the mockup size and every one carries its name underneath, so the room
// reads without a legend lookup. 25 agents is the design case, not the exception.
const W = 1440;
const COL = 340;
const ROW = 96;
const TOP = 250;

function seat(zoneIndex: number, i: number) {
  const x = 54 + zoneIndex * COL + (i % 2) * 158;
  const y = TOP + Math.floor(i / 2) * ROW;
  return { x, y };
}

function Figure({ agent, x, y }: { agent: FloorAgent; x: number; y: number }) {
  const c = STATE_COLOR[agent.state];
  const dim = agent.state === "idle";
  return (
    <g transform={`translate(${x} ${y})`} opacity={dim ? 0.55 : 1}>
      <ellipse cx="0" cy="10" rx="30" ry="9" fill="#000" opacity="0.5" />
      <polygon points="-30,2 0,-14 30,2 0,18" fill="#15151f" stroke="#2c2c3b" />
      <polygon points="-30,2 0,18 0,24 -30,8" fill="#101018" stroke="#2c2c3b" />
      <polygon points="30,2 0,18 0,24 30,8" fill="#0b0b12" stroke="#2c2c3b" />
      {agent.state === "working" && <circle cx="0" cy="-34" r="20" fill={c} opacity="0.12" />}
      <circle cx="0" cy="-34" r="8" fill={c} />
      <path d="M-11 -26 q11 -14 22 0 l5 26 q-16 7 -32 0 z" fill={c} opacity={dim ? 0.18 : 0.34} stroke={c} strokeWidth="1" />
      <rect x="-8" y="-20" width="16" height="10" rx="1.5" fill={c} opacity="0.9" />
      <text y="40" textAnchor="middle" fontSize="10.5" fill={dim ? "#8a8a99" : "#e8e8f0"} fontWeight="600">
        {agent.name}
      </text>
      <text y="54" textAnchor="middle" fontSize="9.5" fill="#8b8b9a">
        {agent.task ? (agent.task.length > 24 ? `${agent.task.slice(0, 23)}…` : agent.task) : STATE_LABEL[agent.state]}
      </text>
    </g>
  );
}

export default async function FloorPage() {
  await requireUser();

  if (!hasDb()) {
    return <p className="text-sm text-white-200">No database is connected yet, so there is no floor to show.</p>;
  }

  let floor = null;
  let error = "";
  try {
    floor = await getFloor();
  } catch (e) {
    error = safeError(e);
  }
  if (error) {
    return <p className="rounded-lg border border-rose-300/40 bg-rose-300/5 p-3 text-sm text-rose-300">{error}</p>;
  }
  if (!floor) return <p className="text-sm text-white-200">Nothing to show.</p>;

  const byZone = ZONES.map((z) => ({ ...z, agents: floor.agents.filter((a) => a.zone === z.id) }));
  const total = floor.agents.length;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">The floor</h1>
          <p className="mt-1 text-sm text-white-200">
            {total} agents, four rooms, right now ·{" "}
            {floor.moves.length > 0
              ? floor.moves
                  .slice(0, 2)
                  .map((m) => `${m.actor} ${m.what} (${fmtIst(m.at)})`)
                  .join(" · ")
              : "nothing picked up in the last hour"}
          </p>
        </div>
        <Link href="/gtm/board" className="text-xs text-white-200 transition-colors hover:text-white">
          Open the board →
        </Link>
      </header>

      <div className="flex flex-wrap gap-x-8 gap-y-2 border-y border-white-300/30 py-3">
        {(["working", "waiting", "blocked", "done", "idle"] as FloorAgent["state"][]).map((s) => (
          <div key={s} className="text-[11px] text-white-200">
            <span className="block text-2xl font-semibold text-white">{floor.counts[s]}</span>
            {STATE_LABEL[s]}
          </div>
        ))}
        <div className="text-[11px] text-white-200">
          <span className="block text-2xl font-semibold text-white">{total}</span>agents
        </div>
        <div className="ml-auto flex items-center gap-4 text-[11px] text-white-200">
          {(["working", "waiting", "blocked", "idle"] as FloorAgent["state"][]).map((s) => (
            <span key={s} className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: STATE_COLOR[s] }} />
              {STATE_LABEL[s]}
            </span>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} 600`} width="100%" className="block">
        <defs>
          <radialGradient id="floorGlow" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#171724" />
            <stop offset="100%" stopColor="#08080b" />
          </radialGradient>
        </defs>
        <rect width={W} height="600" fill="url(#floorGlow)" rx="12" />
        {byZone.map((z, zi) => (
          <g key={z.id}>
            <text x={46 + zi * COL} y={TOP - 96} fontSize="10" letterSpacing="2.4" fill="#5f5f72">
              {z.label}
            </text>
            <line
              x1={46 + zi * COL - 12}
              y1={TOP - 108}
              x2={46 + zi * COL + 300}
              y2={TOP - 108}
              stroke="#1e1e29"
            />
            {z.agents.map((a, i) => {
              const { x, y } = seat(zi, i);
              return <Figure key={a.id} agent={a} x={x} y={y} />;
            })}
          </g>
        ))}
      </svg>
    </div>
  );
}
