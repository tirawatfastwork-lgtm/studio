import { AddToWatchlistButton } from './add-to-watchlist-button';
import { ValuationTool } from '@/components/valuation-tool';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Stock } from '@/lib/types';

export function ActionsSidebar({ stock }: { stock: Stock }) {
  return (
    <div className="sticky top-20 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">เครื่องมือ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AddToWatchlistButton ticker={stock.ticker} />
          <ValuationTool />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-base">ข้อมูลสำคัญ</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
            <div className="flex justify-between">
                <span className="text-muted-foreground">Market Cap</span>
                <span>${(stock.marketCap / 1_000_000_000_000).toFixed(2)}T</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">P/E Ratio</span>
                <span>{stock.peRatio ?? 'N/A'}</span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">Dividend Yield</span>
                <span>{stock.dividendYield.toFixed(2)}%</span>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
