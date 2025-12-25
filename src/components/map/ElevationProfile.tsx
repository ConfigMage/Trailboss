import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { ElevationPoint } from '../../types';

interface ElevationProfileProps {
  data: ElevationPoint[];
  height?: number;
}

export function ElevationProfile({ data, height = 200 }: ElevationProfileProps) {
  const chartData = useMemo(() => {
    return data.map((point) => ({
      distance: Math.round(point.distance * 10) / 10,
      elevation: Math.round(point.elevation),
    }));
  }, [data]);

  const minElevation = useMemo(() => {
    return Math.min(...data.map(d => d.elevation)) - 200;
  }, [data]);

  const maxElevation = useMemo(() => {
    return Math.max(...data.map(d => d.elevation)) + 200;
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 bg-gray-50 rounded-lg">
        <p className="text-gray-500 text-sm">No elevation data available</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-4">
      <h4 className="text-sm font-medium text-gray-700 mb-3">Elevation Profile</h4>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
          <defs>
            <linearGradient id="elevationGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2D5A3D" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#2D5A3D" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="distance"
            tickFormatter={(v) => `${v}mi`}
            tick={{ fontSize: 11, fill: '#666' }}
            axisLine={{ stroke: '#e0e0e0' }}
            tickLine={{ stroke: '#e0e0e0' }}
          />
          <YAxis
            domain={[minElevation, maxElevation]}
            tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
            tick={{ fontSize: 11, fill: '#666' }}
            axisLine={{ stroke: '#e0e0e0' }}
            tickLine={{ stroke: '#e0e0e0' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: 'none',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}
            formatter={(value) => value !== undefined ? [`${Number(value).toLocaleString()} ft`, 'Elevation'] : null}
            labelFormatter={(label) => `${label} miles`}
          />
          <Area
            type="monotone"
            dataKey="elevation"
            stroke="#2D5A3D"
            strokeWidth={2}
            fill="url(#elevationGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
