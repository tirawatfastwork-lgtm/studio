'use client';

import { useState } from 'react';
import type { StockData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { useMemo } from 'react';

type FinancialsTabProps = {
  stockData: StockData;
};

const financialMetrics = {
  totalRevenues: { key: 'Total Revenues', label: 'รายได้รวม', color: 'hsl(var(--chart-1))' },
  costOfSales: { key: 'Cost of Sales, Total', label: 'ต้นทุนขาย', color: 'hsl(var(--chart-2))' },
  grossProfit: { key: 'Gross Profit', label: 'กำไรขั้นต้น', color: '#3b82f6' },
  netIncome: { key: 'Net Income', label: 'กำไรสุทธิ', color: '#8b5cf6' },
  ebitda: { key: 'EBITDA', label: 'EBITDA', color: '#ec4899' },
  eps: { key: 'Diluted EPS Excluding ExtraOrd. Items', label: 'EPS', color: '#f59e0b' },
};

const chartConfig = {
    totalRevenues: { label: 'รายได้รวม', color: 'hsl(var(--chart-1))' },
    costOfSales: { label: 'ต้นทุนขาย', color: 'hsl(var(--chart-2))' },
    grossProfit: { label: 'กำไรขั้นต้น', color: '#3b82f6' },
    netIncome: { label: 'กำไรสุทธิ', color: '#8b5cf6' },
    ebitda: { label: 'EBITDA', color: '#ec4899' },
    eps: { label: 'EPS', color: '#f59e0b' },
}

export function FinancialsTab({ stockData }: FinancialsTabProps) {
  const [selectedMetrics, setSelectedMetrics] = useState({
    totalRevenues: true,
    costOfSales: false,
    grossProfit: true,
    netIncome: true,
    eps: false,
    ebitda: false
  });

  const chartData = useMemo(() => {
    const income = stockData.incomestatement_annual;
    if (!income) return [];

    const revenueData = income[financialMetrics.totalRevenues.key] || {};
    const years = Object.keys(revenueData)
      .filter(key => key.startsWith('Jan'))
      .sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));

    return years.map(year => {
      const dataPoint: { year: string, [key: string]: number | string } = { year: `'${year.slice(4)}` };
      for (const [metricKey, metricInfo] of Object.entries(financialMetrics)) {
        if (selectedMetrics[metricKey as keyof typeof selectedMetrics]) {
          const value = income[metricInfo.key]?.[year];
          dataPoint[metricKey] = typeof value === 'number' ? value : 0;
        }
      }
      return dataPoint;
    });
  }, [stockData, selectedMetrics]);


  const handleCheckboxChange = (metric: keyof typeof selectedMetrics) => {
    setSelectedMetrics(prev => ({ ...prev, [metric]: !prev[metric] }));
  };

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle>ข้อมูลงบการเงิน (รายปี)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.entries(financialMetrics).map(([key, value]) => (
            <div key={key} className="flex items-center space-x-2">
              <Checkbox
                id={key}
                checked={selectedMetrics[key as keyof typeof selectedMetrics]}
                onCheckedChange={() => handleCheckboxChange(key as keyof typeof selectedMetrics)}
                style={{ color: value.color }}
              />
              <Label htmlFor={key} className="text-sm">{value.label}</Label>
            </div>
          ))}
        </div>
        <div className="h-[400px]">
          <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
            <LineChart accessibilityLayer data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}
              />
              <Tooltip content={<ChartTooltipContent />} />
              <Legend />
              {Object.entries(financialMetrics).map(([key, value]) => 
                selectedMetrics[key as keyof typeof selectedMetrics] && (
                  <Line key={key} type="monotone" dataKey={key} name={value.label} stroke={value.color} strokeWidth={2} dot={false} />
                )
              )}
            </LineChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
