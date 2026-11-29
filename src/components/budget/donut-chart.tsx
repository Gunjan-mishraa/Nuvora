"use client";

/** Minimal SVG donut chart for category breakdown. */
export function DonutChart({
  data,
  size = 180,
  thickness = 26,
}: {
  data: { label: string; value: number; color: string }[];
  size?: number;
  thickness?: number;
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  const segments =
    total > 0
      ? data
          .filter((d) => d.value > 0)
          .map((d) => {
            const fraction = d.value / total;
            const seg = {
              ...d,
              dash: fraction * circumference,
              gap: circumference - fraction * circumference,
              rotation: (offset / total) * 360,
            };
            offset += d.value;
            return seg;
          })
      : [];

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={thickness}
        />
        {segments.map((seg) => (
          <circle
            key={seg.label}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={thickness}
            strokeDasharray={`${seg.dash} ${seg.gap}`}
            strokeDashoffset={-(seg.rotation / 360) * circumference}
            style={{ transition: "stroke-dasharray 0.4s ease" }}
          />
        ))}
      </svg>
    </div>
  );
}
