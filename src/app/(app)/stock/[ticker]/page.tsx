
'use client';

import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo } from 'react';
import type { Stock } from '@/lib/types';

import { AppHeader } from '@/components/app-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Gauge, Scale, TrendingUp, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { AddToWatchlistButton } from '@/components/stock/add-to-watchlist-button';
import { ValuationTool } from '@/components/valuation-tool';
import { AiAnalysis } from '@/components/stock/ai-analysis';
import { ExecutiveAnalysis } from '@/components/stock/executive-analysis';
import { LatestNews } from '@/components/stock/latest-news';

const formatMarketCap = (value?: number) => {
  if (!value) return 'N/A';
  if (value >= 1e12) {
    return `$${(value / 1e12).toFixed(2)}T`;
  }
  if (value >= 1e9) {
    return `$${(value / 1e9).toFixed(2)}B`;
  }
  return `$${(value / 1e6).toFixed(2)}M`;
};

const HealthCheckCard = ({ title, value, status, icon, tooltip }: { title: string; value: string; status: 'good' | 'warning' | 'neutral', icon: React.ReactNode, tooltip: string }) => {
  const statusClasses = {
    good: 'bg-green-500/10 text-green-700 border-green-500/20 dark:text-green-400',
    warning: 'bg-red-500/10 text-red-700 border-red-500/20 dark:text-red-400',
    neutral: 'bg-muted text-muted-foreground border-border',
  };

  return (
    <Card className={statusClasses[status]}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{tooltip}</p>
      </CardContent>
    </Card>
  );
};

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig;

