'use client';

export default function PieChart3D({ data, size = 200, showLegend = true }) {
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
    const nextSegment = segments[index + 1];
    if (nextSegment) {
      return `${segment.color} ${segment.startAngle}deg ${segment.endAngle}deg`;
    }
    return `${segment.color} ${segment.startAngle}deg 360deg`;
  }).join(', ');

  return (
    <div className="flex flex-col items-center">
      {/* 3D Shadow Layer */}
      <div className="relative" style={{ perspective: '800px' }}>
        <div 
          className="rounded-full relative shadow-2xl"
          style={{
            width: size,
            height: size,
            background: `conic-gradient(${gradientSegments})`,
            transform: 'rotateX(45deg)',
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Depth effect */}
          <div 
            className="absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(${gradientSegments})`,
              filter: 'brightness(0.7)',
              transform: 'translateZ(-10px)',
              zIndex: -1
            }}
          />
          
          {/* Center white circle */}
          <div 
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-full flex items-center justify-center shadow-inner"
            style={{
              width: size * 0.6,
              height: size * 0.6,
              transformStyle: 'preserve-3d'
            }}
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{total}</div>
              <div className="text-xs text-gray-600">Total</div>
            </div>
          </div>
        </div>
      </div>

      {showLegend && (
        <div className="mt-8 w-full space-y-2">
          {segments.map((segment, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded-sm shadow-sm"
                  style={{ backgroundColor: segment.color }}
                ></div>
                <span className="text-sm text-gray-700 font-medium">{segment.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-gray-900">{segment.value}</span>
                <span className="text-sm text-gray-500">{segment.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
