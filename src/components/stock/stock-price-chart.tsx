'use client';

import { TrendingUp } from 'lucide-react';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Stock } from '@/lib/types';
import { useMemo, useState } from 'react';

type StockPriceChartProps = {
  stock: Stock;
};

const chartConfig = {
  price: {
    label: 'Price',
    color: 'hsl(var(--chart-1))',
  },
};

export function StockPriceChart({ stock }: StockPriceChartProps) {
  const [timeRange, setTimeRange] = useState('1Y');

  const chartData = useMemo(() => {
    const allData = stock.priceHistory.map(item => ({...item, price: Number(item.price)}));
    const now = new Date();
    
    let fromDate = new Date();
    switch (timeRange) {
        case '1W':
            fromDate.setDate(now.getDate() - 7);
            break;
        case '1M':
            fromDate.setMonth(now.getMonth() - 1);
            break;
        case 'YTD':
            fromDate = new Date(now.getFullYear(), 0, 1);
            break;
        case '1Y':
            fromDate.setFullYear(now.getFullYear() - 1);
            break;
        case '5Y':
             fromDate.setFullYear(now.getFullYear() - 5);
            break;
        default:
            fromDate.setFullYear(now.getFullYear() - 1);
    }
    return allData.filter(item => new Date(item.date) >= fromDate);

  }, [stock.priceHistory, timeRange]);

  if (!chartData || chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">กราฟราคาหุ้น</CardTitle>
        </CardHeader>
        <CardContent className="flex h-[300px] items-center justify-center">
            <p className="text-muted-foreground">ไม่มีข้อมูลราคาสำหรับแสดงผล</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="font-headline">กราฟราคาหุ้น</CardTitle>
          <CardDescription>แสดงการเคลื่อนไหวของราคาในช่วงเวลาที่เลือก</CardDescription>
        </div>
        <ToggleGroup type="single" defaultValue={timeRange} onValueChange={setTimeRange} size="sm">
            <ToggleGroupItem value="1W">1W</ToggleGroupItem>
            <ToggleGroupItem value="1M">1M</ToggleGroupItem>
            <ToggleGroupItem value="YTD">YTD</ToggleGroupItem>
            <ToggleGroupItem value="1Y">1Y</ToggleGroupItem>
            <ToggleGroupItem value="5Y">5Y</ToggleGroupItem>
        </ToggleGroup>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
              top: 5,
              bottom: 5,
            }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
            />
             <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              domain={['dataMin - (dataMin * 0.1)', 'dataMax + (dataMax * 0.1)']}
              tickFormatter={(value) => `$${Number(value).toFixed(0)}`}
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={<ChartTooltipContent 
                formatter={(value) => (`$${Number(value).toFixed(2)}`, null)}
                labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', {day: 'numeric', month: 'short', year: 'numeric' })}
              />}
            />
            <Line
              dataKey="price"
              name="Price"
              type="monotone"
              stroke="var(--color-price)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
