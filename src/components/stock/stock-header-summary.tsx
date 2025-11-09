import { cn } from '@/lib/utils';
import type { Stock } from '@/lib/types';
import { AddToWatchlistButton } from './add-to-watchlist-button';

type StockHeaderSummaryProps = {
  stock: Stock;
};

export function StockHeaderSummary({ stock }: StockHeaderSummaryProps) {
  const isPositive = stock.changePercent >= 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                  <h1 className="text-3xl font-bold font-headline">{stock.ticker}</h1>
                  <p className="text-muted-foreground">{stock.companyName}</p>
              </div>
              <div className="flex items-baseline gap-4">
                  <p className="text-4xl font-bold">${stock.price.toFixed(2)}</p>
                  <p className={cn('text-xl font-semibold', isPositive ? 'text-green-600 dark:text-green-500' : 'text-red-600 dark:text-red-500')}>
                  {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </p>
              </div>
          </div>
          <div className="w-48">
            <AddToWatchlistButton ticker={stock.ticker} />
          </div>
      </div>
    </div>
  );
}
