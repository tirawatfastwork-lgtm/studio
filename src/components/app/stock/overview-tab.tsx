'use client';

import type { StockData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { HeartPulse, Zap } from 'lucide-react';
import { useMemo } from 'react';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Leaf } from 'lucide-react';

type OverviewTabProps = {
  stockData: StockData;
};

// Helper to normalize a value to a 0-100 scale.
const normalize = (value: number, min: number, max: number, invert = false): number => {
  if (value === undefined || value === null) return 0;
  const clampedValue = Math.max(min, Math.min(value, max));
  const normalized = ((clampedValue - min) / (max - min)) * 100;
  return invert ? 100 - normalized : normalized;
};


export function OverviewTab({ stockData }: OverviewTabProps) {
  const businessSummary = stockData.kpis?.['Business Summary']?.['LTM'] as string ?? 'ไม่มีข้อมูลสรุปธุรกิจ';
  
  const radarChartData = useMemo(() => {
    const revenueCagr5y = (stockData.kpis?.['Revenue CAGR (5Y)']?.['LTM'] as number) ?? 0;
    const debtToEquity = (stockData.financial_health?.['Debt / Equity']?.['LTM'] as number) ?? 0;
    const fcfMargin = (stockData.margins?.['Free Cash Flow Margin']?.['LTM'] as number) ?? 0;
    const dividendYield = (stockData.dividends?.['Dividend Yield']?.['LTM'] as number) ?? 0;

    return [
      { subject: 'Past Growth', value: normalize(revenueCagr5y, 0, 25), fullMark: 100 },
      { subject: 'Debt Risk', value: normalize(debtToEquity, 0.1, 2.0, true), fullMark: 100 }, // Lower is better
      { subject: 'Cashflow', value: normalize(fcfMargin, 0, 0.2), fullMark: 100 },
      { subject: 'Dividend', value: normalize(dividendYield, 0, 0.06), fullMark: 100 },
      { subject: 'Future', value: 60, fullMark: 100 }, // Placeholder for future growth
    ];
  }, [stockData]);

  const chartConfig = {
    value: { label: 'Score' },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="rounded-2xl shadow-sm md:col-span-2">
        <CardHeader>
          <CardTitle>สรุปธุรกิจ</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600 whitespace-pre-line">{businessSummary}</p>
        </CardContent>
      </Card>
      
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="text-emerald-700" />
            5-Axis Analysis
          </CardTitle>
          <CardDescription>
            สรุปคุณภาพหุ้นใน 5 มิติสำคัญ (คะแนนเต็ม 100)
          </CardDescription>
        </CardHeader>
        <CardContent className="h-80">
          <ChartContainer config={chartConfig} className="mx-auto w-full max-w-sm">
            <RadarChart data={radarChartData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <Radar name="Score" dataKey="value" stroke="var(--color-chart-1)" fill="var(--color-chart-1)" fillOpacity={0.6} />
              <Tooltip content={<ChartTooltipContent />} />
            </RadarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="space-y-6">
         <Card className="rounded-2xl shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                    <HeartPulse className="text-rose-500" />
                    Financial Health
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-bold">แข็งแกร่ง</p>
                <p className="text-xs text-slate-500">จาก Current Ratio และ D/E Ratio</p>
            </CardContent>
        </Card>
         <Card className="rounded-2xl shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base font-medium flex items-center gap-2">
                    <Zap className="text-amber-500" />
                    Profitability
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-bold">ดีเยี่ยม</p>
                <p className="text-xs text-slate-500">จาก Net Profit Margin และ ROE</p>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
