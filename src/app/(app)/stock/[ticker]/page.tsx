'use client';

import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo } from 'react';
import type { Stock } from '@/lib/types';

import { AppHeader } from '@/components/app-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, BarChart, FileText, Gauge, Scale, TrendingUp, DollarSign } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { ChartTooltipContent } from '@/components/ui/chart';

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

const HealthCheckCard = ({ title, value, status, icon }: { title: string; value: string; status: 'good' | 'warning' | 'neutral', icon: React.ReactNode }) => {
  const statusClasses = {
    good: 'bg-green-500/10 text-green-500 border-green-500/20',
    warning: 'bg-red-500/10 text-red-500 border-red-500/20',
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
      </CardContent>
    </Card>
  );
};

const RevenueGrowthChart = ({ data }: { data: { [key: string]: number } }) => {
  const chartData = useMemo(() => {
    if (!data) return [];
    
    // Sort keys chronologically, handling "Jan 'YY" format and placing "LTM" at the end if it exists
    const sortedKeys = Object.keys(data).sort((a, b) => {
      if (a.toLowerCase() === 'ltm') return 1;
      if (b.toLowerCase() === 'ltm') return -1;
      const yearA = parseInt(a.split("'")[1], 10);
      const yearB = parseInt(b.split("'")[1], 10);
      return yearA - yearB;
    });

    return sortedKeys.map(key => ({
      name: key,
      revenue: data[key] / 1000, // Convert to billions
    }));
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>แนวโน้มรายได้ (พันล้าน USD)</CardTitle>
        <CardDescription>การเติบโตของรายได้รวมย้อนหลัง</CardDescription>
      </CardHeader>
      <CardContent className="h-[300px] w-full">
        <ResponsiveContainer>
          <RechartsBarChart data={chartData}>
            <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}B`} />
            <Tooltip
              content={<ChartTooltipContent 
                formatter={(value, name) => [`$${(value as number).toFixed(2)}B`, 'Revenue']}
              />}
              cursor={{ fill: "hsl(var(--muted))" }}
            />
            <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </RechartsBarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};


const ValuationGrid = ({ data }: { data: any }) => {
  const valuationMetrics = [
    { label: "P/E Ratio", value: data?.valuation?.['P/E']?.LTM?.toFixed(2) ?? 'N/A' },
    { label: "Forward P/E", value: data?.forward_valuation?.['Forward P/E']?.NTM?.toFixed(2) ?? data?.forward_valuation?.['Forward P/E']?.['FY2027']?.toFixed(2) ?? 'N/A' },
    { label: "P/S Ratio", value: data?.valuation?.['P/S']?.LTM?.toFixed(2) ?? 'N/A' },
    { label: "EV/Sales", value: data?.valuation?.['EV/Sales']?.LTM?.toFixed(2) ?? 'N/A' },
    { label: "EV/EBITDA", value: data?.valuation?.['EV/EBITDA']?.LTM?.toFixed(2) ?? 'N/A' },
    { label: "Price/Book", value: data?.valuation?.['Price/Book']?.LTM?.toFixed(2) ?? 'N/A' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {valuationMetrics.map(metric => (
        <Card key={metric.label}>
          <CardHeader className="pb-2">
            <CardDescription>{metric.label}</CardDescription>
            <CardTitle className="text-2xl">{metric.value}</CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  )
}

const StockDetailPageSkeleton = () => (
  <div className="flex min-h-screen w-full flex-col">
    <AppHeader title="กำลังโหลดข้อมูล..." />
    <main className="flex-1 p-4 md:p-8 space-y-6">
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-12 w-1/3" />
      <div className="space-y-4">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </main>
  </div>
);

export default function StockDetailPage() {
  const params = useParams();
  const ticker = params.ticker as string;
  const firestore = useFirestore();
  
  // New data fetching logic for the nested structure
  const stockRef = useMemoFirebase(() => {
    if (!firestore || !ticker) return null;
    return doc(firestore, 'stocks', ticker.toUpperCase());
  }, [firestore, ticker]);

  // Use the new Stock type
  const { data: stock, isLoading, error } = useDoc<Stock>(stockRef);

  // Health Check Logic
  const currentRatio = stock?.data?.financial_health?.['Current Ratio']?.LTM;
  const debtToEquity = stock?.data?.financial_health?.['Debt / Equity']?.LTM;
  const netMargin = stock?.data?.margins?.['Net Profit Margin']?.LTM;
  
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

  const { data } = stock;
  
  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader title="Stock Analysis" />
      <main className="flex-1 p-4 md:p-8 space-y-6">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-headline flex items-center gap-3">
              {stock.ticker}
              <Badge variant="outline">NVIDIA Corp</Badge>
            </h1>
          </div>
          <div className="flex items-baseline gap-4 text-right">
            <div>
              <p className="text-sm text-muted-foreground">ราคาปัจจุบัน</p>
              <p className="text-2xl font-bold">${data.valuation?.['Stock Price']?.LTM?.toFixed(2) ?? 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Market Cap</p>
              <p className="text-2xl font-bold">{formatMarketCap(data.valuation?.['Market Cap']?.LTM)}</p>
            </div>
          </div>
        </header>

        {/* Tabs */}
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">ภาพรวม (Overview)</TabsTrigger>
            <TabsTrigger value="financials">ข้อมูลการเงิน (Financials)</TabsTrigger>
            <TabsTrigger value="valuation">การประเมินมูลค่า (Valuation)</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Health Check</CardTitle>
                <CardDescription>ตรวจสอบสุขภาพทางการเงินของบริษัทใน 3 ด้านหลัก</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <HealthCheckCard 
                  title="สภาพคล่อง (Liquidity)" 
                  value={currentRatio?.toFixed(2) ?? 'N/A'}
                  status={liquidityStatus}
                  icon={<Gauge className="h-4 w-4 text-muted-foreground" />}
                />
                <HealthCheckCard 
                  title="ความมั่นคง (Solvency)" 
                  value={debtToEquity?.toFixed(2) ?? 'N/A'}
                  status={solvencyStatus}
                  icon={<Scale className="h-4 w-4 text-muted-foreground" />}
                />
                <HealthCheckCard 
                  title="ความสามารถทำกำไร" 
                  value={netMargin ? `${(netMargin * 100).toFixed(1)}%` : 'N/A'}
                  status={profitabilityStatus}
                  icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
                />
              </CardContent>
            </Card>
            {data.incomestatement_annual?.['Total Revenues'] && <RevenueGrowthChart data={data.incomestatement_annual['Total Revenues']} />}
          </TabsContent>

          {/* Financials Tab */}
          <TabsContent value="financials" className="mt-6">
             <Card>
                <CardHeader>
                    <CardTitle>ข้อมูลทางการเงิน</CardTitle>
                    <CardDescription>
                        ส่วนนี้จะแสดงข้อมูลงบการเงินโดยละเอียด (เร็วๆ นี้)
                    </CardDescription>
                </CardHeader>
                <CardContent className="h-60 flex items-center justify-center">
                    <FileText className="h-12 w-12 text-muted-foreground" />
                </CardContent>
             </Card>
          </TabsContent>

          {/* Valuation Tab */}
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
        </Tabs>
      </main>
    </div>
  );
}
