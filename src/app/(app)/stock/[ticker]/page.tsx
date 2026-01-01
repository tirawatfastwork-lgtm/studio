
'use client';

import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo } from 'react';
import type { Stock } from '@/lib/types';
import { AppHeader } from '@/components/app-header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, HeartPulse, Scale, TrendingUp, Droplets, LineChart, Banknote } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { AddToWatchlistButton } from '@/components/stock/add-to-watchlist-button';
import { ValuationTool } from '@/components/valuation-tool';
import { StockDetailPageSkeleton } from '@/components/stock/stock-detail-skeleton';

// Helper to format large numbers (Market Cap)
const formatMarketCap = (value: number): string => {
  if (!value) return 'N/A';
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return `$${value}`;
};

// Health Dashboard Card Component
const HealthDashboardCard = ({ title, value, status, icon: Icon }: { title: string; value: string; status: 'good' | 'warning' | 'neutral'; icon: React.ElementType }) => {
  const statusClasses = {
    good: 'border-emerald-500/30 text-emerald-400',
    warning: 'border-rose-500/30 text-rose-400',
    neutral: 'border-slate-700 text-slate-400',
  };

  return (
    <Card className={`rounded-xl border-2 bg-slate-900/50 ${statusClasses[status]}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium text-slate-300">{title}</CardTitle>
        <Icon className="h-6 w-6" />
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold text-slate-50">{value}</div>
      </CardContent>
    </Card>
  );
};


// Revenue Growth Chart Component
const RevenueGrowthChart = ({ data }: { data: { [key: string]: number } | undefined }) => {
  const chartData = useMemo(() => {
    if (!data) return [];
    
    return Object.entries(data)
      .filter(([, value]) => typeof value === 'number') // Filter out "—" or non-numeric values
      .map(([key, value]) => ({
        name: key,
        revenue: value / 1000, // Convert millions to billions
      }))
      .sort((a, b) => {
        // Simple sort for 'Jan 21' format, assuming same month. LTM comes last.
        if (a.name === 'LTM') return 1;
        if (b.name === 'LTM') return -1;
        const yearA = parseInt(a.name.split("'")[1] || '0', 10);
        const yearB = parseInt(b.name.split("'")[1] || '0', 10);
        return yearA - yearB;
      });
  }, [data]);

  if (chartData.length === 0) {
    return (
        <Card className="rounded-xl border-slate-800 bg-slate-900/50 p-6 text-center h-[400px] flex items-center justify-center">
            <p className="text-slate-400">ไม่มีข้อมูลรายได้</p>
        </Card>
    );
  }

  return (
     <ChartContainer config={{}} className="h-[400px] w-full">
        <RechartsBarChart accessibilityLayer data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.2)" />
            <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}B`} />
            <Tooltip
                cursor={{ fill: 'hsla(var(--primary) / 0.1)' }}
                content={<ChartTooltipContent 
                    formatter={(value) => [`$${(value as number).toFixed(2)}B`, 'รายได้']}
                    className="bg-slate-900 border-slate-700 text-slate-200 rounded-lg"
                />}
            />
            <Bar dataKey="revenue" fill="var(--color-emerald-400)" radius={[4, 4, 0, 0]} style={{ '--color-emerald-400': '#34d399' } as React.CSSProperties} />
        </RechartsBarChart>
    </ChartContainer>
  );
};

// Valuation Grid Component
const ValuationGrid = ({ data }: { data: Stock['data'] | undefined }) => {
    const metrics = [
      { label: 'P/E Ratio', value: data?.valuation?.['P/E']?.['LTM'], icon: TrendingUp },
      { label: 'P/S Ratio', value: data?.valuation?.['P/S']?.['LTM'], icon: Banknote },
      { label: 'EV/EBITDA', value: data?.valuation?.['EV/EBITDA']?.['LTM'], icon: Scale },
    ];
  
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metrics.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="rounded-xl border-slate-800 bg-slate-900/50 p-6">
            <CardHeader className="p-0 flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-medium text-slate-300">{label}</CardTitle>
              <Icon className="h-5 w-5 text-slate-400" />
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-4xl font-bold text-slate-50">
                {typeof value === 'number' ? value.toFixed(2) : 'N/A'}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
};


