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

export default async function StockDetailPage({ params }: { params: { ticker: string } }) {
  const stock = await getStockData(params.ticker);
  
  if (!stock) {
    notFound();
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
