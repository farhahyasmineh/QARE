import React, { useMemo, useState } from 'react';
import { MonitoringRecord } from '../types';

interface ChartPoint {
  label: string;
  fullDate: string;
  total: number;
  positive: number;
  negative: number;
  neutral: number;
}

/**
 * Interactive SVG Combo Chart matching Page 3 of the QARE PDF prototype:
 * - Soft gray-blue background volume bars
 * - Blue trend line (Positive / Total Mention momentum)
 * - Yellow trend line (Negative / Risk mentions)
 */
export const SentimentComboChart: React.FC<{
  records: MonitoringRecord[];
  positiveLabel: string;
  negativeLabel: string;
  totalLabel: string;
}> = ({ records, positiveLabel, negativeLabel, totalLabel }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const points: ChartPoint[] = useMemo(() => {
    const grouped = new Map<string, ChartPoint>();
    for (const r of records) {
      const existing = grouped.get(r.date) || {
        label: r.date.slice(5), // MM-DD
        fullDate: r.date,
        total: 0,
        positive: 0,
        negative: 0,
        neutral: 0,
      };
      existing.total += 1;
      if (r.sentiment === 'Positive') existing.positive += 1;
      else if (r.sentiment === 'Negative') existing.negative += 1;
      else existing.neutral += 1;
      grouped.set(r.date, existing);
    }

    const sorted = Array.from(grouped.values()).sort((a, b) =>
      a.fullDate.localeCompare(b.fullDate)
    );

    if (sorted.length === 1) {
      return [
        {
          label: 'Prev',
          fullDate: 'Baseline',
          total: 0,
          positive: 0,
          negative: 0,
          neutral: 0,
        },
        ...sorted,
      ];
    }

    return sorted.slice(-14);
  }, [records]);

  if (points.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-sm text-slate-400 dark:text-slate-500">
        No chart data available for current filters.
      </div>
    );
  }

  const width = 560;
  const height = 210;
  const padLeft = 24;
  const padRight = 20;
  const padTop = 22;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxVal = Math.max(
    3,
    ...points.map((p) => Math.max(p.total, p.positive, p.negative))
  );

  const stepX = points.length > 1 ? innerW / (points.length - 1) : innerW / 2;
  const barWidth = Math.min(18, Math.max(8, innerW / (points.length * 1.65)));

  const getX = (i: number) =>
    points.length === 1 ? padLeft + innerW / 2 : padLeft + i * stepX;
  const getY = (val: number) => padTop + innerH - (val / maxVal) * innerH;

  const posPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.positive).toFixed(1)}`)
    .join(' ');
  const negPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.negative).toFixed(1)}`)
    .join(' ');

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="relative w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-2.5 rounded-xs bg-slate-300 dark:bg-slate-600 inline-block" />
            {totalLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#1673F9] inline-block" />
            {positiveLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#FFD900] inline-block" />
            {negativeLabel}
          </span>
        </div>
        {activePoint && (
          <div className="text-xs font-mono-num bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md text-slate-700 dark:text-slate-200">
            {activePoint.fullDate}: {activePoint.total} total ({activePoint.positive}+ / {activePoint.negative}-)
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        role="img"
        aria-label="Sentiment trend and mentions over time chart"
      >
        {/* Subtle horizontal guide lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padTop + innerH * (1 - ratio);
          return (
            <line
              key={ratio}
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-700/70"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          );
        })}

        {/* Background volume bars (Total Mentions) */}
        {points.map((p, i) => {
          const cx = getX(i);
          const barH = Math.max(4, (p.total / maxVal) * innerH);
          const y = padTop + innerH - barH;
          const isHovered = hoveredIdx === i;
          return (
            <g key={p.fullDate}>
              <rect
                x={cx - barWidth / 2}
                y={y}
                width={barWidth}
                height={barH}
                rx="3"
                className={
                  isHovered
                    ? 'fill-[#1673F9]/25 dark:fill-[#1673F9]/35 transition-colors'
                    : 'fill-slate-300/70 dark:fill-slate-700/80 transition-colors'
                }
              />
              {/* X-axis date label */}
              {(points.length <= 8 || i % 2 === 0 || i === points.length - 1) && (
                <text
                  x={cx}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono-num"
                >
                  {p.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Yellow line (Negative trend) */}
        <path
          d={negPath}
          fill="none"
          stroke="#FACC15"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Blue line (Positive trend) */}
        <path
          d={posPath}
          fill="none"
          stroke="#1673F9"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Interactive nodes */}
        {points.map((p, i) => {
          const cx = getX(i);
          const isHovered = hoveredIdx === i;
          return (
            <g
              key={`node-${p.fullDate}`}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(i === hoveredIdx ? null : i)}
              className="cursor-pointer"
            >
              <rect
                x={cx - Math.max(14, stepX / 2)}
                y={padTop}
                width={Math.max(28, stepX)}
                height={innerH + 10}
                fill="transparent"
              />
              <circle
                cx={cx}
                cy={getY(p.negative)}
                r={isHovered ? 5.5 : 3.5}
                fill="#FACC15"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <circle
                cx={cx}
                cy={getY(p.positive)}
                r={isHovered ? 6 : 4}
                fill="#1673F9"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const ReputationBarComparison: React.FC<{
  items: { name: string; positivePct: number; negativePct: number; neutralPct: number; total: number }[];
}> = ({ items }) => {
  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.name} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-100 truncate pr-2">
              {item.name}
            </span>
            <span className="font-mono-num text-slate-500 dark:text-slate-400 shrink-0">
              {item.positivePct}% Pos · {item.negativePct}% Neg · {item.total} mentions
            </span>
          </div>
          <div className="h-3 w-full rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 flex">
            <div
              className="bg-emerald-500 h-full transition-all duration-300"
              style={{ width: `${item.positivePct}%` }}
              title={`Positive ${item.positivePct}%`}
            />
            <div
              className="bg-slate-400 dark:bg-slate-500 h-full transition-all duration-300"
              style={{ width: `${item.neutralPct}%` }}
              title={`Neutral ${item.neutralPct}%`}
            />
            <div
              className="bg-rose-500 h-full transition-all duration-300"
              style={{ width: `${item.negativePct}%` }}
              title={`Negative ${item.negativePct}%`}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
