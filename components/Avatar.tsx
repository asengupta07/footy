import { gradientById } from "@/lib/constants";

export default function Avatar({
  name,
  gradientId,
  size = 40,
  kitNumber,
  className = "",
}: {
  name: string;
  gradientId: string;
  size?: number;
  kitNumber?: number;
  className?: string;
}) {
  const g = gradientById(gradientId);
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={`relative flex items-center justify-center rounded-full font-display font-bold text-background select-none ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, ${g.from}, ${g.to})`,
      }}
      title={name}
    >
      {initials}
      {kitNumber !== undefined && (
        <span
          className="absolute -bottom-1 -right-1 flex items-center justify-center rounded-full bg-surface border border-white/20 text-foreground font-mono"
          style={{ width: size * 0.45, height: size * 0.45, fontSize: size * 0.22 }}
        >
          {kitNumber}
        </span>
      )}
    </div>
  );
}
