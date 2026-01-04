
'use client';

import type { StockData } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useMemo, useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { BookOpen, LineChart, PieChart, Star } from 'lucide-react';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';


type FinancialsTabProps = {
  stockData: StockData;
};

type ViewMode = 'statements' | 'revenue' | 'kpis';
type StatementType = 'income' | 'balance' | 'cashflow';
type Period = 'annual' | 'quarterly';
type ChartableMetric = {
    label: string;
    data: { name: string; value: number }[];
};

// --- Row Order Definitions ---
const INCOME_METRIC_ORDER: { key: string, label: string, isKeyRow?: boolean, chartable?: boolean }[] = [
  { key: 'Total Revenues', label: 'Total Revenues', isKeyRow: true, chartable: true },
  { key: 'Cost of Sales', label: 'Cost of Sales', chartable: true },
  { key: 'Gross Profit', label: 'Gross Profit', isKeyRow: true, chartable: true },
  { key: 'Selling, General & Administrative Expenses', label: 'Selling, General & Admin Expenses', chartable: true },
  { key: 'Research & Development Expenses', label: 'R&D Expenses', chartable: true },
  { key: 'Operating Profit', label: 'Operating Profit', isKeyRow: true, chartable: true },
  { key: 'Net Interest Income', label: 'Net Interest Income' },
  { key: 'Pre-Tax Income', label: 'Pre-Tax Income' },
  { key: 'Provision for Income Taxes', label: 'Income Taxes' },
  { key: 'Net Income Attributable to Common Shareholders', label: 'Net Income', isKeyRow: true, chartable: true },
  { key: 'Diluted EPS', label: 'Diluted EPS', chartable: true },
  { key: 'EBITDA', label: 'EBITDA', isKeyRow: true, chartable: true },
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
  if (key === 'LTM') return new Date(9999, 0, 1); // LTM is always newest
  const parts = key.split(" '");
  if (parts.length < 2) return new Date(0);
  const month = MONTH_MAP[parts[0]];
  const year = parseInt(parts[1], 10) + 2000;
  if (isNaN(month) || isNaN(year)) return new Date(0);
  return new Date(year, month - 1, 1);
};

const formatNumber = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined || value === "") return '-';
  const num = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
  if (isNaN(num)) return '-';
  
  // Check if it's a percentage
  if (typeof value === 'string' && value.endsWith('%')) {
    return value;
  }

  // Format as number
  if (Math.abs(num) < 100 && Math.abs(num) > 0 && !Number.isInteger(num)) {
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return num.toLocaleString('en-US', { maximumFractionDigits: 0 });
};

