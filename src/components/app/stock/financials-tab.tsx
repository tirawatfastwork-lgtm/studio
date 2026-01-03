'use client';

import type { StockData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { TrendingUp, Scale, Banknote } from 'lucide-react';

type FinancialsTabProps = {
  stockData: StockData;
};

const financialMetricsConfig = {
  incomeStatement: {
    title: 'งบกำไรขาดทุน',
    icon: <TrendingUp className="mr-2 h-5 w-5 text-emerald-600" />,
    metrics: [
      { key: 'Total Revenues', label: 'รายได้รวม' },
      { key: 'Cost of Sales', label: 'ต้นทุนการขาย' },
      { key: 'Gross Profit', label: 'กำไรขั้นต้น' },
      { key: 'Selling, General & Administrative Expenses', label: 'ค่าใช้จ่ายในการขายและบริหาร' },
      { key: 'Research & Development Expenses', label: 'ค่าใช้จ่ายวิจัยและพัฒนา' },
      { key: 'Operating Profit', label: 'กำไรจากการดำเนินงาน' },
      { key: 'Net Income Attributable to Common Shareholders', label: 'กำไรสุทธิ' },
      { key: 'Diluted EPS', label: 'EPS' },
      { key: 'EBITDA', label: 'EBITDA' },
    ]
  },
  balanceSheet: {
    title: 'งบดุล',
    icon: <Scale className="mr-2 h-5 w-5 text-sky-600" />,
    metrics: [
        // Example, can be extended
        { key: 'Total Assets', label: 'สินทรัพย์รวม' },
        { key: 'Total Liabilities', label: 'หนี้สินรวม' },
        { key: 'Total Equity', label: 'ส่วนของผู้ถือหุ้นรวม' },
    ]
  },
  cashFlow: {
    title: 'งบกระแสเงินสด',
    icon: <Banknote className="mr-2 h-5 w-5 text-amber-600" />,
    metrics: [
        // Example, can be extended
        { key: 'Cash Flow from Operations', label: 'กระแสเงินสดจากการดำเนินงาน' },
        { key: 'Cash Flow from Investing', label: 'กระแสเงินสดจากการลงทุน' },
        { key: 'Cash Flow from Financing', label: 'กระแสเงินสดจากการจัดหาเงิน' },
    ]
  }
};


const parseAndSortData = (data: { [key: string]: string | number } | undefined, metricKey: string) => {
    if (!data || !data[metricKey]) return [];
    
    const metricData = data[metricKey];
    if (typeof metricData !== 'object' || metricData === null) return [];

    const dataPoints = Object.entries(metricData).map(([key, value]) => {
        if (typeof value !== 'number' && typeof value !== 'string') return null;
        const numericValue = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
        if (key.toLowerCase().includes('ttm')) return null;

        return {
            label: key,
            value: isNaN(numericValue) ? 0 : numericValue,
        };
    }).filter(Boolean) as { label: string, value: number }[];

    // Very simple sort: assumes 'YY' is at the end and 'MMM' or 'Q' is at start
    return dataPoints.sort((a, b) => {
        const yearA = parseInt(a.label.slice(-2), 10);
        const yearB = parseInt(b.label.slice(-2), 10);
        if (yearA !== yearB) return yearA - yearB;
        // If years are same, try to sort by quarter/month if possible
        return a.label.localeCompare(b.label);
    });
};


export function FinancialsTab({ stockData }: FinancialsTabProps) {
  const [period, setPeriod] = useState<'quarterly' | 'annual'>('quarterly');
  const [selectedMetric, setSelectedMetric] = useState<{key: string, label: string} | null>(null);

  const chartData = useMemo(() => {
    if (!selectedMetric) return [];

    const dataMap = {
        quarterly: {
            income: stockData.incomestatement_quarterly,
            balance: stockData.balancesheet_quarterly,
            cashflow: stockData.cashflow_quarterly,
        },
        annual: {
            income: stockData.incomestatement_annual,
            balance: stockData.balancesheet_annual,
            cashflow: stockData.cashflow_annual,
        }
    };

    const sourceData = 
        financialMetricsConfig.incomeStatement.metrics.some(m => m.key === selectedMetric.key) ? dataMap[period].income :
        financialMetricsConfig.balanceSheet.metrics.some(m => m.key === selectedMetric.key) ? dataMap[period].balance :
        dataMap[period].cashflow;


    return parseAndSortData(sourceData as any, selectedMetric.key);
  }, [stockData, period, selectedMetric]);
  
  const chartConfig = {
    value: {
      label: selectedMetric?.label || 'Value',
      color: 'hsl(var(--chart-1))',
    },
  };
  
  return (
    <div className="space-y-6">
        <Card className="rounded-2xl shadow-sm">
            <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                <CardTitle>งบการเงิน</CardTitle>
                <CardDescription>
                    เลือกข้อมูลที่ต้องการเพื่อแสดงผลกราฟ (ข้อมูลจาก Firestore Database)
                </CardDescription>
                </div>
                <ToggleGroup 
                    type="single" 
                    value={period} 
                    onValueChange={(value) => { if(value) setPeriod(value as 'quarterly' | 'annual')}} 
                    className="rounded-lg border p-1"
                >
                <ToggleGroupItem value="quarterly" aria-label="Toggle quarterly">รายไตรมาส</ToggleGroupItem>
                <ToggleGroupItem value="annual" aria-label="Toggle annual">รายปี</ToggleGroupItem>
                </ToggleGroup>
            </CardHeader>
            <CardContent className="space-y-6">
                {Object.values(financialMetricsConfig).map((group) => (
                    <div key={group.title}>
                        <h3 className="text-lg font-semibold mb-3 flex items-center">{group.icon} {group.title}</h3>
                        <div className="flex flex-wrap gap-2">
                        {group.metrics.map(metric => (
                            <Button
                                key={metric.key}
                                variant={selectedMetric?.key === metric.key ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setSelectedMetric(metric)}
                                className="rounded-full"
                            >
                                {metric.label}
                            </Button>
                        ))}
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>

        {selectedMetric && (
            <Card className="rounded-2xl shadow-sm">
                <CardHeader>
                    <CardTitle>{selectedMetric.label} ({period === 'annual' ? 'รายปี' : 'รายไตรมาส'})</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-[400px]">
                    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                        <ResponsiveContainer>
                            <BarChart accessibilityLayer data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis 
                                dataKey="label" 
                                fontSize={12} 
                                tickLine={false} 
                                axisLine={false} 
                                angle={-45}
                                textAnchor="end"
                                height={60}
                            />
                            <YAxis
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}
                            />
                            <ChartTooltip
                                content={<ChartTooltipContent 
                                    formatter={(value) => (value as number).toLocaleString('en-US')}
                                />}
                            />
                            <Bar 
                                dataKey="value" 
                                name={selectedMetric.label} 
                                fill="var(--color-value)" 
                                radius={[4, 4, 0, 0]} 
                            />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                    </div>
                </CardContent>
            </Card>
        )}
    </div>
  );
}
