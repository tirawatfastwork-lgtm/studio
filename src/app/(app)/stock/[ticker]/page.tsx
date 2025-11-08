import { notFound } from 'next/navigation';
import { getStockData } from '@/lib/mock-data';
import { getStockNews } from '@/lib/actions';
import { AppHeader } from '@/components/app-header';
import { StockHeaderSummary } from '@/components/stock/stock-header-summary';
import { RatiosGrid } from '@/components/stock/ratios-grid';
import { StockPriceChart } from '@/components/stock/stock-price-chart';
import { StockDataTabs } from '@/components/stock/stock-data-tabs';
import { ActionsSidebar } from '@/components/stock/actions-sidebar';
import type { NewsArticle } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export default async function StockDetailPage({ params }: { params: { ticker: string } }) {
  const stock = await getStockData(params.ticker);
  
  if (!stock) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <AppHeader title="ไม่พบข้อมูล" />
        <main className="flex-1 p-4 md:p-8">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>เกิดข้อผิดพลาด</AlertTitle>
              <AlertDescription>
                ไม่สามารถโหลดข้อมูลสำหรับสัญลักษณ์หุ้น "{params.ticker}" ได้ อาจเป็นเพราะสัญลักษณ์ไม่ถูกต้อง, API Key ของ Alpha Vantage ไม่ได้ตั้งค่า, หรืออาจใช้งานเกินขีดจำกัดการเรียก API โปรดตรวจสอบและลองอีกครั้ง
              </AlertDescription>
            </Alert>
        </main>
      </div>
    )
  }

  const newsResult = await getStockNews(stock.companyName);
  const news: NewsArticle[] = newsResult.success ? (newsResult.articles || []) : [];


  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader title={`${stock.ticker} Analysis`} />
      <main className="flex-1 p-4 md:p-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <StockHeaderSummary stock={stock} />
            <RatiosGrid stock={stock} />
            <StockPriceChart stock={stock} />
            <StockDataTabs stock={stock} news={news} newsError={newsResult.error} />
          </div>
          <div className="lg:col-span-1">
            <ActionsSidebar stock={stock} />
          </div>
        </div>
      </main>
    </div>
  );
}
