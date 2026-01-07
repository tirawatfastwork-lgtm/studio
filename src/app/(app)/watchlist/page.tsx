
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { WatchlistItem as WatchlistDoc } from '@/lib/types';
import { AppHeader } from '@/components/app/app-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { List, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

type WatchlistItem = {
  ticker: string;
  companyName: string;
  price: number;
  change: number;
  changePercent: number;
  pe: number | null;
  evSales: number | null;
  evEbitda: number | null;
  dividendYield: number | null;
  isLoading: boolean;
};

export default function WatchlistPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const watchlistColRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return collection(firestore, 'users', user.uid, 'watchlists');
  }, [firestore, user?.uid]);

  const { data: watchlistDocs, isLoading: isWatchlistLoading } = useCollection<WatchlistDoc>(watchlistColRef);

  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const fetchWatchlistData = useCallback(async (tickers: string[]) => {
    if (tickers.length === 0) {
      setWatchlistItems([]);
      setIsDataLoading(false);
      return;
    }
    
    setIsDataLoading(true);
    // Set initial loading state for UI feedback
    setWatchlistItems(tickers.map(ticker => ({ ticker, companyName: 'Loading...', price: 0, change: 0, changePercent: 0, pe: null, evSales: null, evEbitda: null, dividendYield: null, isLoading: true })));

    try {
      const res = await fetch('/api/batch-stock-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tickers }),
      });

      if (!res.ok) {
        throw new Error('Failed to fetch batch stock data');
      }

      const data: WatchlistItem[] = await res.json();
      
      // The API returns the full data, so we can just set it.
      // We should map it to ensure the order is correct or handle cases where some tickers might fail.
      const dataMap = new Map(data.map(item => [item.ticker, item]));
      const enrichedData = tickers.map(ticker => {
          const itemData = dataMap.get(ticker);
          return itemData || {
                ticker,
                companyName: 'Error loading data',
                price: 0, change: 0, changePercent: 0, pe: null, evSales: null, evEbitda: null, dividendYield: null,
                isLoading: false,
          };
      });

      setWatchlistItems(enrichedData);

    } catch (error) {
      console.error('Error fetching batch watchlist data:', error);
      // Set all items to an error state
      setWatchlistItems(tickers.map(ticker => ({
        ticker,
        companyName: 'Error loading data',
        price: 0, change: 0, changePercent: 0, pe: null, evSales: null, evEbitda: null, dividendYield: null,
        isLoading: false,
      })));
    } finally {
      setIsDataLoading(false);
    }
  }, []);
  
  useEffect(() => {
    const allTickers = watchlistDocs?.map(doc => doc.name) ?? [];
    if (allTickers.length > 0) {
      fetchWatchlistData(allTickers);
    } else if (!isWatchlistLoading) { // Only set to empty if not loading
      setWatchlistItems([]);
      setIsDataLoading(false);
    }
  }, [watchlistDocs, isWatchlistLoading, fetchWatchlistData]);
  
  const isLoading = isUserLoading || isWatchlistLoading || isDataLoading;

  return (
    <div className="w-full">
      <AppHeader title="หุ้นที่ติดตาม" />
      <div className="p-4 md:p-6 lg:p-8">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>My Watchlist</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && watchlistItems.length === 0 ? ( // Show main spinner only on initial load
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
              </div>
            ) : watchlistItems.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>หุ้น</TableHead>
                    <TableHead>ราคาล่าสุด</TableHead>
                    <TableHead>P/E</TableHead>
                    <TableHead>EV/Sales</TableHead>
                    <TableHead>EV/EBITDA</TableHead>
                    <TableHead>Yield (%)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {watchlistItems.map((item) => {
                    const isPositive = item.changePercent >= 0;
                    return (
                        <TableRow key={item.ticker} className="cursor-pointer" onClick={() => router.push(`/stock/${item.ticker}`)}>
                        <TableCell>
                          <div className="font-bold">{item.ticker}</div>
                          <div className="text-xs text-slate-500">{item.companyName}</div>
                        </TableCell>
                        <TableCell>
                            {item.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 
                            (
                                <>
                                    <div className="font-semibold">{item.price.toFixed(2)}</div>
                                    <Badge variant={isPositive ? 'default' : 'destructive'} className={cn(
                                        "mt-1 text-xs",
                                        isPositive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                    )}>
                                        {isPositive ? '+' : ''}{item.change.toFixed(2)} ({isPositive ? '+' : ''}{item.changePercent.toFixed(2)}%)
                                    </Badge>
                                </>
                            )}
                        </TableCell>
                        <TableCell>{item.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : item.pe?.toFixed(2) ?? 'N/A'}</TableCell>
                        <TableCell>{item.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : item.evSales?.toFixed(2) ?? 'N/A'}</TableCell>
                        <TableCell>{item.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : item.evEbitda?.toFixed(2) ?? 'N/A'}</TableCell>
                        <TableCell>{item.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : item.dividendYield?.toFixed(2) ?? 'N/A'}</TableCell>
                      </TableRow>
                    )
                    })}
                </TableBody>
              </Table>
            ) : (
                <Alert className="bg-slate-50 border-dashed">
                    <List className="h-4 w-4" />
                    <AlertTitle>รายการติดตามของคุณว่างอยู่</AlertTitle>
                    <AlertDescription>
                        คุณยังไม่ได้เพิ่มหุ้นในรายการติดตาม เริ่มต้นโดยการค้นหาหุ้นและกดปุ่ม "เพิ่มในรายการติดตาม"
                    </AlertDescription>
                </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
