
import { notFound } from 'next/navigation';
import { getStockNews } from '@/lib/actions';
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
import { getStockFromSheet } from '@/lib/google-sheets';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

async function getStock(ticker: string): Promise<Stock | null> {
    try {
        const stockData = await getStockFromSheet(ticker);
        return stockData;
    } catch (error) {
        console.error(`Failed to get data for ${ticker}:`, error);
        return null;
    }
}


export default async function StockDetailPage({ params }: { params: { ticker: string } }) {
  const stock = await getStock(params.ticker);
  
  if (!stock) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <AppHeader title="ไม่พบข้อมูล" />
        <main className="flex flex-1 flex-col items-center justify-center p-4 text-center md:p-8">
            <Alert variant="destructive" className="max-w-lg">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>เกิดข้อผิดพลาด</AlertTitle>
              <AlertDescription>
                ไม่สามารถโหลดข้อมูลสำหรับสัญลักษณ์หุ้น "{params.ticker.toUpperCase()}" ได้ อาจเป็นเพราะสัญลักษณ์ไม่ถูกต้อง, หรือยังไม่มีข้อมูลสำหรับหุ้นตัวนี้ใน Google Sheet ของคุณ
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

  const newsResult = await getStockNews(stock.companyName, stock.ticker);
  const news: NewsArticle[] = newsResult.success ? (newsResult.articles || []) : [];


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
            <StockDataTabs stock={stock} news={news} newsError={newsResult.error} />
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
