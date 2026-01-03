'use client';

import type { StockData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';


const parseAndSortData = (data: { [key: string]: string | number } | undefined) => {
    if (!data) return [];

    const dataPoints = Object.entries(data).map(([key, value]) => {
        const numericValue = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
        
        // Assume key format is "MMM 'YY" or similar year format
        const yearPart = key.split("'")[1];
        const date = new Date(`Jan 1, 20${yearPart || new Date().getFullYear()}`); // Simple date for sorting

        return {
            date,
            value: isNaN(numericValue) ? 0 : numericValue,
            label: key // Use original key as the label
        };
    });

    // Sort chronologically (oldest to newest)
    dataPoints.sort((a, b) => a.date.getTime() - b.date.getTime());

    return dataPoints.map(dp => ({
        label: dp.label,
        revenue: dp.value,
    }));
};


export function FinancialsTab({ stockData }: FinancialsTabProps) {
  const [period, setPeriod] = useState<'quarterly' | 'annual'>('quarterly');

  const chartData = useMemo(() => {
    const dataSource = period === 'quarterly'
      ? stockData.incomestatement_quarterly?.['Total Revenues']
      : stockData.incomestatement_annual?.['Total Revenues'];
    return parseAndSortData(dataSource);
  }, [stockData, period]);

  const chartConfig = {
    revenue: {
      label: 'รายได้',
      color: 'hsl(var(--chart-1))',
    },
  };

  const cardTitle = period === 'quarterly' ? 'รายได้รวม (รายไตรมาส)' : 'รายได้รวม (รายปี)';
  const cardDescription = period === 'quarterly'
      ? 'แสดงแนวโน้มรายได้ในแต่ละไตรมาสเพื่อดูการเติบโตของบริษัท'
      : 'แสดงแนวโน้มรายได้ในแต่ละปีเพื่อดูภาพรวมการเติบโตในระยะยาว';

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader className="flex-row items-start justify-between">
        <div>
            <CardTitle className="flex items-center gap-2">
                <TrendingUp className="text-emerald-700"/>
                {cardTitle}
            </CardTitle>
            <CardDescription>{cardDescription}</CardDescription>
        </div>
         <ToggleGroup type="single" value={period} onValueChange={(value) => {if(value) setPeriod(value as 'quarterly' | 'annual')}} className="rounded-lg border p-1">
            <ToggleGroupItem value="quarterly" aria-label="Toggle quarterly">รายไตรมาส</ToggleGroupItem>
            <ToggleGroupItem value="annual" aria-label="Toggle annual">รายปี</ToggleGroupItem>
        </ToggleGroup>
      </CardHeader>
      <CardContent>
        <div className="h-[400px]">
          <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
            <ResponsiveContainer>
                <BarChart accessibilityLayer data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="label" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}
                  />
                  <Tooltip
                    content={<ChartTooltipContent formatter={(value) => (value as number).toLocaleString()} />}
                  />
                  <Bar 
                    dataKey="revenue" 
                    name="รายได้" 
                    fill="var(--color-revenue)" 
                    radius={[4, 4, 0, 0]} 
                  />
                </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
