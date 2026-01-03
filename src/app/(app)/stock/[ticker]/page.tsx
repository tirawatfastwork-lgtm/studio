'use client';

import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo } from 'react';
import type { Stock } from '@/lib/types';
import { AppHeader } from '@/components/app-header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Activity, ShieldCheck, Coins, TrendingUp, Gem, ChevronsRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Button } from '@/components/ui/button';
import { StockDetailPageSkeleton } from '@/components/stock/stock-detail-skeleton';

// --- Helper Functions ---

// Safely get a numeric value from a nested object path
const getNumber = (value: any): number => (typeof value === 'number' ? value : 0);

// Calculate Compound Annual Growth Rate (CAGR)
const calculateCAGR = (startValue: number, endValue: number, years: number): number => {
  if (startValue <= 0 || endValue <= 0 || years <= 0) return 0;
  return (Math.pow(endValue / startValue, 1 / years) - 1) * 100;
};

// --- Child Components ---

const HeaderSummary = ({ ticker, yieldPct, dpsLTM }: { ticker: string, yieldPct: number, dpsLTM: number }) => (
    <Card className="rounded-xl border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-6">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-xl text-slate-400">Punphol Analysis</p>
                <h1 className="text-4xl md:text-5xl font-bold font-headline text-slate-50">{ticker}</h1>
            </div>
            <div className="text-right">
                <p className="text-lg text-emerald-400">Current Yield</p>
                <p className="text-5xl md:text-6xl font-black text-emerald-300">{yieldPct.toFixed(2)}%</p>
                <p className="text-sm text-slate-500 mt-1">LTM Dividend: ${dpsLTM.toFixed(2)}/share</p>
            </div>
        </div>
    </Card>
);

const DividendGrowthTracker = ({ dpsData }: { dpsData: { [key: string]: number | string } | undefined }) => {
    const y3_cagr = useMemo(() => {
        const start = getNumber(dpsData?.['Jan \'22']);
        const end = getNumber(dpsData?.['Jan \'25']);
        return calculateCAGR(start, end, 3);
    }, [dpsData]);

    const y5_cagr = useMemo(() => {
        const start = getNumber(dpsData?.['Jan \'20']);
        const end = getNumber(dpsData?.['Jan \'25']);
        return calculateCAGR(start, end, 5);
    }, [dpsData]);

    return (
        <Card className="rounded-xl border-slate-800 bg-slate-900/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl text-slate-200">
                    <Activity className="h-5 w-5 text-emerald-400" />
                    Dividend Growth Tracker
                </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-6 pt-2">
                <div className="text-center">
                    <p className="text-4xl font-bold text-emerald-400">{y3_cagr.toFixed(2)}%</p>
                    <p className="text-sm text-slate-400">3-Year Growth (CAGR)</p>
                </div>
                <div className="text-center">
                    <p className="text-4xl font-bold text-emerald-400">{y5_cagr.toFixed(2)}%</p>
                    <p className="text-sm text-slate-400">5-Year Growth (CAGR)</p>
                </div>
            </CardContent>
        </Card>
    );
};

const DividendSafetyBar = ({ payoutRatio }: { payoutRatio: number }) => {
    const getStatus = (ratio: number) => {
        if (ratio <= 0) return { color: 'bg-slate-700', label: 'N/A', textColor: 'text-slate-400' };
        if (ratio < 60) return { color: 'bg-emerald-500', label: 'Healthy', textColor: 'text-emerald-400' };
        if (ratio <= 80) return { color: 'bg-yellow-500', label: 'Watchful', textColor: 'text-yellow-400' };
        return { color: 'bg-red-500', label: 'High Risk', textColor: 'text-red-400' };
    };
    const status = getStatus(payoutRatio);

    return (
         <Card className="rounded-xl border-slate-800 bg-slate-900/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl text-slate-200">
                    <ShieldCheck className="h-5 w-5 text-sky-400" />
                    Dividend Sustainability
                </CardTitle>
            </CardHeader>
            <CardContent>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="space-y-3">
                                <div className="flex justify-between text-lg">
                                    <span className="font-bold text-slate-50">Payout Ratio</span>
                                    <span className={`font-bold ${status.textColor}`}>
                                        {payoutRatio > 0 ? `${payoutRatio.toFixed(2)}%` : 'N/A'}
                                    </span>
                                </div>
                                <Progress value={payoutRatio} className={`h-4 [&>*]:${status.color}`} />
                            </div>
                        </TooltipTrigger>
                        <TooltipContent className="bg-slate-800 border-slate-700 text-slate-200">
                            <p>Is the company paying more in dividends than it earns? A lower ratio is safer.</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </CardContent>
        </Card>
    );
};