export default function StockDetailPage() {
  const params = useParams();
  const ticker = params.ticker as string;
  const firestore = useFirestore();
  
  const stockRef = useMemoFirebase(() => {
    if (!firestore || !ticker) return null;
    return doc(firestore, 'stocks', ticker.toUpperCase());
  }, [firestore, ticker]);

  const { data: stock, isLoading, error } = useDoc<Stock>(stockRef);

  // Safely access nested data using optional chaining and nullish coalescing
  const stockPrice = stock?.data?.valuation?.['Stock Price']?.['LTM'] as number ?? 0;
  const marketCap = stock?.data?.valuation?.['Market Cap']?.['LTM'] as number ?? 0;
  const priceChange = stock?.data?.valuation?.['% Change']?.['LTM'] as number ?? 0;
  
  const currentRatio = stock?.data?.financial_health?.['Current Ratio']?.['LTM'] as number ?? 0;
  const debtToEquity = stock?.data?.financial_health?.['Debt / Equity']?.['LTM'] as number ?? 0;
  // Assuming a placeholder for Net Margin as it's not in the provided JSON
  const netMargin = stock?.data?.margins?.['Net Profit Margin']?.['LTM'] as number ?? 0;

  // Color logic
  const liquidityStatus = currentRatio > 1.5 ? 'good' : currentRatio < 1.0 ? 'warning' : 'neutral';
  const solvencyStatus = debtToEquity < 0.5 ? 'good' : debtToEquity > 1.0 ? 'warning' : 'neutral';
  const profitabilityStatus = netMargin > 0.15 ? 'good' : netMargin < 0.05 ? 'warning' : 'neutral';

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
      <AppHeader title="Stock Details" />
      <main className="p-4 md:p-8 space-y-8">
        
        {/* Header Section */}
        <Card className="rounded-xl border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-6">
          <div className="grid grid-cols-2 gap-4">
            {/* Top Left */}
            <div>
              <h1 className="text-4xl md:text-5xl font-bold font-headline">{stock.ticker}</h1>
              <p className="text-lg text-slate-400">{stock.companyName}</p>
            </div>
            {/* Top Right */}
            <div className="text-right">
              <p className="text-4xl md:text-6xl font-black">${stockPrice.toFixed(2)}</p>
              <Badge className={`mt-2 text-base font-bold px-3 py-1 rounded-md ${priceChange >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
              </Badge>
            </div>
          </div>
          <div className="mt-6 border-t border-slate-800 pt-4 flex items-center justify-between text-slate-300">
            <div className="text-sm">
                <span className="text-slate-500">Market Cap: </span>
                <span className="font-semibold">{formatMarketCap(marketCap)}</span>
            </div>
            <div className="text-sm">
                 <span className="text-slate-500">P/E Ratio: </span>
                 <span className="font-semibold">{(stock?.data?.valuation?.['P/E']?.['LTM'] as number ?? 0).toFixed(2)}</span>
            </div>
          </div>
        </Card>

        {/* Main Content Tabs */}
        <Tabs defaultValue="health" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-slate-900 p-2 h-14 rounded-xl">
                <TabsTrigger value="health" className="text-base h-10 rounded-lg data-[state=active]:bg-slate-800 data-[state=active]:text-slate-50">ภาพรวมสุขภาพ</TabsTrigger>
                <TabsTrigger value="growth" className="text-base h-10 rounded-lg data-[state=active]:bg-slate-800 data-[state=active]:text-slate-50">การเติบโต</TabsTrigger>
                <TabsTrigger value="valuation" className="text-base h-10 rounded-lg data-[state=active]:bg-slate-800 data-[state=active]:text-slate-50">การประเมินมูลค่า</TabsTrigger>
            </TabsList>

            <TabsContent value="health" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <HealthDashboardCard title="สภาพคล่อง" value={currentRatio.toFixed(2)} status={liquidityStatus} icon={Droplets} />
                    <HealthDashboardCard title="ความมั่นคง" value={debtToEquity.toFixed(2)} status={solvencyStatus} icon={Scale} />
                    <HealthDashboardCard title="ความสามารถทำกำไร" value={`${netMargin.toFixed(2)}%`} status={profitabilityStatus} icon={HeartPulse} />
                </div>
            </TabsContent>

            <TabsContent value="growth" className="mt-6">
                 <Card className="rounded-xl border-slate-800 bg-slate-900/50">
                    <CardHeader>
                        <CardTitle className="text-xl text-slate-200 flex items-center gap-2">
                            <LineChart className="h-5 w-5"/>
                            แนวโน้มรายได้ (หน่วย: พันล้าน USD)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                       <RevenueGrowthChart data={stock.data?.incomestatement_annual?.['Total Revenues']} />
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="valuation" className="mt-6">
                <ValuationGrid data={stock.data} />
            </TabsContent>
        </Tabs>

        {/* Sidebar-like Actions */}
         <Card className="rounded-xl border-slate-800 bg-slate-900/50">
            <CardHeader>
                <CardTitle className="text-xl text-slate-200">เครื่องมือและเครื่องมือช่วย</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AddToWatchlistButton ticker={stock.ticker} />
                <ValuationTool />
            </CardContent>
        </Card>

      </main>
    </div>
  );
}

    