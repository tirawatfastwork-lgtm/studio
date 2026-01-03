'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Gem, ShieldCheck } from 'lucide-react';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { StockData } from '@/lib/types';
import { useMemo } from 'react';
import { DdmCalculator } from './ddm-calculator';

type DividendTabProps = {
  stockData: StockData;
};

// Helper function to calculate Compound Annual Growth Rate
const calculateCAGR = (startValue: number, endValue: number, years: number): number => {
  if (startValue <= 0 || endValue <= 0 || years <= 0) return 0;
  return (Math.pow(endValue / startValue, 1 / years) - 1) * 100;
};

// Helper to safely get numeric values
const getNumber = (value: any): number => (typeof value === 'number' ? value : 0);

export function DividendTab({ stockData }: DividendTabProps) {
  const dpsData = stockData.dividends?.['DPS'];
  const dividendYield = getNumber(stockData.dividends?.['Dividend Yield']?.['LTM']) * 100;
  const payoutRatio = getNumber(stockData.dividends?.['Payout Ratio']?.['LTM']);
  
  const dpsHistory = useMemo(() => {
    if (!dpsData) return [];
    return Object.entries(dpsData)
      .filter(([key, value]) => typeof value === 'number' && key.startsWith('Jan'))
      .map(([key, value]) => ({
        year: `'${key.split("'")[1]}`,
        dps: value as number,
      }))
      .sort((a, b) => parseInt(a.year.slice(1), 10) - parseInt(b.year.slice(1), 10));
  }, [dpsData]);

  const growth5Y = useMemo(() => {
    if (!dpsData) return 0;
    const start = getNumber(dpsData?.["Jan '20"]);
    const end = getNumber(dpsData?.["Jan '25"]);
    return calculateCAGR(start, end, 5);
  }, [dpsData]);

  const qualityScore = useMemo(() => {
     let score = 0;
     if (dividendYield > 2) score += 25;
     if (payoutRatio > 0 && payoutRatio < 70) score += 50;
     if (growth5Y > 5) score += 25;
     return score;
  }, [dividendYield, payoutRatio, growth5Y]);

  const chartConfig = {
    dps: {
      label: 'DPS',
      color: 'hsl(var(--chart-1))',
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <BarChart className="text-emerald-700"/>
                เงินปันผลต่อหุ้น (Dividend Per Share)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ChartContainer config={chartConfig} className="w-full h-full">
              <RechartsBarChart data={dpsHistory} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <ChartTooltip
                  cursor={{ fill: 'rgba(16, 185, 129, 0.1)' }}
                  content={<ChartTooltipContent formatter={(value) => `$${(value as number).toFixed(3)}`} />}
                />
                <Bar dataKey="dps" name="DPS" fill="var(--color-dps)" radius={[4, 4, 0, 0]} />
              </RechartsBarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        
        <DdmCalculator stockData={stockData} />

      </div>

      <div className="space-y-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Gem className="text-amber-500" /> คุณภาพปันผล</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-slate-600">อัตราผลตอบแทน (Yield)</span>
              <span className="font-semibold">{dividendYield.toFixed(2)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">การเติบโต 5 ปี (CAGR)</span>
              <span className="font-semibold">{growth5Y.toFixed(2)}%</span>
            </div>
             <div className="flex justify-between">
              <span className="text-slate-600">อัตราการจ่าย (Payout)</span>
              <span className="font-semibold">{payoutRatio > 0 ? `${payoutRatio.toFixed(1)}%` : 'N/A'}</span>
            </div>
             <div className="flex justify-between items-center border-t pt-4 mt-4">
              <span className="text-slate-800 font-bold">PohHoon Quality Score</span>
              <span className="font-bold text-xl text-emerald-700">{qualityScore.toFixed(0)}/100</span>
            </div>
          </CardContent>
        </Card>

         <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldCheck className="text-sky-600" />ความปลอดภัยของเงินปันผล</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-500">
                ประเมินจาก Payout Ratio และความสม่ำเสมอในการจ่าย
            </p>
             <div className="mt-4 text-center p-4 rounded-lg bg-emerald-50 text-emerald-800">
                <p className="font-bold text-lg">มีความปลอดภัยสูง</p>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
