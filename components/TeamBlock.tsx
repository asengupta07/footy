import type { TeamLite } from "@/lib/views";
import { slotLabel } from "@/lib/format";

// renders a resolved team (flag + code + name) or a pending bracket slot
export default function TeamBlock({
  team,
  slot,
  align = "left",
}: {
  team: TeamLite | null;
  slot: string;
  align?: "left" | "right";
}) {
  const alignCls = align === "right" ? "items-end text-right" : "items-start text-left";
  if (!team) {
    return (
      <div className={`flex flex-col ${alignCls} min-w-0`}>
        <span className="text-sm text-muted italic leading-tight">{slotLabel(slot)}</span>
        <span className="text-[11px] text-muted/60 font-mono">tbd</span>
      </div>
    );
  }
  return (
    <div className={`flex flex-col ${alignCls} min-w-0`}>
      <span className="font-display font-bold text-lg leading-tight">
        {align === "right" ? (
          <>
            <span className="hidden sm:inline text-sm font-normal text-muted mr-2">{team.name}</span>
            {team.code} <span className="text-xl">{team.flag}</span>
          </>
        ) : (
          <>
            <span className="text-xl">{team.flag}</span> {team.code}
            <span className="hidden sm:inline text-sm font-normal text-muted ml-2">{team.name}</span>
          </>
        )}
      </span>
    </div>
  );
}
