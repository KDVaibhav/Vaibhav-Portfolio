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
const H = 700;
const ROOMS = 4;
const PITCH = 96;
const MID = 430; // rooms are centred on this line, so a 9-agent room and a 4-agent room balance
const SKEW = 26; // how far the back edge of a floor slab sits above its front edge

// Four rooms, evenly spaced: each takes one quarter of the width and its two seats are
// centred inside its own slab, so the rhythm is the same whatever each room holds.
function roomCentre(zoneIndex: number) {
  return (W / ROOMS) * (zoneIndex + 0.5);
}

function seat(zoneIndex: number, i: number, count: number) {
  const rows = Math.ceil(count / 2);
  const top = MID - ((rows - 1) * PITCH) / 2;
  const x = roomCentre(zoneIndex) + (i % 2 ? 72 : -72);
  const y = top + Math.floor(i / 2) * PITCH;
  return { x, y };
}

// The slab a room stands on: an isometric patch with a faint grid, so the figures stand in
// a room rather than floating in a void.
function Slab({ zoneIndex, count }: { zoneIndex: number; count: number }) {
  const rows = Math.ceil(count / 2);
  const top = MID - ((rows - 1) * PITCH) / 2;
  const y0 = top - 84;
  const y1 = top + (rows - 1) * PITCH + 56;
  const cx = roomCentre(zoneIndex);
  const half = 152;
  const d = `M${cx - half},${y0 + SKEW} L${cx + half},${y0 - SKEW} L${cx + half},${y1 - SKEW} L${cx - half},${y1 + SKEW} Z`;
  const clip = `slab-${zoneIndex}`;
  const verticals = [];
  for (let gx = cx - half + 44; gx < cx + half; gx += 44) {
    verticals.push(<line key={`v${gx}`} x1={gx} y1={y0 + SKEW} x2={gx} y2={y1 + SKEW} />);
  }
  const horizontals = [];
  for (let gy = y0 + SKEW + 40; gy < y1 + SKEW; gy += 40) {
    horizontals.push(<line key={`h${gy}`} x1={cx - half} y1={gy} x2={cx + half} y2={gy - SKEW * 2} />);
  }
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill="#0d0d16" stroke="#262636" />
      <g clipPath={`url(#${clip})`} stroke="#1b1b28" strokeWidth="1">
        {verticals}
        {horizontals}
      </g>
      <path d={d} fill="none" stroke="#262636" />
    </g>
  );
}

function Figure({ agent, x, y }: { agent: FloorAgent; x: number; y: number }) {
  const c = STATE_COLOR[agent.state];
  const dim = agent.state === "idle";
  return (
    <g transform={`translate(${x} ${y})`} opacity={dim ? 0.42 : 1}>
      <ellipse cx="0" cy="10" rx="30" ry="9" fill="#000" opacity="0.5" />
      <polygon points="-30,2 0,-14 30,2 0,18" fill="#15151f" stroke="#2c2c3b" />
      <polygon points="-30,2 0,18 0,24 -30,8" fill="#101018" stroke="#2c2c3b" />
      <polygon points="30,2 0,18 0,24 30,8" fill="#0b0b12" stroke="#2c2c3b" />
      {agent.state === "working" && <circle cx="0" cy="-34" r="26" fill={c} opacity="0.22" />}
      <circle cx="0" cy="-34" r="8.5" fill={c} />
      <path d="M-11 -26 q11 -14 22 0 l5 26 q-16 7 -32 0 z" fill={c} opacity={dim ? 0.18 : 0.34} stroke={c} strokeWidth="1" />
      <rect x="-8" y="-20" width="16" height="10" rx="1.5" fill={c} opacity="0.9" />
      <title>{`${agent.name} · ${STATE_LABEL[agent.state]}${agent.task ? ` · ${agent.task}` : ""}`}</title>
      <text y="40" textAnchor="middle" fontSize="11" fill={dim ? "#8a8a99" : "#e8e8f0"} fontWeight="600">
        {agent.name}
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

      <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="block">
        <defs>
          <radialGradient id="floorGlow" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#171724" />
            <stop offset="100%" stopColor="#08080b" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#floorGlow)" rx="12" />
        {byZone.map((z, zi) => (
          <g key={z.id}>
            <text x={roomCentre(zi)} y={148} textAnchor="middle" fontSize="10" letterSpacing="2.4" fill="#5f5f72">
              {z.label}
            </text>
            <line x1={roomCentre(zi) - 152} y1={126} x2={roomCentre(zi) + 152} y2={126} stroke="#1e1e29" />
            <Slab zoneIndex={zi} count={z.agents.length} />
            {z.agents.map((a, i) => {
              const { x, y } = seat(zi, i, z.agents.length);
              return <Figure key={a.id} agent={a} x={x} y={y} />;
            })}
          </g>
        ))}
      </svg>

      <section className="rounded-xl border border-white-300/30">
        <h2 className="border-b border-white-300/30 px-4 py-2 text-[10px] uppercase tracking-wider text-white-200/60">
          Picked up or finished in the last hour
        </h2>
        {floor.moves.length === 0 ? (
          <p className="px-4 py-3 text-sm text-white-200">Nothing moved in the last hour.</p>
        ) : (
          <ul className="divide-y divide-white-300/20">
            {floor.moves.map((m, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-3 px-4 py-2 text-sm">
                <span className="text-white-200">{fmtIst(m.at)}</span>
                <span className="text-white">{m.actor}</span>
                <span className="text-white-200">{m.what}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