// --- Main Component ---
export function FinancialsTab({ stockData }: FinancialsTabProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('statements');
  const [statementType, setStatementType] = useState<StatementType>('income');
  const [period, setPeriod] = useState<Period>('annual');
  const [selectedChartMetric, setSelectedChartMetric] = useState<ChartableMetric | null>(null);

  const kpisData = useMemo(() => {
    const revenueBreakdown = stockData.kpis?.['Revenue Breakdown'] ?? {};
    const kpis = { ...stockData.kpis };
    delete kpis['Revenue Breakdown'];
    delete kpis['Business Summary']; // Don't show this here

    return {
      revenue: Object.entries(revenueBreakdown).map(([metric, value]) => ({ metric, value: value as string })),
      kpis: Object.entries(kpis).map(([metric, values]) => ({
          metric,
          value: (values as any)['LTM'] ?? 'N/A'
      })),
    };
  }, [stockData.kpis]);


  const financialData = useMemo(() => {
    let rawData: any;
    let metricOrder: { key: string, label: string, isKeyRow?: boolean, chartable?: boolean }[];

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

    const allDateKeys = new Set<string>();
    metricOrder.forEach(({ key }) => {
      if (rawData && rawData[key]) {
        Object.keys(rawData[key]).forEach(dateKey => allDateKeys.add(dateKey));
      }
    });

    const sortedHeaders = Array.from(allDateKeys).sort((a, b) => parseDateKey(b).getTime() - parseDateKey(a).getTime());

    const rows = metricOrder.map(({ key, label, isKeyRow, chartable }) => {
      const rowData = rawData ? rawData[key] : undefined;
      return {
        metric: label,
        isKeyRow: !!isKeyRow,
        chartable: !!chartable,
        values: sortedHeaders.map(header => rowData?.[header] ?? null),
      };
    });

    return { headers: sortedHeaders, rows };
  }, [statementType, period, stockData]);

  const handleRowClick = (row: typeof financialData.rows[0]) => {
    if (!row.chartable) {
        setSelectedChartMetric(null);
        return;
    }

    // If clicking the same metric, toggle it off
    if (selectedChartMetric && selectedChartMetric.label === row.metric) {
        setSelectedChartMetric(null);
        return;
    }

    const chartData = financialData.headers
      .map((header, index) => {
        const value = row.values[index];
        const numValue = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
        return {
          name: header,
          value: numValue ?? 0,
          date: parseDateKey(header)
        };
      })
      .filter(item => item.value !== null && item.name !== 'LTM') // Exclude nulls and LTM
      .sort((a, b) => a.date.getTime() - b.date.getTime()); // Sort oldest to newest for chart

    setSelectedChartMetric({ label: row.metric, data: chartData });
  };
  
  const chartConfig = {
    value: {
      label: selectedChartMetric?.label,
      color: 'hsl(var(--chart-1))',
    },
  };

  const renderContent = () => {
    switch (viewMode) {
      case 'revenue':
        return (
          <div className="w-full overflow-x-auto border rounded-lg">
             <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 hover:bg-slate-50">
                    <TableHead className="font-bold">Revenue Segment</TableHead>
                    <TableHead className="text-right font-bold">Percentage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {kpisData.revenue.map(row => (
                    <TableRow key={row.metric}>
                      <TableCell className="font-medium">{row.metric}</TableCell>
                      <TableCell className="text-right font-semibold">{row.value}</TableCell>
                    </TableRow>
                  ))}
                   {kpisData.revenue.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center text-slate-500 py-8">ไม่พบข้อมูล Revenue Breakdown</TableCell>
                    </TableRow>
                  )}
                </TableBody>
             </Table>
          </div>
        );
      case 'kpis':
        return (
          <div className="w-full overflow-x-auto border rounded-lg">
             <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 hover:bg-slate-50">
                    <TableHead className="font-bold">Key Performance Indicator</TableHead>
                    <TableHead className="text-right font-bold">LTM Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {kpisData.kpis.map(row => (
                    <TableRow key={row.metric}>
                      <TableCell className="font-medium">{row.metric}</TableCell>
                      <TableCell className="text-right font-semibold">{formatNumber(row.value)}</TableCell>
                    </TableRow>
                  ))}
                  {kpisData.kpis.length === 0 && (
                     <TableRow>
                      <TableCell colSpan={2} className="text-center text-slate-500 py-8">ไม่พบข้อมูล KPIs</TableCell>
                    </TableRow>
                  )}
                </TableBody>
             </Table>
          </div>
        );
      case 'statements':
      default:
        return (
          <>
            {selectedChartMetric && (
              <div className="mb-8 p-4 border rounded-xl bg-slate-50">
                <h3 className="mb-4 text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <LineChart className="h-5 w-5 text-emerald-700" />
                  {selectedChartMetric.label} ({period === 'annual' ? 'รายปี' : 'รายไตรมาส'})
                </h3>
                <div className="h-64">
                  <ChartContainer config={chartConfig} className="w-full h-full">
                    <RechartsBarChart 
                      data={selectedChartMetric.data} 
                      margin={{ top: 20, right: 20, left: -10, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis 
                        dataKey="name" 
                        fontSize={12} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <YAxis 
                        fontSize={12} 
                        tickLine={false} 
                        axisLine={false} 
                        tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}
                      />
                      <RechartsTooltip
                        content={<ChartTooltipContent 
                            formatter={(value) => (value as number).toLocaleString('en-US')}
                            indicator="dot"
                        />}
                      />
                      <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} />
                    </RechartsBarChart>
                  </ChartContainer>
                </div>
              </div>
            )}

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
                    <TableRow 
                      key={row.metric} 
                      className={cn(
                        "hover:bg-slate-50",
                        row.isKeyRow && "bg-slate-100/50",
                        row.chartable && "cursor-pointer hover:bg-emerald-50/50",
                        selectedChartMetric?.label === row.metric && "bg-emerald-100 hover:bg-emerald-100/80"
                        )}
                      onClick={() => handleRowClick(row)}
                    >
                      <TableCell className={cn(
                          "sticky left-0 bg-white font-medium text-slate-800 whitespace-nowrap",
                          row.isKeyRow && "font-bold",
                          row.chartable ? "group-hover:bg-emerald-50/50" : "",
                          selectedChartMetric?.label === row.metric ? "bg-emerald-100" : row.isKeyRow ? "bg-slate-100/50" : "bg-white",
                      )}>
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
            {financialData.rows.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <p>ไม่พบข้อมูลสำหรับตัวเลือกที่คุณเลือก</p>
              </div>
            )}
          </>
        );
    }
  };


  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
             <div>
                <CardTitle className="flex items-center gap-2">
                    <BookOpen className="text-emerald-700" />
                    ข้อมูลทางการเงิน
                </CardTitle>
                <CardDescription>แสดงข้อมูลตัวเลขทางการเงิน (หน่วย: ล้าน USD)</CardDescription>
             </div>
             <ToggleGroup
                type="single"
                value={viewMode}
                onValueChange={(v) => { if(v) setViewMode(v as ViewMode); }}
                className="rounded-lg border p-1 bg-slate-100"
                >
                <ToggleGroupItem value="statements" className="data-[state=on]:bg-emerald-700 data-[state=on]:text-white rounded-md px-3">งบการเงิน</ToggleGroupItem>
                <ToggleGroupItem value="revenue" className="data-[state=on]:bg-emerald-700 data-[state=on]:text-white rounded-md px-3">Revenue Breakdown</ToggleGroupItem>
                <ToggleGroupItem value="kpis" className="data-[state=on]:bg-emerald-700 data-[state=on]:text-white rounded-md px-3">Key Indicators</ToggleGroupItem>
             </ToggleGroup>
        </div>

        {viewMode === 'statements' && (
          <div className="flex items-center gap-2 mt-4">
            <Select value={statementType} onValueChange={(v) => { setStatementType(v as StatementType); setSelectedChartMetric(null); }}>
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
              onValueChange={(value) => { if (value) {setPeriod(value as Period); setSelectedChartMetric(null);} }}
              className="rounded-lg border p-1 bg-slate-100"
            >
              <ToggleGroupItem value="annual" aria-label="Toggle annual" className="data-[state=on]:bg-emerald-700 data-[state=on]:text-white rounded-md">รายปี</ToggleGroupItem>
              <ToggleGroupItem value="quarterly" aria-label="Toggle quarterly" className="data-[state=on]:bg-emerald-700 data-[state=on]:text-white rounded-md">รายไตรมาส</ToggleGroupItem>
            </ToggleGroup>
          </div>
        )}
      </CardHeader>
      <CardContent>
        {renderContent()}
      </CardContent>
    </Card>
  );
}

