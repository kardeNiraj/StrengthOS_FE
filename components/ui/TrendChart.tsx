"use client";

import { useId, useRef, useState } from "react";
import { triggerHaptic } from "@/lib/theme";

export interface TrendChartProps {
  values: number[];
  labels?: string[];
  height?: number;
  unit?: string;
}

/** Interactive SVG trend chart with pointer/touch scrubbing and glass readout. */
export function TrendChart({
  values,
  labels,
  height = 110,
  unit = "kg",
}: TrendChartProps) {
  const gradId = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (values.length === 0) return null;

  const width = 320;
  const padX = 10;
  const padY = 14;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const latest = values[values.length - 1];
  const span = max - min || 1;

  const points = values.map((val, idx) => {
    const x =
      values.length === 1
        ? width / 2
        : padX + (idx / (values.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (val - min) / span) * (height - padY * 2);
    return { x, y, val, label: labels?.[idx] };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;
  const gridY = [padY, height / 2, height - padY];

  function updateFromClientX(clientX: number) {
    const svg = svgRef.current;
    if (!svg || points.length === 0) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((clientX - rect.left) / rect.width) * width;

    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < points.length; i++) {
      const dist = Math.abs(points[i].x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    setActiveIdx((prev) => {
      if (prev !== bestIdx) triggerHaptic(4);
      return bestIdx;
    });
  }

  const activePoint = activeIdx !== null ? points[activeIdx] : null;
  const tooltipLeftPct = activePoint
    ? Math.min(84, Math.max(16, (activePoint.x / width) * 100))
    : 50;

  return (
    <div className="relative w-full flex flex-col gap-1.5 select-none">
      {activePoint && (
        <div
          style={{ left: `${tooltipLeftPct}%` }}
          className="pointer-events-none absolute -top-2 -translate-x-1/2 z-10 px-2.5 py-1 rounded-full liquid-glass-pill font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap"
        >
          {activePoint.val} {unit}
          {activePoint.label ? ` · ${activePoint.label}` : ""}
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible touch-pan-y cursor-crosshair"
        role="img"
        aria-label={`Trend chart ranging from ${min} ${unit} to ${max} ${unit}`}
        onPointerDown={(e) => updateFromClientX(e.clientX)}
        onPointerMove={(e) => updateFromClientX(e.clientX)}
        onPointerLeave={() => setActiveIdx(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#004CE1" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#004CE1" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {gridY.map((y, idx) => (
          <line
            key={idx}
            x1={padX}
            y1={y}
            x2={width - padX}
            y2={y}
            className="text-light-outline-variant dark:text-dark-outline-variant"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray={idx === 1 ? "3 3" : undefined}
          />
        ))}
        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke="#004CE1"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {activePoint && (
          <line
            x1={activePoint.x}
            y1={padY - 4}
            x2={activePoint.x}
            y2={height - 2}
            stroke="#94A3B8"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        {points.map((p, idx) => {
          const isSelected = activeIdx === idx;
          const isLatest = idx === points.length - 1;
          return (
            <g key={idx}>
              {isSelected && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={9}
                  fill="#004CE1"
                  fillOpacity="0.14"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isSelected ? 5 : isLatest ? 4.25 : 2.75}
                fill={isSelected || isLatest ? "#004CE1" : "#FFFFFF"}
                stroke="#004CE1"
                strokeWidth="1.75"
              />
            </g>
          );
        })}
      </svg>

      <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums px-1">
        <span>
          Min {min} {unit}
        </span>
        <span>
          Latest {latest} {unit}
        </span>
        <span>
          Max {max} {unit}
        </span>
      </div>
    </div>
  );
}
