import React, { useState } from 'react';
import { formatCurrency } from '../services/storeEngine';

interface RevenuePoint {
  month: string;
  current: number;
  previous: number;
}

interface ActivityPoint {
  day: string;
  current: number;
  previous: number;
}

export const RevenueAreaChart: React.FC<{ data: RevenuePoint[] }> = ({ data }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(data.length - 1);
  const w = 560;
  const h = 210;
  const padX = 36;
  const padY = 22;
  const maxVal = Math.max(...data.flatMap((d) => [d.current, d.previous]), 1000) * 1.15;

  const getX = (i: number) =>
    padX + (i * (w - padX * 2)) / Math.max(1, data.length - 1);
  const getY = (val: number) => h - padY - (val / maxVal) * (h - padY * 2);

  const buildSmoothPath = (values: number[]) => {
    const pts = values.map((v, i) => ({ x: getX(i), y: getY(v) }));
    if (pts.length === 0) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i += 1) {
      const midX = (pts[i - 1].x + pts[i].x) / 2;
      d += ` C ${midX} ${pts[i - 1].y}, ${midX} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`;
    }
    return d;
  };

  const currentPath = buildSmoothPath(data.map((d) => d.current));
  const previousPath = buildSmoothPath(data.map((d) => d.previous));
  const areaPath = `${currentPath} L ${getX(data.length - 1)} ${h - padY} L ${getX(0)} ${h - padY} Z`;

  const active = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[210px] overflow-visible">
        <defs>
          <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle Horizontal Grid Lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padY + t * (h - padY * 2);
          const labelVal = Math.round(((1 - t) * maxVal) / 1000);
          return (
            <g key={t}>
              <line x1={padX} y1={y} x2={w - padX} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#78746c">
                {labelVal}k
              </text>
            </g>
          );
        })}

        {/* Area & Lines */}
        <path d={areaPath} fill="url(#goldAreaGrad)" />
        <path d={previousPath} fill="none" stroke="rgba(163,190,115,0.55)" strokeWidth="1.8" strokeDasharray="4 4" />
        <path d={currentPath} fill="none" stroke="#D4AF37" strokeWidth="2.4" />

        {/* Hover Column & Markers */}
        {data.map((d, i) => {
          const x = getX(i);
          const y = getY(d.current);
          const isHovered = hoverIdx === i;
          return (
            <g key={d.month} onMouseEnter={() => setHoverIdx(i)} className="cursor-pointer">
              <rect x={x - 32} y={0} width="64" height={h} fill="transparent" />
              {isHovered && (
                <line
                  x1={x}
                  y1={padY}
                  x2={x}
                  y2={h - padY}
                  stroke="rgba(212,175,55,0.35)"
                  strokeDasharray="3 3"
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={isHovered ? 5 : 3}
                fill={isHovered ? '#F3DC8A' : '#D4AF37'}
                stroke="#141414"
                strokeWidth="2"
              />
              <text x={x} y={h - 4} textAnchor="middle" fontSize="10" fill={isHovered ? '#D4AF37' : '#8d887e'}>
                {d.month}
              </text>
            </g>
          );
        })}
      </svg>

      {active && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] px-1">
          <span className="text-[#9e998e]">{active.month} Performance</span>
          <div className="flex items-center gap-4 tabular-nums">
            <span className="text-[#d4af37] font-medium">
              Current: {formatCurrency(active.current)}
            </span>
            <span className="text-[#a3be73]">
              Prior: {formatCurrency(active.previous)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export const WeeklyActivityBarChart: React.FC<{ data: ActivityPoint[] }> = ({ data }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(4);
  const maxVal = Math.max(...data.flatMap((d) => [d.current, d.previous]), 10) * 1.1;

  return (
    <div>
      <div className="h-[195px] flex items-end justify-between gap-2 pt-6 px-1">
        {data.map((d, idx) => {
          const curPct = Math.max(8, (d.current / maxVal) * 100);
          const prevPct = Math.max(8, (d.previous / maxVal) * 100);
          const isActive = hoverIdx === idx;
          return (
            <button
              key={d.day}
              type="button"
              onMouseEnter={() => setHoverIdx(idx)}
              onClick={() => setHoverIdx(idx)}
              className="flex-1 h-full flex flex-col items-center justify-end gap-2 cursor-pointer group"
              aria-label={`${d.day}: ${d.current} orders this week`}
            >
              <div className="w-full flex-1 flex items-end justify-center gap-1.5">
                <div
                  className="w-2.5 sm:w-3 rounded-t-[3px] transition-all duration-200"
                  style={{
                    height: `${prevPct}%`,
                    backgroundColor: isActive ? '#a3be73' : 'rgba(163,190,115,0.45)',
                  }}
                />
                <div
                  className="w-2.5 sm:w-3 rounded-t-[3px] transition-all duration-200"
                  style={{
                    height: `${curPct}%`,
                    backgroundColor: isActive ? '#f3dc8a' : '#d4af37',
                  }}
                />
              </div>
              <span className={`text-[10px] ${isActive ? 'text-[#d4af37]' : 'text-[#8d887e]'}`}>
                {d.day}
              </span>
            </button>
          );
        })}
      </div>

      {hoverIdx !== null && data[hoverIdx] && (
        <div className="mt-3 flex items-center justify-between text-[12px] px-1 tabular-nums">
          <span className="text-[#9e998e]">{data[hoverIdx].day} Orders</span>
          <span className="text-[#d4af37] font-medium">
            {data[hoverIdx].current} vs {data[hoverIdx].previous} last week
          </span>
        </div>
      )}
    </div>
  );
};
