'use client';

import type { StockData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useMemo, useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { BookOpen } from 'lucide-react';

type FinancialsTabProps = {
  stockData: StockData;
};

type StatementType = 'income' | 'balance' | 'cashflow';
type Period = 'annual' | 'quarterly';

// --- Row Order Definitions ---
const INCOME_METRIC_ORDER: { key: string, label: string, isKeyRow?: boolean }[] = [
  { key: 'Total Revenues', label: 'Total Revenues', isKeyRow: true },
  { key: 'Cost of Sales', label: 'Cost of Sales' },
  { key: 'Gross Profit', label: 'Gross Profit', isKeyRow: true },
  { key: 'Selling, General & Administrative Expenses', label: 'Selling, General & Admin Expenses' },
  { key: 'Research & Development Expenses', label: 'R&D Expenses' },
  { key: 'Operating Profit', label: 'Operating Profit', isKeyRow: true },
  { key: 'Net Interest Income', label: 'Net Interest Income' },
  { key: 'Pre-Tax Income', label: 'Pre-Tax Income' },
  { key: 'Provision for Income Taxes', label: 'Income Taxes' },
  { key: 'Net Income Attributable to Common Shareholders', label: 'Net Income', isKeyRow: true },
  { key: 'Diluted EPS', label: 'Diluted EPS' },
  { key: 'EBITDA', label: 'EBITDA', isKeyRow: true },
];

const BALANCE_METRIC_ORDER: { key: string, label: string, isKeyRow?: boolean }[] = [
    { key: 'Cash And Equivalents', label: 'Cash & Equivalents' },
    { key: 'Total Current Assets', label: 'Total Current Assets', isKeyRow: true },
    { key: 'Property, Plant & Equipment, Net', label: 'Property, Plant & Equipment' },
    { key: 'Total Non-Current Assets', label: 'Total Non-Current Assets', isKeyRow: true },
    { key: 'Total Assets', label: 'Total Assets', isKeyRow: true },
    { key: 'Total Current Liabilities', label: 'Total Current Liabilities', isKeyRow: true },
    { key: 'Total Long-Term Debt', label: 'Total Long-Term Debt' },
    { key: 'Total Non-Current Liabilities', label: 'Total Non-Current Liabilities', isKeyRow: true },
    { key: 'Total Liabilities', label: 'Total Liabilities', isKeyRow: true },
    { key: 'Total Shareholders\' Equity', label: 'Total Shareholders\' Equity', isKeyRow: true },
];

const CASHFLOW_METRIC_ORDER: { key: string, label: string, isKeyRow?: boolean }[] = [
    { key: 'Cash From Operating Activities', label: 'Cash From Operating Activities', isKeyRow: true },
    { key: 'Cash From Investing Activities', label: 'Cash From Investing Activities', isKeyRow: true },
    { key: 'Cash From Financing Activities', label: 'Cash From Financing Activities', isKeyRow: true },
    { key: 'Net Change in Cash', label: 'Net Change in Cash' },
    { key: 'Free Cash Flow', label: 'Free Cash Flow', isKeyRow: true },
];


// --- Helper Functions ---
const MONTH_MAP: { [key: string]: number } = {
  Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
  Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
};

const parseDateKey = (key: string): Date => {
  if (key === 'LTM') return new Date(); // LTM is always newest
  const parts = key.split(" '");
  const month = MONTH_MAP[parts[0]];
  const year = parseInt(parts[1], 10) + 2000;
  return new Date(year, month - 1, 1);
};

const formatNumber = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined || value === "") return '-';
  const num = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
  if (isNaN(num)) return '-';
  if (Math.abs(num) < 100 && Math.abs(num) > 0 && !Number.isInteger(num)) {
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return num.toLocaleString('en-US', { maximumFractionDigits: 0 });
};

