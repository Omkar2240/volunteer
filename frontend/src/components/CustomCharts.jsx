import React, { useState } from 'react';

// 1. Vertical Bar Chart for Monthly Hours
export const BarChart = ({ data }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  
  if (!data || data.length === 0) {
    return <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No data available</div>;
  }

  const maxVal = Math.max(...data.map(d => d.hours), 10); // avoid divide by zero, min height scale 10
  const height = 200;
  const width = 500;
  const padding = 30;
  const chartHeight = height - padding * 2;
  const chartWidth = width - padding * 2;
  const barWidth = chartWidth / data.length - 15;

  return (
    <div style={{ width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" />
            <stop offset="100%" stopColor="var(--secondary)" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = padding + chartHeight * (1 - ratio);
          const value = Math.round(maxVal * ratio);
          return (
            <g key={idx}>
              <line 
                x1={padding} 
                y1={y} 
                x2={width - padding} 
                y2={y} 
                stroke="var(--border-color)" 
                strokeDasharray="4 4" 
              />
              <text 
                x={padding - 8} 
                y={y + 4} 
                fill="var(--text-muted)" 
                fontSize="10" 
                textAnchor="end"
              >
                {value}h
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((item, idx) => {
          const barHeight = (item.hours / maxVal) * chartHeight;
          const x = padding + idx * (chartWidth / data.length) + 7;
          const y = height - padding - barHeight;

          return (
            <g 
              key={idx}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{ cursor: 'pointer' }}
            >
              {/* Bar rectangle with animation */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill="url(#barGrad)"
                rx="4"
                style={{
                  transformOrigin: `${x + barWidth / 2}px ${height - padding}px`,
                  animation: `growUp 0.6s ease-out forwards`,
                  filter: hoveredIndex === idx ? 'url(#glow)' : 'none',
                  transition: 'filter 0.2s ease',
                }}
              />
              {/* X Axis Labels */}
              <text
                x={x + barWidth / 2}
                y={height - padding + 18}
                fill={hoveredIndex === idx ? 'var(--text-main)' : 'var(--text-muted)'}
                fontSize="11"
                fontWeight={hoveredIndex === idx ? '600' : '400'}
                textAnchor="middle"
                style={{ transition: 'color 0.2s ease' }}
              >
                {item.name}
              </text>

              {/* Tooltip value */}
              {hoveredIndex === idx && (
                <g>
                  <rect
                    x={x + barWidth / 2 - 25}
                    y={y - 28}
                    width="50"
                    height="20"
                    rx="4"
                    fill="var(--bg-secondary)"
                    stroke="var(--primary)"
                    strokeWidth="1"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={y - 14}
                    fill="var(--text-main)"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {item.hours} hrs
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      <style>{`
        @keyframes growUp {
          from { transform: scaleY(0); }
          to { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
};

// 2. Donut Chart for Opportunities by Category
export const DonutChart = ({ data }) => {
  const [activeIndex, setActiveIndex] = useState(null);

  if (!data || data.length === 0) {
    return <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No data available</div>;
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  // Custom Color palette for categories
  const colors = [
    '#6366f1', // Indigo
    '#06b6d4', // Cyan
    '#a855f7', // Purple
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#f43f5e', // Rose
  ];

  let accumulatedAngle = 0;
  const radius = 50;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: '20px', flexWrap: 'wrap' }}>
      {/* SVG Donut */}
      <div style={{ width: '150px', height: '150px', position: 'relative' }}>
        <svg viewBox="0 0 140 140" width="100%" height="100%">
          <circle 
            cx="70" 
            cy="70" 
            r={radius} 
            fill="transparent" 
            stroke="var(--border-color)" 
            strokeWidth={strokeWidth} 
          />
          {data.map((item, idx) => {
            const percentage = item.value / total;
            const strokeLength = percentage * circumference;
            const strokeOffset = circumference - strokeLength + accumulatedAngle;
            accumulatedAngle -= strokeLength;

            const isHovered = activeIndex === idx;

            return (
              <circle
                key={idx}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={colors[idx % colors.length]}
                strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                strokeDasharray={`${strokeLength} ${circumference}`}
                strokeDashoffset={strokeOffset}
                transform="rotate(-90 70 70)"
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                style={{
                  transition: 'stroke-width 0.2s ease, filter 0.2s ease',
                  cursor: 'pointer',
                  filter: isHovered ? `drop-shadow(0px 0px 6px ${colors[idx % colors.length]})` : 'none',
                }}
              />
            );
          })}
        </svg>
        <div 
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            pointerEvents: 'none'
          }}
        >
          <div style={{ fontSize: '1.4rem', fontWeight: 'bold', fontFamily: 'Outfit' }}>
            {activeIndex !== null ? data[activeIndex].value : total}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            {activeIndex !== null ? data[activeIndex].name : 'Total Events'}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '150px' }}>
        {data.map((item, idx) => {
          const pct = ((item.value / total) * 100).toFixed(0);
          const isHovered = activeIndex === idx;
          return (
            <div 
              key={idx} 
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                gap: '12px',
                padding: '4px 8px',
                borderRadius: '6px',
                background: isHovered ? 'rgba(255,255,255,0.03)' : 'transparent',
                cursor: 'pointer',
                transition: 'var(--transition-fast)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span 
                  style={{ 
                    width: '10px', 
                    height: '10px', 
                    borderRadius: '50%', 
                    background: colors[idx % colors.length],
                    boxShadow: `0 0 6px ${colors[idx % colors.length]}`
                  }} 
                />
                <span style={{ fontSize: '0.85rem', color: isHovered ? 'var(--text-main)' : 'var(--text-muted)' }}>
                  {item.name}
                </span>
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                {item.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 3. Horizontal Bar Chart for Top Volunteer Skills
export const HorizontalBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No skills logged yet</div>;
  }

  const maxVal = Math.max(...data.map(d => d.count), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '10px 0' }}>
      {data.map((item, idx) => {
        const pct = (item.count / maxVal) * 100;
        return (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>{item.name}</span>
              <span style={{ color: 'var(--secondary)', fontWeight: '600' }}>
                {item.count} {item.count === 1 ? 'volunteer' : 'volunteers'}
              </span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
              <div 
                style={{ 
                  width: `${pct}%`, 
                  height: '100%', 
                  background: 'linear-gradient(90deg, var(--primary), var(--accent))', 
                  borderRadius: '4px',
                  transition: 'width 0.8s ease-out'
                }} 
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
