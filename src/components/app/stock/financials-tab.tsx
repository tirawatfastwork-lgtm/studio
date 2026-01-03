'use client';

import type { StockData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useMemo, useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { TrendingUp } from 'lucide-react';

type FinancialsTabProps = {
  stockData: StockData;
};

// Define the exact order of rows
const METRIC_ORDER: { key: string, label: string }[] = [
  { key: 'Total Revenues', label: 'Total Revenues' },
  { key: 'Cost of Sales', label: 'Cost of Sales' },
  { key: 'Gross Profit', label: 'Gross Profit' },
  { key: 'Selling, General & Administrative Expenses', label: 'Selling, General & Admin Expenses' },
  { key: 'Research & Development Expenses', label: 'R&D Expenses' },
  { key: 'Operating Profit', label: 'Operating Profit' },
  { key: 'Net Income Attributable to Common Shareholders', label: 'Net Income' },
  { key: 'EBITDA', label: 'EBITDA' },
  { key: 'Diluted EPS', label: 'Diluted EPS' },
];

const MONTH_MAP: { [key: string]: number } = {
  Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
  Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
};

// Function to parse date keys like "Jan '25" into Date objects for sorting
const parseDateKey = (key: string): Date => {
  const parts = key.split(" '");
  const month = MONTH_MAP[parts[0]];
  const year = parseInt(parts[1], 10) + 2000;
  return new Date(year, month - 1, 1);
};

// Number formatting helper
const formatNumber = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  const num = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
  if (isNaN(num)) return '-';
  // For EPS, show more precision
  if (Math.abs(num) < 100 && Math.abs(num) > 0) {
     return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return num.toLocaleString('en-US', { maximumFractionDigits: 0 });
};

export function FinancialsTab({ stockData }: FinancialsTabProps) {
  const [period, setPeriod] = useState<'annual' | 'quarterly'>('annual');

  const financialData = useMemo(() => {
    const rawData = period === 'annual'
      ? stockData.incomestatement_annual
      : stockData.incomestatement_quarterly;

    if (!rawData) return { headers: [], rows: [] };
    
    // Get all unique date keys across all metrics
    const allDateKeys = new Set<string>();
    METRIC_ORDER.forEach(({ key }) => {
        if(rawData[key]) {
            Object.keys(rawData[key]).forEach(dateKey => {
                if (dateKey !== 'LTM') { // Exclude LTM
                    allDateKeys.add(dateKey);
                }
            });
        }
    });

    // Sort headers chronologically, newest to oldest
    const sortedHeaders = Array.from(allDateKeys)
      .sort((a, b) => parseDateKey(b).getTime() - parseDateKey(a).getTime());

    const rows = METRIC_ORDER.map(({ key, label }) => {
      const rowData = rawData[key];
      return {
        metric: label,
        isEPS: key === 'Diluted EPS',
        values: sortedHeaders.map(header => 
            rowData && rowData[header] !== undefined ? rowData[header] : null
        ),
      };
    });

    return { headers: sortedHeaders, rows };
  }, [period, stockData]);

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="text-emerald-700" />
              งบกำไรขาดทุน
            </CardTitle>
            <CardDescription>
              แสดงข้อมูลตัวเลขทางการเงิน (หน่วย: ล้าน USD)
            </CardDescription>
          </div>
          <ToggleGroup
            type="single"
            value={period}
            onValueChange={(value) => { if (value) setPeriod(value as 'annual' | 'quarterly') }}
            className="rounded-lg border p-1"
          >
            <ToggleGroupItem value="annual" aria-label="Toggle annual">รายปี</ToggleGroupItem>
            <ToggleGroupItem value="quarterly" aria-label="Toggle quarterly">รายไตรมาส</ToggleGroupItem>
          </ToggleGroup>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table className="min-w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 bg-slate-50 font-bold min-w-[200px]">Metric</TableHead>
                  {financialData.headers.map(header => (
                    <TableHead key={header} className="text-right font-medium">{header}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {financialData.rows.map(row => (
                  <TableRow key={row.metric} className="hover:bg-slate-100">
                    <TableCell className="sticky left-0 bg-slate-50 font-medium text-slate-800">
                      {row.metric}
                    </TableCell>
                    {row.values.map((value, index) => (
                      <TableCell key={index} className="text-right">
                        {formatNumber(value)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
