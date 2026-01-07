
'use client';

import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Stock } from '@/lib/types';
import { StockDetailPageSkeleton } from '@/components/app/stock-detail-skeleton';
import { AppHeader } from '@/components/app/app-header';
import { PohHoonScore } from '@/components/app/stock/pohhoon-score';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OverviewTab } from '@/components/app/stock/overview-tab';
import { DividendTab } from '@/components/app/stock/dividend-tab';
import { FinancialsTab } from '@/components/app/stock/financials-tab';
import { ValuationTab } from '@/components/app/stock/valuation-tab';
import { NewsFeed } from '@/components/app/stock/news-feed';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, BarChartHorizontal, Phone } from 'lucide-react';
import { AddToWatchlistButton } from '@/components/stock/add-to-watchlist-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StockDetailPage() {
  const params = useParams();
  const ticker = params.ticker as string;
  const firestore = useFirestore();

  const stockRef = useMemoFirebase(() => {
    if (!firestore || !ticker) return null;
    return doc(firestore, 'stocks', ticker.toUpperCase());
  }, [firestore, ticker]);

  const { data: stock, isLoading, error } = useDoc<Stock>(stockRef);

  if (isLoading) {
    return <StockDetailPageSkeleton />;
  }

  if (error || !stock) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-slate-50 p-4">
        <Alert variant="destructive" className="max-w-lg">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>เกิดข้อผิดพลาด</AlertTitle>
          <AlertDescription>
            {error ? error.message : `ไม่พบข้อมูลสำหรับหุ้น "${ticker.toUpperCase()}"`}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Safe data extraction with fallbacks
  const price = stock.data?.valuation?.['Stock Price']?.['LTM'] ?? 'N/A';
  const score = stock.data?.kpis?.['PohHoon Score']?.['LTM'] ?? 0;

  return (
    <div className="w-full bg-slate-50 min-h-screen">
      <AppHeader
        title={stock.companyName}
        ticker={stock.ticker}
        price={typeof price === 'number' ? price : undefined}
      />
      <main className="p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          <div className='mb-6'>
             <AddToWatchlistButton ticker={stock.ticker} />
          </div>

          <PohHoonScore score={score as number} />

          <Tabs defaultValue="overview" className="mt-6">
            <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 h-auto rounded-xl p-1">
              <TabsTrigger value="overview" className="text-sm rounded-lg py-2">ภาพรวม</TabsTrigger>
              <TabsTrigger value="dividends" className="text-sm rounded-lg py-2">ปันผล</TabsTrigger>
              <TabsTrigger value="financials" className="text-sm rounded-lg py-2">การเงิน</TabsTrigger>
              <TabsTrigger value="valuation" className="text-sm rounded-lg py-2">ประเมินมูลค่า</TabsTrigger>
              <TabsTrigger value="comparison" className="text-sm rounded-lg py-2">เปรียบเทียบหุ้น</TabsTrigger>
              <TabsTrigger value="earnings-call" className="text-sm rounded-lg py-2">Earnings Call</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-6">
              <OverviewTab stockData={stock.data} ticker={stock.ticker} />
            </TabsContent>
            <TabsContent value="dividends" className="mt-6">
              <DividendTab stockData={stock.data} />
            </TabsContent>
            <TabsContent value="financials" className="mt-6">
              <FinancialsTab stockData={stock.data} />
            </TabsContent>
            <TabsContent value="valuation" className="mt-6">
              <ValuationTab stockData={stock.data} />
            </TabsContent>
            <TabsContent value="comparison" className="mt-6">
                <Card className="rounded-2xl shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BarChartHorizontal className="text-emerald-700" />
                            เปรียบเทียบกับคู่แข่ง
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-slate-500">ฟีเจอร์นี้กำลังอยู่ในระหว่างการพัฒนา จะพร้อมให้ใช้งานเร็วๆ นี้</p>
                    </CardContent>
                </Card>
            </TabsContent>
             <TabsContent value="earnings-call" className="mt-6">
                <Card className="rounded-2xl shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Phone className="text-emerald-700" />
                            Earnings Call
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-slate-500">ฟีเจอร์นี้กำลังอยู่ในระหว่างการพัฒนา จะพร้อมให้ใช้งานเร็วๆ นี้</p>
                    </CardContent>
                </Card>
            </TabsContent>
          </Tabs>

          <div className="mt-12">
             <h2 className="text-2xl font-semibold text-slate-800 mb-4">ข่าวล่าสุด</h2>
             <NewsFeed ticker={stock.ticker} />
          </div>
        </div>
      </main>
    </div>
  );
}
