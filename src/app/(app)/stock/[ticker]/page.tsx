'use client';

import { useParams } from 'next/navigation';
import { useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { useEffect, useState, useMemo } from 'react';

import { AppHeader } from '@/components/app-header';
import { StockHeaderSummary } from '@/components/stock/stock-header-summary';
import { RatiosGrid } from '@/components/stock/ratios-grid';
import { StockPriceChart } from '@/components/stock/stock-price-chart';
import { StockDataTabs } from '@/components/stock/stock-data-tabs';
import { ActionsSidebar } from '@/components/stock/actions-sidebar';
import type { NewsArticle, Stock } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, ChevronLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getStockNews, getAndCacheStockData } from '@/lib/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const StockDetailPageSkeleton = () => (
  <div className="flex min-h-screen w-full flex-col">
    <AppHeader title="กำลังโหลด..." />
    <main className="flex-1 p-4 md:p-8">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* StockHeaderSummary Skeleton */}
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  <Skeleton className="h-9 w-24" />
                  <Skeleton className="h-6 w-40" />
                </div>
                <div className="flex items-baseline gap-4">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="h-8 w-20" />
                </div>
              </div>
              <div className="w-48">
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          </div>
          {/* RatiosGrid Skeleton */}
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {Array.from({ length: 7 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-2/3" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-6 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
           {/* Tabs Skeleton */}
          <Card>
            <CardHeader>
                <Skeleton className="h-10 w-full" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-96 w-full" />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-1/3" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-11 w-full" />
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
               <Skeleton className="h-5 w-1/4" />
            </CardHeader>
            <CardContent className="space-y-2">
               <Skeleton className="h-4 w-full" />
               <Skeleton className="h-4 w-full" />
               <Skeleton className="h-4 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  </div>
);


export default function StockDetailPage() {
  const params = useParams();
  const ticker = params.ticker as string;
  const firestore = useFirestore();
  
  const stockRef = useMemo(() => {
    if (!firestore || !ticker) return null;
    return doc(firestore, 'stocks', ticker.toUpperCase());
  }, [firestore, ticker]);

  const { data: stock, loading: stockLoading, error: stockError } = useDoc<Stock>(stockRef, { deps: [stockRef] });
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (!stockLoading && !stock && ticker && firestore && !isFetching) {
      setIsFetching(true);
      const fetchData = async () => {
        const stockData = await getAndCacheStockData(ticker.toUpperCase());
        if (stockData) {
          const newStockRef = doc(firestore, 'stocks', ticker.toUpperCase());
           setDoc(newStockRef, stockData).catch(async (serverError) => {
              const permissionError = new FirestorePermissionError({
                path: newStockRef.path,
                operation: 'create',
                requestResourceData: stockData
              });
              errorEmitter.emit('permission-error', permissionError);
           });
          // The useDoc hook will automatically pick up the new data
        } else {
          // Handle case where stock data couldn't be fetched
          console.error("Could not fetch stock data for", ticker);
        }
        setIsFetching(false);
      };
      fetchData();
    }
  }, [stockLoading, stock, ticker, firestore, isFetching]);

  const [news, setNews] = useState<NewsArticle[]>([]);
  const [newsError, setNewsError] = useState<string | undefined>(undefined);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    if (stock) {
      setNewsLoading(true);
      const fetchNews = async () => {
        const newsResult = await getStockNews(stock.companyName, stock.ticker);
        if (newsResult.success) {
          setNews(newsResult.articles || []);
        } else {
          setNewsError(newsResult.error);
        }
        setNewsLoading(false);
      };
      fetchNews();
    }
  }, [stock]);

  if (stockLoading || isFetching) {
    return <StockDetailPageSkeleton />;
  }

  if (stockError || (!stock && !isFetching)) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <AppHeader title="ไม่พบข้อมูล" />
        <main className="flex flex-1 flex-col items-center justify-center p-4 text-center md:p-8">
            <Alert variant="destructive" className="max-w-lg">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>เกิดข้อผิดพลาด</AlertTitle>
              <AlertDescription>
                {stockError ? `เกิดข้อผิดพลาดในการดึงข้อมูล: ${stockError.message}` : `ไม่พบข้อมูลสำหรับสัญลักษณ์หุ้น "${ticker.toUpperCase()}" หรืออาจเกิดข้อผิดพลาดในการเชื่อมต่อกับ API`}
              </AlertDescription>
            </Alert>
             <Button variant="outline" asChild className="mt-4">
                <Link href="/dashboard">
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    กลับไปที่แดชบอร์ด
                </Link>
            </Button>
        </main>
      </div>
    )
  }

  if (!stock) {
      return <StockDetailPageSkeleton />;
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader title={`${stock.ticker} Analysis`} />
      <main className="flex-1 p-4 md:p-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <StockHeaderSummary stock={stock} />
            <Card>
              <CardHeader>
                <CardTitle>สรุปบริษัท</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{stock.businessSummary}</p>
              </CardContent>
            </Card>
            <RatiosGrid stock={stock} />
            <StockDataTabs stock={stock} news={news} newsError={newsError} newsLoading={newsLoading} />
            <StockPriceChart stock={stock} />
          </div>
          <div className="lg:col-span-1">
            <ActionsSidebar stock={stock} />
          </div>
        </div>
      </main>
    </div>
  );
}
