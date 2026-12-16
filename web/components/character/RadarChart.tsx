import { dimensions } from "@/data/characters";
import { shade } from "@/lib/color";
import type { RadarScores } from "@/lib/types";

/** Radar 6 dimensi "Kekuatanmu" — SVG murni, tanpa library. */
export function RadarChart({
  scores,
  color = "#A3B18A",
  width = 200,
  className,
}: {
  scores: RadarScores;
  color?: string;
  width?: number | string;
  className?: string;
}) {
  const cx = 120;
  const cy = 104;
  const R = 58;
  const n = dimensions.length;
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  };
  const ring = (r: number) => dimensions.map((_, i) => pt(i, r).join(",")).join(" ");
  const data = dimensions.map((d, i) => pt(i, (R * scores[d.key]) / 100).join(",")).join(" ");
  const stroke = shade(color, 0.45);

  return (
    <svg
      viewBox="0 0 240 206"
      width={width}
      className={className}
      role="img"
      aria-label={
        "Kekuatanmu: " + dimensions.map((d) => `${d.label} ${scores[d.key]}`).join(", ")
      }
    >
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} points={ring(R * k)} fill="none" stroke="#283618" strokeOpacity=".12" strokeWidth="1" />
      ))}
      {dimensions.map((_, i) => {
        const [x, y] = pt(i, R);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#283618" strokeOpacity=".1" />;
      })}
      <polygon points={data} fill={color} fillOpacity=".6" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
      {dimensions.map((d, i) => {
        const [x, y] = pt(i, R + 14);
        const anchor = Math.abs(x - cx) < 4 ? "middle" : x > cx ? "start" : "end";
        const words = d.label.split(" ");
        const dy = y < cy - 20 ? -(words.length - 1) * 12 : y > cy + 20 ? 6 : -((words.length - 1) * 12) / 2 + 4;
        return (
          <text key={d.key} x={x} y={y + dy} textAnchor={anchor} fontSize="12" fill="#283618" fillOpacity=".8">
            {words.map((w, j) => (
              <tspan key={j} x={x} dy={j === 0 ? 0 : 12}>
                {w}
              </tspan>
            ))}
          </text>
        );
      })}
    </svg>
  );
}