const RevenueGrowthChart = ({ data }: { data: { [key: string]: number } | undefined }) => {
  const chartData = useMemo(() => {
    if (!data) return [];
    
    // Handles "Jan '21", "LTM", etc.
    const sortedKeys = Object.keys(data).sort((a, b) => {
        const aIsLtm = a.toLowerCase() === 'ltm';
        const bIsLtm = b.toLowerCase() === 'ltm';
        if (aIsLtm) return 1;
        if (bIsLtm) return -1;
        
        const yearA = parseInt(a.split("'")[1] || a, 10);
        const yearB = parseInt(b.split("'")[1] || b, 10);
        
        // Add century for correct sorting
        const fullYearA = yearA > 50 ? 1900 + yearA : 2000 + yearA;
        const fullYearB = yearB > 50 ? 1900 + yearB : 2000 + yearA;
        
        return fullYearA - fullYearB;
    });

    return sortedKeys.map(key => ({
      name: key,
      revenue: data[key] / 1000, // Convert millions to billions
    }));
  }, [data]);
  
  if (chartData.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>แนวโน้มรายได้ (พันล้าน USD)</CardTitle>
                <CardDescription>การเติบโตของรายได้รวมย้อนหลัง</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px] w-full flex items-center justify-center">
                <p className="text-muted-foreground">ไม่มีข้อมูลรายได้</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>แนวโน้มรายได้ (พันล้าน USD)</CardTitle>
        <CardDescription>การเติบโตของรายได้รวมย้อนหลัง</CardDescription>
      </CardHeader>
      <CardContent>
         <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <RechartsBarChart
                accessibilityLayer
                data={chartData}
                margin={{
                    left: 12,
                    right: 12,
                }}
                >
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}B`} />
                <Tooltip
                content={<ChartTooltipContent 
                    formatter={(value, name) => [`$${(value as number).toFixed(2)}B`, 'รายได้']}
                    cursorClassName="fill-muted"
                />}
                />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </RechartsBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};


const ValuationGrid = ({ data }: { data: Stock['data'] | undefined }) => {
  const valuationMetrics = [
    { label: "P/E Ratio (LTM)", value: data?.valuation?.['P/E']?.LTM?.toFixed(2) ?? 'N/A' },
    { label: "Forward P/E (NTM)", value: data?.forward_valuation?.['Forward P/E']?.NTM?.toFixed(2) ?? 'N/A' },
    { label: "P/S Ratio (LTM)", value: data?.valuation?.['P/S']?.LTM?.toFixed(2) ?? 'N/A' },
    { label: "EV/Sales (LTM)", value: data?.valuation?.['EV/Sales']?.LTM?.toFixed(2) ?? 'N/A' },
    { label: "EV/EBITDA (LTM)", value: data?.valuation?.['EV/EBITDA']?.LTM?.toFixed(2) ?? 'N/A' },
    { label: "Price/Book (LTM)", value: data?.valuation?.['Price/Book']?.LTM?.toFixed(2) ?? 'N/A' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {valuationMetrics.map(metric => (
        <Card key={metric.label}>
          <CardHeader className="pb-2">
            <CardDescription>{metric.label}</CardDescription>
            <CardTitle className="text-3xl">{metric.value}</CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  )
}

const StockDetailPageSkeleton = () => (
  <div className="flex min-h-screen w-full flex-col">
    <AppHeader title="กำลังโหลดข้อมูล..." />
    <main className="flex-1 p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
      <div className="lg:col-span-3 space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <Skeleton className="h-10 w-48" />
          <div className="flex items-baseline gap-4 text-right">
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 w-32" />
          </div>
        </header>
        <Skeleton className="h-12 w-full max-w-sm border-b-0" />
        <Skeleton className="h-[400px] w-full" />
      </div>
      <aside className="lg:col-span-1 space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </aside>
    </main>
  </div>
);

export default function StockDetailPage() {
  const params = useParams();
  const ticker = params.ticker as string;
  const firestore = useFirestore();
  
  const stockRef = useMemoFirebase(() => {
    if (!firestore || !ticker) return null;
    return doc(firestore, 'stocks', ticker.toUpperCase());
  }, [firestore, ticker]);

  const { data: stock, isLoading, error } = useDoc<Stock>(stockRef);

  // Health Check Logic
  const currentRatio = stock?.data?.financial_health?.['Current Ratio']?.LTM as number | undefined;
  const debtToEquity = stock?.data?.financial_health?.['Debt / Equity']?.LTM as number | undefined;
  const netMargin = stock?.data?.margins?.['Net Profit Margin']?.LTM as number | undefined;
  
  const liquidityStatus = currentRatio ? (currentRatio > 1.5 ? 'good' : currentRatio < 1.0 ? 'warning' : 'neutral') : 'neutral';
  const solvencyStatus = debtToEquity ? (debtToEquity < 0.5 ? 'good' : debtToEquity > 1.0 ? 'warning' : 'neutral') : 'neutral';
  const profitabilityStatus = netMargin ? (netMargin > 0.15 ? 'good' : netMargin < 0.05 ? 'warning' : 'neutral') : 'neutral';

  if (isLoading) {
    return <StockDetailPageSkeleton />;
  }

  if (error) {
    return (
       <div className="flex min-h-screen w-full flex-col">
         <AppHeader title="เกิดข้อผิดพลาด" />
         <main className="flex flex-1 items-center justify-center p-4">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>เกิดข้อผิดพลาดในการดึงข้อมูล</AlertTitle>
                <AlertDescription>{error.message}</AlertDescription>
            </Alert>
         </main>
      </div>
    );
  }

  if (!stock || !stock.data) {
    return (
       <div className="flex min-h-screen w-full flex-col">
         <AppHeader title="ไม่พบข้อมูล" />
         <main className="flex flex-1 flex-col items-center justify-center gap-4 p-4">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>ไม่พบข้อมูล</AlertTitle>
                <AlertDescription>ไม่พบข้อมูลสำหรับสัญลักษณ์หุ้น &quot;{ticker.toUpperCase()}&quot;.</AlertDescription>
            </Alert>
         </main>
      </div>
    );
  }

  const { data, companyName } = stock;
  
  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader title="Stock Analysis" />
      <main className="flex-1 p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
                <h1 className="text-3xl font-bold font-headline flex items-center gap-3">
                {stock.ticker}
                <Badge variant="outline">{companyName}</Badge>
                </h1>
            </div>
            <div className="flex items-baseline gap-4">
                <div>
                <p className="text-sm text-muted-foreground">ราคาปัจจุบัน</p>
                <p className="text-3xl font-bold">${(data.valuation?.['Stock Price']?.LTM as number)?.toFixed(2) ?? 'N/A'}</p>
                </div>
                <div>
                <p className="text-sm text-muted-foreground">Market Cap</p>
                <p className="text-3xl font-bold">{formatMarketCap(data.valuation?.['Market Cap']?.LTM as number)}</p>
                </div>
            </div>
            </header>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="overview">ภาพรวม</TabsTrigger>
                    <TabsTrigger value="analysis">บทวิเคราะห์ AI</TabsTrigger>
                    <TabsTrigger value="valuation">การประเมินมูลค่า</TabsTrigger>
                    <TabsTrigger value="news">ข่าวล่าสุด</TabsTrigger>
                    <TabsTrigger value="financials">งบการเงิน</TabsTrigger>
                </TabsList>

            <TabsContent value="overview" className="mt-6 space-y-6">
                <Card>
                <CardHeader>
                    <CardTitle>Health Check</CardTitle>
                    <CardDescription>ตรวจสอบสุขภาพทางการเงินของบริษัทใน 3 ด้านหลัก</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <HealthCheckCard 
                        title="สภาพคล่อง" 
                        value={currentRatio?.toFixed(2) ?? 'N/A'}
                        status={liquidityStatus}
                        icon={<Gauge className="h-4 w-4 text-muted-foreground" />}
                        tooltip="Current Ratio > 1.5 คือดี"
                    />
                    <HealthCheckCard 
                        title="ความมั่นคง" 
                        value={debtToEquity?.toFixed(2) ?? 'N/A'}
                        status={solvencyStatus}
                        icon={<Scale className="h-4 w-4 text-muted-foreground" />}
                        tooltip="D/E Ratio < 0.5 คือดี"
                    />
                    <HealthCheckCard 
                        title="ความสามารถทำกำไร" 
                        value={netMargin ? `${(netMargin * 100).toFixed(1)}%` : 'N/A'}
                        status={profitabilityStatus}
                        icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
                        tooltip="Net Margin > 15% คือดี"
                    />
                </CardContent>
                </Card>
                <RevenueGrowthChart data={data.incomestatement_annual?.['Total Revenues']} />
            </TabsContent>

            <TabsContent value="analysis" className="mt-6 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>บทวิเคราะห์ธุรกิจด้วย AI</CardTitle>
                        <CardDescription>
                            AI จะช่วยสรุปและวิเคราะห์ปัจจัยสำคัญต่างๆ ของธุรกิจ
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <AiAnalysis stock={stock} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Users /> บทวิเคราะห์ผู้บริหารโดย AI</CardTitle>
                        <CardDescription>
                            AI จะช่วยวิเคราะห์ประสบการณ์, ผลงาน, และภาวะผู้นำของผู้บริหาร
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ExecutiveAnalysis stock={stock} />
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="valuation" className="mt-6">
                <Card>
                    <CardHeader>
                        <CardTitle>อัตราส่วนการประเมินมูลค่า</CardTitle>
                        <CardDescription>
                            อัตราส่วนทางการเงินที่สำคัญเพื่อประเมินมูลค่าหุ้น
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ValuationGrid data={data} />
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="news" className="mt-6">
                <Card>
                    <CardHeader>
                        <CardTitle>ข่าวล่าสุด</CardTitle>
                        <CardDescription>ข่าวสารล่าสุดที่เกี่ยวข้องกับ {stock.companyName}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <LatestNews ticker={ticker} />
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="financials" className="mt-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>งบการเงิน</CardTitle>
                        <CardDescription>เร็วๆ นี้</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <p className="text-sm text-muted-foreground">ส่วนนี้กำลังอยู่ในระหว่างการพัฒนา</p>
                    </CardContent>
                </Card>
            </TabsContent>
            </Tabs>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>เครื่องมือ</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <AddToWatchlistButton ticker={stock.ticker} />
                    <ValuationTool />
                </CardContent>
            </Card>
        </aside>
      </main>
    </div>
  );
}

    