const YieldTheoryValuation = ({ currentYield, avg5yYield }: { currentYield: number, avg5yYield: number }) => {
    const isUndervalued = currentYield > avg5yYield;
    const valuationText = isUndervalued ? 'Undervalued' : 'Overvalued';
    const textColor = isUndervalued ? 'text-emerald-400' : 'text-amber-400';
    
    return (
        <Card className="rounded-xl border-slate-800 bg-slate-900/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl text-slate-200">
                     <Gem className="h-5 w-5 text-violet-400" />
                    Dividend Yield Theory
                </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-around text-center">
                 <div>
                    <p className="text-sm text-slate-400">Current Yield</p>
                    <p className="text-3xl font-bold text-slate-50">{currentYield.toFixed(2)}%</p>
                </div>
                <ChevronsRight className="h-8 w-8 text-slate-600" />
                <div>
                    <p className="text-sm text-slate-400">5-Year Avg. Yield</p>
                    <p className="text-3xl font-bold text-slate-50">{avg5yYield.toFixed(2)}%</p>
                </div>
                <ChevronsRight className="h-8 w-8 text-slate-600" />
                <div>
                    <p className="text-sm text-slate-400">Valuation</p>
                    <p className={`text-3xl font-bold ${textColor}`}>{valuationText}</p>
                </div>
            </CardContent>
        </Card>
    );
};


const DividendSnowballChart = ({ dpsData }: { dpsData: { [key: string]: number | string } | undefined }) => {
    const chartData = useMemo(() => {
        if (!dpsData) return [];
        return Object.entries(dpsData)
            .filter(([key, value]) => typeof value === 'number' && key.startsWith('Jan'))
            .map(([key, value]) => ({
                year: `'${key.split("'")[1]}`,
                dps: value as number,
            }))
            .sort((a, b) => parseInt(a.year.slice(1)) - parseInt(b.year.slice(1)))
            .slice(-10); // Last 10 years
    }, [dpsData]);

    if (!chartData || chartData.length === 0) return <p className="text-slate-500">No DPS history available.</p>;
    
    return (
        <Card className="rounded-xl border-slate-800 bg-slate-900/50">
            <CardHeader>
                 <CardTitle className="flex items-center gap-2 text-xl text-slate-200">
                    <Coins className="h-5 w-5 text-amber-400" />
                    Dividend Snowball (10-Year DPS)
                </CardTitle>
            </CardHeader>
            <CardContent className="h-[400px] w-full">
                 <ChartContainer config={{
                    dps: { label: "DPS", color: "hsl(var(--chart-1))" },
                 }} >
                    <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorDps" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.2)" />
                        <XAxis dataKey="year" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value.toFixed(2)}`} />
                        <RechartsTooltip
                            cursor={{ fill: 'hsla(var(--primary) / 0.1)' }}
                            content={<ChartTooltipContent 
                                formatter={(value) => [`$${(value as number).toFixed(3)}`, 'DPS']}
                                className="bg-slate-900 border-slate-700 text-slate-200 rounded-lg"
                            />}
                        />
                        <Area type="monotone" dataKey="dps" stroke="hsl(var(--chart-1))" fill="url(#colorDps)" />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
};

// --- Main Page Component ---

export default function StockDetailPage() {
  const params = useParams();
  const ticker = params.ticker as string;
  const firestore = useFirestore();
  
  const stockRef = useMemoFirebase(() => {
    if (!firestore || !ticker) return null;
    return doc(firestore, 'stocks', ticker.toUpperCase());
  }, [firestore, ticker]);

  const { data: stock, isLoading, error } = useDoc<Stock>(stockRef);

  // Safely extract all required data points
  const dividendYieldLTM = getNumber(stock?.data?.dividends?.['Dividend Yield']?.['LTM']);
  const dpsLTM = getNumber(stock?.data?.dividends?.['DPS']?.['LTM']);
  const payoutRatioLTM = getNumber(stock?.data?.dividends?.['Payout Ratio']?.['LTM']);
  const dpsHistory = stock?.data?.dividends?.['DPS'];
  // Placeholder for 5-year average yield
  const avg5yYield = getNumber(stock?.data?.dividends?.['5Y Average Yield']?.['LTM']);


  if (isLoading) {
    return <StockDetailPageSkeleton />;
  }

  if (error || !stock) {
    return (
       <div className="flex min-h-screen w-full flex-col bg-slate-950 text-slate-100">
         <main className="flex flex-1 items-center justify-center p-4">
            <Alert variant="destructive" className="max-w-lg bg-rose-900/50 border-rose-500/50 text-rose-300">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                <AlertTitle>เกิดข้อผิดพลาด</AlertTitle>
                <AlertDescription>
                  {error ? error.message : `ไม่พบข้อมูลสำหรับหุ้น "${ticker.toUpperCase()}"`}
                </AlertDescription>
            </Alert>
         </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 font-body">
      <AppHeader title="วิเคราะห์หุ้นปันผล" />
      <main className="p-4 md:p-8 space-y-8">
        
        <HeaderSummary 
            ticker={stock.ticker}
            yieldPct={dividendYieldLTM * 100}
            dpsLTM={dpsLTM}
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <DividendGrowthTracker dpsData={dpsHistory} />
            <DividendSafetyBar payoutRatio={payoutRatioLTM} />
        </div>

        <YieldTheoryValuation currentYield={dividendYieldLTM * 100} avg5yYield={avg5yYield} />

        <DividendSnowballChart dpsData={dpsHistory} />

        <Card className="rounded-xl border-slate-800 bg-slate-900/50">
            <CardContent className="p-6">
                <Button size="lg" className="w-full h-14 text-lg">
                    <TrendingUp className="mr-2 h-5 w-5" />
                    Compare with Industry
                </Button>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
