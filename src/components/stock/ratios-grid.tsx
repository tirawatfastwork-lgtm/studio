import type { Stock } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

const RatioTile = ({ label, value, growth }: { label: string; value: string | number; growth?: number }) => {
  const hasGrowth = typeof growth === 'number' && !isNaN(growth);
  const isPositive = hasGrowth && growth >= 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        {hasGrowth && (
           isPositive ? <ArrowUp className="h-4 w-4 text-green-500" /> : <ArrowDown className="h-4 w-4 text-red-500" />
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {hasGrowth && (
          <p className="text-xs text-muted-foreground">
            <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
              {growth.toFixed(1)}%
            </span>
            &nbsp; YoY
          </p>
        )}
      </CardContent>
    </Card>
  );
};

type RatiosGridProps = {
  stock: Stock;
};

export function RatiosGrid({ stock }: RatiosGridProps) {
  const ratios = [
    { label: 'P/E Ratio', value: stock.peRatio?.toFixed(2) ?? 'N/A' },
    { label: 'PEG Ratio', value: stock.pegRatio?.toFixed(2) ?? 'N/A' },
    { label: 'P/S Ratio', value: stock.psRatio?.toFixed(2) ?? 'N/A' },
    { label: 'EPS Growth', value: `${stock.epsGrowth?.toFixed(1) ?? 'N/A'}%`, growth: stock.epsGrowth },
    { label: 'Dividend Yield', value: `${stock.dividendYield?.toFixed(2) ?? 'N/A'}%` },
    { label: 'Payout Ratio', value: `${stock.payoutRatio?.toFixed(1) ?? 'N/A'}%` },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {ratios.map((ratio) => (
        <RatioTile key={ratio.label} {...ratio} />
      ))}
    </div>
  );
}
