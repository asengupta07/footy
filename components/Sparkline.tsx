// tiny inline form graph — match points per phase
export default function Sparkline({
  data,
  width = 96,
  height = 28,
}: {
  data: number[];
  width?: number;
  height?: number;
}) {
  const max = Math.max(...data, 1);
  const barW = width / data.length;
  return (
    <svg width={width} height={height} className="block" aria-hidden>
      {data.map((v, i) => {
        const h = Math.max((v / max) * (height - 4), v > 0 ? 3 : 1);
        return (
          <rect
            key={i}
            x={i * barW + 1}
            y={height - h}
            width={Math.max(barW - 2, 2)}
            height={h}
            rx={1}
            fill={v > 0 ? "var(--pitch)" : "rgba(255,255,255,0.12)"}
            opacity={v > 0 ? 0.45 + 0.55 * (v / max) : 1}
          />
        );
      })}
    </svg>
  );
}
