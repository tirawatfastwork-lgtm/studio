'use client';

import { useState, useEffect } from 'react';
import { StockSearch } from '@/components/app/stock-search';
import { cn } from '@/lib/utils';
import { Badge } from '../ui/badge';

type AppHeaderProps = {
  title?: string;
  ticker?: string;
  price?: number;
};

export function AppHeader({ title, ticker, price }: AppHeaderProps) {
  const [change, setChange] = useState<number>(0);
  const [changePercent, setChangePercent] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (ticker) {
      setIsLoading(true);
      fetch(`/api/stock-price?ticker=${ticker}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && typeof data.price === 'number') {
            setChange(data.change ?? 0);
            setChangePercent(data.changePercent ?? 0);
          }
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    } else {
        setIsLoading(false);
    }
  }, [ticker]);
  
  const isPositive = changePercent >= 0;

  return (
    <header className="sticky top-0 z-40 flex h-20 items-center gap-4 border-b bg-slate-50/80 px-4 backdrop-blur-sm sm:px-6 md:px-8">
      <div className="flex-1">
        {ticker && title ? (
             <div className="flex items-baseline gap-3">
                <h1 className="text-2xl md:text-3xl font-bold text-slate-800">{ticker}</h1>
                <p className="text-slate-500 truncate">{title}</p>
             </div>
        ) : (
             <h1 className="text-xl font-semibold md:text-2xl text-slate-800">{title}</h1>
        )}
      </div>

      <div className="flex items-center gap-4">
        {ticker && (
            <div className="text-right">
                <p className="text-2xl md:text-3xl font-bold text-slate-800">
                    {price !== undefined ? `$${price.toFixed(2)}` : <span className="text-slate-400">N/A</span>}
                </p>
                 <Badge variant={isPositive ? 'default' : 'destructive'} className={cn(
                     "mt-1",
                     isPositive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                 )}>
                    {isPositive ? '+' : ''}{change.toFixed(2)} ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
                </Badge>
            </div>
        )}
        <StockSearch />
      </div>
    </header>
  );
}
