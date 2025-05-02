import React from 'react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/ui/card';

interface StatusDistributionChartProps {
  data: Array<{
    status: string;
    count: number;
  }>;
}

const StatusDistributionChart = ({ data }: StatusDistributionChartProps) => {
  // Map status to colors
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return '#10B981'; // green
      case 'pending':
        return '#F59E0B'; // yellow
      case 'failed':
        return '#EF4444'; // red
      case 'refunded':
        return '#3B82F6'; // blue
      default:
        return '#8B5CF6'; // purple
    }
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Card className="p-2 bg-background border shadow-sm">
          <p className="font-medium capitalize">{label}</p>
          <p className="text-primary">
            Count: {payload[0].value}
          </p>
        </Card>
      );
    }
    return null;
  };

  // Format data for the chart
  const formattedData = data.map(item => ({
    ...item,
    color: getStatusColor(item.status)
  }));

  return (
    <div className="w-full h-full min-h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={formattedData}
          margin={{
            top: 5,
            right: 5,
            left: 5,
            bottom: 5,
          }}
        >
          <XAxis
            dataKey="status"
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
          />
          <YAxis
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="count"
            radius={[4, 4, 0, 0]}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatusDistributionChart; 