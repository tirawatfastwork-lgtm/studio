'use client';

import type { StockData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';

type FinancialsTabProps = {
  stockData: StockData;
};

const monthToQuarter: { [key: string]: number } = {
  Jan: 1, Feb: 1, Mar: 1,
  Apr: 2, May: 2, Jun: 2,
  Jul: 3, Aug: 3, Sep: 3,
  Oct: 4, Nov: 4, Dec: 4,
};

const parseAndSortQuarterlyData = (quarterlyRevenue: { [key: string]: string | number } | undefined) => {
    if (!quarterlyRevenue) return [];

    const dataPoints = Object.entries(quarterlyRevenue).map(([key, value]) => {
        // Step A: Clean value
        const numericValue = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;

        // Step B: Parse key to Date
        const [monthStr, yearStr] = key.split(" '");
        const year = parseInt(`20${yearStr}`, 10);
        const date = new Date(`${monthStr} 1, ${year}`);

        return {
            date,
            value: isNaN(numericValue) ? 0 : numericValue,
        };
    });

    // Sort chronologically (oldest to newest)
    dataPoints.sort((a, b) => a.date.getTime() - b.date.getTime());

    // Step C: Format for chart
    return dataPoints.map(dp => {
        const quarter = monthToQuarter[dp.date.toLocaleString('en-US', { month: 'short' })];
        const year = dp.date.getFullYear();
        return {
            label: `Q${quarter} ${year}`,
            revenue: dp.value,
        };
    });
};


export function FinancialsTab({ stockData }: FinancialsTabProps) {
  const chartData = useMemo(() => {
    const quarterlyRevenueData = stockData.incomestatement_quarterly?.['Total Revenues'];
    return parseAndSortQuarterlyData(quarterlyRevenueData);
  }, [stockData]);

  const chartConfig = {
    revenue: {
      label: 'รายได้',
      color: 'hsl(var(--chart-1))',
    },
  };

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <TrendingUp className="text-emerald-700"/>
            รายได้รวม (รายไตรมาส)
        </CardTitle>
        <CardDescription>แสดงแนวโน้มรายได้ในแต่ละไตรมาสเพื่อดูการเติบโตของบริษัท</CardDescription>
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