// --- Main Component ---
export function FinancialsTab({ stockData }: FinancialsTabProps) {
  const [statementType, setStatementType] = useState<StatementType>('income');
  const [period, setPeriod] = useState<Period>('annual');

  const financialData = useMemo(() => {
    let rawData: StockData['incomestatement_annual'];
    let metricOrder: { key: string, label: string, isKeyRow?: boolean }[];

    // 1. Select Data Source and Metric Order
    switch(statementType) {
        case 'balance':
            rawData = period === 'annual' ? stockData.balancesheet_annual : stockData.balancesheet_quarterly;
            metricOrder = BALANCE_METRIC_ORDER;
            break;
        case 'cashflow':
            rawData = period === 'annual' ? stockData.cashflow_annual : stockData.cashflow_quarterly;
            metricOrder = CASHFLOW_METRIC_ORDER;
            break;
        case 'income':
        default:
            rawData = period === 'annual' ? stockData.incomestatement_annual : stockData.incomestatement_quarterly;
            metricOrder = INCOME_METRIC_ORDER;
            break;
    }

    if (!rawData) return { headers: [], rows: [] };

    // 2. Gather and Sort Headers
    const allDateKeys = new Set<string>();
    metricOrder.forEach(({ key }) => {
      if (rawData && rawData[key]) {
        Object.keys(rawData[key]).forEach(dateKey => allDateKeys.add(dateKey));
      }
    });

    const sortedHeaders = Array.from(allDateKeys).sort((a, b) => {
        if (a === 'LTM') return -1;
        if (b === 'LTM') return 1;
        return parseDateKey(b).getTime() - parseDateKey(a).getTime();
    });

    // 3. Structure Rows
    const rows = metricOrder.map(({ key, label, isKeyRow }) => {
      const rowData = rawData ? rawData[key] : undefined;
      return {
        metric: label,
        isKeyRow: !!isKeyRow,
        values: sortedHeaders.map(header => rowData?.[header] ?? null),
      };
    });

    return { headers: sortedHeaders, rows };
  }, [statementType, period, stockData]);

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="text-emerald-700" />
            งบการเงิน
          </CardTitle>
          <CardDescription>แสดงข้อมูลตัวเลขทางการเงิน (หน่วย: ล้าน USD)</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Select value={statementType} onValueChange={(v) => setStatementType(v as StatementType)}>
            <SelectTrigger className="w-[200px] rounded-lg">
              <SelectValue placeholder="เลือกงบการเงิน" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="income">งบกำไรขาดทุน</SelectItem>
              <SelectItem value="balance">งบแสดงฐานะการเงิน</SelectItem>
              <SelectItem value="cashflow">งบกระแสเงินสด</SelectItem>
            </SelectContent>
          </Select>

          <ToggleGroup
            type="single"
            value={period}
            onValueChange={(value) => { if (value) setPeriod(value as Period) }}
            className="rounded-lg border p-1"
          >
            <ToggleGroupItem value="annual" aria-label="Toggle annual">รายปี</ToggleGroupItem>
            <ToggleGroupItem value="quarterly" aria-label="Toggle quarterly">รายไตรมาส</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-x-auto border rounded-lg">
          <Table className="min-w-full">
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead className="sticky left-0 bg-slate-100 font-bold min-w-[240px] z-10">Metric</TableHead>
                {financialData.headers.map(header => (
                  <TableHead key={header} className="text-right font-medium whitespace-nowrap">{header}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {financialData.rows.map(row => (
                <TableRow key={row.metric} className={cn("hover:bg-slate-50", row.isKeyRow && "bg-slate-100/50")}>
                  <TableCell className={cn(
                      "sticky left-0 bg-white font-medium text-slate-800 whitespace-nowrap",
                      row.isKeyRow && "font-bold bg-slate-100/50"
                  )}>
                    {row.metric}
                  </TableCell>
                  {row.values.map((value, index) => (
                    <TableCell key={index} className="text-right font-mono">
                      {formatNumber(value)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {financialData.rows.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <p>ไม่พบข้อมูลสำหรับตัวเลือกที่คุณเลือก</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
