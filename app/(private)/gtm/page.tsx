import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { getFloor } from "@/lib/gtm/floor";
import type { Floor, FloorAgent } from "@/lib/gtm/floor";
import { getFleetSnapshot } from "@/lib/gtm/fleet";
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
// reads without a legend lookup. The fleet is 28 now, so the rooms carry more than the
// 25 the layout was drawn for.
const W = 1440;
const H = 700;
// The drawing occupies y 140-684; cropping to it fills the frame instead of leaving a
// blank band above the floor.
const CROP = { y: 132, h: 560 };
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

// One floor under all four rooms: a single isometric plane with a grid, a lip along the
// front edge so it reads as a slab with thickness, and a divider where one room ends and
// the next begins. The figures stand on it rather than floating in a void.
const FLOOR = { x0: 36, x1: W - 36, top: 158, bottom: H - 46, skew: 18 };

function Floor() {
  const { x0, x1, top, bottom, skew } = FLOOR;
  const d = `M${x0},${top + skew} L${x1},${top - skew} L${x1},${bottom - skew} L${x0},${bottom + skew} Z`;
  const lip = `M${x0},${bottom + skew} L${x1},${bottom - skew} L${x1},${bottom - skew + 12} L${x0},${bottom + skew + 12} Z`;
  const verticals = [];
  for (let x = x0 + 44; x < x1; x += 44) {
    verticals.push(<line key={`v${x}`} x1={x} y1={top + skew} x2={x} y2={bottom + skew} />);
  }
  const sloped = [];
  for (let y = top + skew + 40; y < bottom + skew; y += 40) {
    sloped.push(<line key={`h${y}`} x1={x0} y1={y} x2={x1} y2={y - skew * 2} />);
  }
  const dividers = [1, 2, 3].map((k) => {
    const x = (W / ROOMS) * k;
    return <line key={`d${k}`} x1={x} y1={top - skew + 4} x2={x} y2={bottom - skew + 4} stroke="#2b2b3d" strokeWidth="1.5" />;
  });
  return (
    <g>
      <defs>
        <clipPath id="floor">
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill="#0c0c15" />
      <g clipPath="url(#floor)" stroke="#191924" strokeWidth="1">
        {verticals}
        {sloped}
      </g>
      <g clipPath="url(#floor)">{dividers}</g>
      <path d={d} fill="none" stroke="#2b2b3d" strokeWidth="1.2" />
      <path d={lip} fill="#13131e" stroke="#2b2b3d" strokeWidth="1" />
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

  let floor: Floor | null = null;
  let error = "";
  if (hasDb()) {
    try {
      floor = await getFloor();
    } catch (e) {
      error = safeError(e);
    }
    if (error) {
      return <p className="rounded-lg border border-rose-300/40 bg-rose-300/5 p-3 text-sm text-rose-300">{error}</p>;
    }
  }

  // The agents table is the live source. Until it has rows (setup not finished, or nothing
  // has synced yet) the committed snapshot is what the floor draws, and the page says so
  // rather than showing an empty room while the fleet is working.
  const live = floor !== null && floor.agents.length > 0;
  const snapshot = live ? null : getFleetSnapshot();
  const shown: Floor | null = live ? floor : snapshot;
  if (!shown) return <p className="text-sm text-white-200">Nothing to show.</p>;
  const isLive = live;
  const snapshotStamp = snapshot ? fmtIst(snapshot.generated_at) : "unknown";

  const byZone = ZONES.map((z) => ({ ...z, agents: shown.agents.filter((a) => a.zone === z.id) }));
  const total = shown.agents.length;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">The floor</h1>
          <p className="mt-1 text-sm text-white-200">
            {total} agents, four rooms, {isLive ? "right now" : "as last recorded"} ·{" "}
            {shown.moves.length > 0
              ? shown.moves
                  .slice(0, 2)
                  .map((m) => `${m.actor} ${m.what} (${fmtIst(m.at)})`)
                  .join(" · ")
              : isLive
                ? "nothing picked up in the last hour"
                : `snapshot taken ${snapshotStamp}`}
          </p>
          <p className="mt-1 text-xs text-white-200/60">
            {isLive
              ? "Live from the board database."
              : "Not live yet: this is the committed snapshot in data/fleet.json, because the board database has no agents in it. Finish the setup, then run pnpm agents:sync to make this live."}
          </p>
        </div>
        <Link href="/gtm/board" className="text-xs text-white-200 transition-colors hover:text-white">
          Open the board →
        </Link>
      </header>

      <div className="flex flex-wrap gap-x-8 gap-y-2 border-y border-white-300/30 py-3">
        {(["working", "waiting", "blocked", "done", "idle"] as FloorAgent["state"][]).map((s) => (
          <div key={s} className="text-[11px] text-white-200">
            <span className="block text-2xl font-semibold text-white">{shown.counts[s]}</span>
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

      <svg viewBox={`0 ${CROP.y} ${W} ${CROP.h}`} width="100%" className="block">
        <defs>
          <radialGradient id="floorGlow" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#171724" />
            <stop offset="100%" stopColor="#08080b" />
          </radialGradient>
        </defs>
        <rect x={0} y={CROP.y} width={W} height={CROP.h} fill="url(#floorGlow)" rx="12" />
        <Floor />
        {byZone.map((z, zi) => (
          <g key={z.id}>
            <text x={roomCentre(zi)} y={186} textAnchor="middle" fontSize="10" letterSpacing="2.6" fill="#6a6a80">
              {z.label}
            </text>

            {z.agents.map((a, i) => {
              const { x, y } = seat(zi, i, z.agents.length);
              return <Figure key={a.id} agent={a} x={x} y={y} />;
            })}
          </g>
        ))}
      </svg>

      <section className="rounded-xl border border-white-300/30">
        <h2 className="border-b border-white-300/30 px-4 py-2 text-[10px] uppercase tracking-wider text-white-200/60">
          {shown.moves.length === 0 ? "Nothing moved in the last hour · the last three moves" : "Picked up or finished in the last hour"}
        </h2>
        {shown.moves.length === 0 && shown.recent.length === 0 ? (
          <p className="px-4 py-3 text-sm text-white-200">
            {isLive
              ? "Nothing has moved yet."
              : "The snapshot carries state, not history: once the database is connected, every change of task lands here as an event."}
          </p>
        ) : (
          <ul className="divide-y divide-white-300/20">
            {(shown.moves.length === 0 ? shown.recent : shown.moves).map((m, i) => (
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
