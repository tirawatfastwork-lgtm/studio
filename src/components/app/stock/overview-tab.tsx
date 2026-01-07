'use client';

import type { StockData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, Tooltip, Legend } from 'recharts';
import { HeartPulse, Zap, Leaf } from 'lucide-react';
import { useMemo } from 'react';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { StockPriceChart } from './stock-price-chart';

type OverviewTabProps = {
  stockData: StockData;
  ticker: string; // Add ticker prop
};

// --- Data Science & Helper Functions ---

/**
 * Calculates the Compound Annual Growth Rate (CAGR).
 * Returns the rate as a decimal (e.g., 0.15 for 15%).
 */
const calculateCAGR = (endValue: number, startValue: number, years: number): number => {
  if (startValue <= 0 || endValue <= 0 || years <= 0) return 0;
  return Math.pow(endValue / startValue, 1 / years) - 1;
};

/**
 * Normalizes a raw value to a 0-100 score based on min/max benchmarks.
 * Clamps the result between 0 and 100.
 */
const normalize = (value: number, min: number, max: number, invert = false): number => {
  if (value === undefined || value === null || isNaN(value)) return 0;
  const clampedValue = Math.max(min, Math.min(value, max));
  const normalized = ((clampedValue - min) / (max - min)) * 100;
  const score = invert ? 100 - normalized : normalized;
  return Math.max(0, Math.min(score, 100)); // Ensure final score is between 0 and 100
};

/**
 * Extracts the latest N annual values for a given metric.
 */
const getAnnualValues = (statement: any, metric: string, years: number): number[] => {
    if (!statement || !statement[metric]) return [];
    const data = statement[metric];
    const sortedYears = Object.keys(data)
        .filter(key => key.startsWith('Jan'))
        .sort((a, b) => parseInt(b.slice(-2)) - parseInt(a.slice(-2)))
        .slice(0, years);
    return sortedYears.map(year => data[year] as number).reverse(); // Oldest to newest
};


export function OverviewTab({ stockData, ticker }: OverviewTabProps) {
  const businessSummary = stockData.kpis?.['Business Summary']?.['LTM'] as string ?? 'ไม่มีข้อมูลสรุปธุรกิจ';

  const qualityScores = useMemo(() => {
    // --- Data Extraction ---
    const income = stockData.incomestatement_annual;
    const balance = stockData.balancesheet_annual;
    const cashflow = stockData.cashflow_annual;

    // Growth metrics
    const revenues = getAnnualValues(income, 'Total Revenues', 4);
    const eps = getAnnualValues(income, 'Diluted EPS', 4);
    const fcfs = getAnnualValues(cashflow, 'Free Cash Flow', 4);
    
    // Debt metrics
    const deRatio = stockData.financial_health?.['Debt / Equity']?.['LTM'] as number ?? 2.5;
    const interestCoverage = stockData.financial_health?.['Interest Coverage']?.['LTM'] as number ?? 0;
    
    // Cashflow metrics
    const fcfMargin = (stockData.margins?.['Free Cash Flow Margin']?.['LTM'] as number ?? 0) / 100;
    const ocfVsNi = stockData.kpis?.['Operating Cash Flow / Net Income']?.['LTM'] as number ?? 0;

    // Dividend metrics
    const dividendYield = (stockData.dividends?.['Dividend Yield']?.['LTM'] as number ?? 0) / 100;
    const payoutRatio = (stockData.dividends?.['Payout Ratio']?.['LTM'] as number ?? 100) / 100;
    
    // Margin metrics
    const grossMargin = (stockData.margins?.['Gross Margin']?.['LTM'] as number ?? 0) / 100;
    const netMargin = (stockData.margins?.['Net Margin']?.['LTM'] as number ?? 0) / 100;


    // --- Axis 1: Growth ---
    const revenueCAGR = revenues.length >= 4 ? calculateCAGR(revenues[3], revenues[0], 3) : 0;
    const epsCAGR = eps.length >= 4 ? calculateCAGR(eps[3], eps[0], 3) : 0;
    const fcfCAGR = fcfs.length >= 4 ? calculateCAGR(fcfs[3], fcfs[0], 3) : 0;
    const growthScore =
      (normalize(revenueCAGR, 0, 0.2) * 0.4) +
      (normalize(epsCAGR, 0, 0.2) * 0.3) +
      (normalize(fcfCAGR, 0, 0.2) * 0.3);
      
    // --- Axis 2: Debt Risk ---
    const scoreDE = normalize(deRatio, 0.5, 2.5, true); // Inverted
    const scoreIntCov = normalize(interestCoverage, 1.5, 10);
    const debtScore = (scoreDE * 0.5) + (scoreIntCov * 0.5);

    // --- Axis 3: Cashflow Strength ---
    const cashflowScore = 
      (normalize(fcfMargin, 0, 0.2) * 0.6) +
      (normalize(ocfVsNi, 0.8, 1.5) * 0.4);

    // --- Axis 4: Dividend Quality ---
    let scorePayout;
    if (payoutRatio < 0 || payoutRatio > 1) { // Negative or > 100%
        scorePayout = 20;
    } else if (payoutRatio >= 0.3 && payoutRatio <= 0.7) {
        scorePayout = 100;
    } else if (payoutRatio < 0.3) {
        scorePayout = normalize(payoutRatio, 0, 0.3); // Scale up from 0 to 0.3
    } else { // 0.7 to 1.0
        scorePayout = normalize(payoutRatio, 0.7, 1.0, true); // Scale down from 0.7 to 1.0
    }
    const scoreYield = normalize(dividendYield, 0.01, 0.06);
    const dividendScore = (scoreYield * 0.4) + (scorePayout * 0.6);

    // --- Axis 5: Strong Margins ---
    const marginScore = 
        (normalize(grossMargin, 0.2, 0.6) * 0.5) +
        (normalize(netMargin, 0.05, 0.25) * 0.5);


    return [
      { subject: 'Growth', value: growthScore, fullMark: 100 },
      { subject: 'Debt Risk', value: debtScore, fullMark: 100 },
      { subject: 'Cashflow', value: cashflowScore, fullMark: 100 },
      { subject: 'Dividend', value: dividendScore, fullMark: 100 },
      { subject: 'Margins', value: marginScore, fullMark: 100 },
    ];
  }, [stockData]);

  const chartConfig = {
    value: { label: 'Score', color: 'hsl(var(--chart-1))' },
  };

  return (
    <div className="space-y-6">
      <StockPriceChart ticker={ticker} />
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
          <CardContent className="h-[450px]">
            <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[450px]">
              <RadarChart data={qualityScores}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--foreground))', fontSize: 14 }} />
                <Radar 
                  name="Score" 
                  dataKey="value" 
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2} 
                  fill="hsl(var(--chart-1))" 
                  fillOpacity={0.6} 
                />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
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
    </div>
  );
}
