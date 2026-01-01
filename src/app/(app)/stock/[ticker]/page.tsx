'use client';

import { useParams } from 'next/navigation';
import { useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo, useState, useEffect } from 'react';
import type { Stock, NewsArticle } from '@/lib/types';
import { getStockNews } from '@/lib/actions';
import { AppHeader } from '@/components/app-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { StockHeaderSummary } from '@/components/stock/stock-header-summary';
import { StockPriceChart } from '@/components/stock/stock-price-chart';
import { RatiosGrid } from '@/components/stock/ratios-grid';
import { ActionsSidebar } from '@/components/stock/actions-sidebar';
import { StockDataTabs } from '@/components/stock/stock-data-tabs';

const StockDetailPageSkeleton = () => (
  <div className="flex min-h-screen w-full flex-col">
    <AppHeader title="กำลังโหลดข้อมูล..." />
    <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
        <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1">
                <Skeleton className="h-24 w-full" />
            </div>
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
        <Skeleton className="h-screen w-full" />
    </main>
  </div>
);

export default function StockDetailPage() {
  const params = useParams();
  const ticker = params.ticker as string;
  const firestore = useFirestore();

  const [news, setNews] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | undefined>(undefined);

  const stockRef = useMemo(() => {
    if (!firestore || !ticker) return null;
    return doc(firestore, 'stocks', ticker.toUpperCase());
  }, [firestore, ticker]);

  const { data: stock, loading: stockLoading, error: stockError } = useDoc<Stock>(stockRef);

  useEffect(() => {
    async function fetchNews() {
        if (!ticker) return;
        setNewsLoading(true);
        setNewsError(undefined);
        const result = await getStockNews(ticker, ticker);
        if (result.success && result.articles) {
            setNews(result.articles);
        } else {
            setNewsError(result.error);
        }
        setNewsLoading(false);
    }
    fetchNews();
  }, [ticker]);

  if (stockLoading) {
    return <StockDetailPageSkeleton />;
  }

  if (stockError) {
    return (
      <div className="flex min-h-screen w-full flex-col">
         <AppHeader title="เกิดข้อผิดพลาด" />
         <main className="flex flex-1 items-center justify-center p-4">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>เกิดข้อผิดพลาดในการดึงข้อมูล</AlertTitle>
                <AlertDescription>
                    {stockError.message}
                </AlertDescription>
            </Alert>
         </main>
      </div>
    );
  }

  if (!stock) {
    return (
       <div className="flex min-h-screen w-full flex-col">
         <AppHeader title="ไม่พบข้อมูล" />
         <main className="flex flex-1 flex-col items-center justify-center gap-4 p-4">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>ไม่พบข้อมูล</AlertTitle>
                <AlertDescription>
                    ไม่พบข้อมูลสำหรับสัญลักษณ์หุ้น &quot;{ticker.toUpperCase()}&quot;.
                </AlertDescription>
            </Alert>
            <Button asChild variant="outline">
                <Link href="/seed">ไปหน้าเพิ่มข้อมูล</Link>
            </Button>
         </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader title={`ข้อมูลหุ้น: ${stock.companyName} (${stock.ticker})`} />
      <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
        <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <StockHeaderSummary stock={stock} />
            <RatiosGrid stock={stock} />
            <StockPriceChart stock={stock} />
            <StockDataTabs stock={stock} news={news} newsError={newsError} newsLoading={newsLoading}/>
        </div>
        <div className="hidden lg:block">
            <ActionsSidebar stock={stock} />
        </div>
      </main>
    </div>
  );
}
