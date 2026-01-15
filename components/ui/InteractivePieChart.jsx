'use client';

import { useState } from 'react';

export default function InteractivePieChart({ data, size = 200, showLegend = true }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  const colors = [
    '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444',
    '#EC4899', '#6366F1', '#14B8A6',
  ];

  let currentAngle = 0;
  const segments = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const angle = (percentage / 100) * 360;
    const segment = {
      ...item,
      percentage: percentage.toFixed(1),
      startAngle: currentAngle,
      endAngle: currentAngle + angle,
      color: item.color || colors[index % colors.length]
    };
    currentAngle += angle;
    return segment;
  });

  const gradientSegments = segments.map((segment, index) => {
    const isHovered = hoveredIndex === index;
    const opacity = hoveredIndex === null || isHovered ? '1' : '0.5';
    const nextSegment = segments[index + 1];
    if (nextSegment) {
      return `${segment.color}${opacity === '0.5' ? '80' : ''} ${segment.startAngle}deg ${segment.endAngle}deg`;
    }
    return `${segment.color}${opacity === '0.5' ? '80' : ''} ${segment.startAngle}deg 360deg`;
  }).join(', ');

  return (
    <div className="flex flex-col items-center">
      <div 
        className={`rounded-full relative shadow-lg transition-transform duration-300 ${hoveredIndex !== null ? 'scale-105' : ''}`}
        style={{
          width: size,
          height: size,
          background: `conic-gradient(${gradientSegments})`
        }}
      >
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-full flex items-center justify-center"
          style={{
            width: size * 0.6,
            height: size * 0.6
          }}
        >
          <div className="text-center">
            {hoveredIndex !== null ? (
              <>
                <div className="text-2xl font-bold" style={{ color: segments[hoveredIndex].color }}>
                  {segments[hoveredIndex].value}
                </div>
                <div className="text-xs text-gray-600">{segments[hoveredIndex].label}</div>
                <div className="text-xs font-semibold text-gray-900">{segments[hoveredIndex].percentage}%</div>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold text-gray-900">{total}</div>
                <div className="text-xs text-gray-600">Total</div>
              </>
            )}
          </div>
        </div>
      </div>

      {showLegend && (
        <div className="mt-6 w-full space-y-2">
          {segments.map((segment, index) => (
            <div 
              key={index} 
              className={`flex items-center justify-between p-2 rounded-lg transition-all cursor-pointer ${
                hoveredIndex === index ? 'bg-gray-100 scale-105' : 'hover:bg-gray-50'
              }`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded-sm transition-transform"
                  style={{ 
                    backgroundColor: segment.color,
                    transform: hoveredIndex === index ? 'scale(1.2)' : 'scale(1)'
                  }}
                ></div>
                <span className={`text-sm font-medium ${hoveredIndex === index ? 'text-gray-900' : 'text-gray-700'}`}>
                  {segment.label}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-gray-900">{segment.value}</span>
                <span className={`text-sm font-semibold ${hoveredIndex === index ? 'text-blue-600' : 'text-gray-500'}`}>
                  {segment.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
