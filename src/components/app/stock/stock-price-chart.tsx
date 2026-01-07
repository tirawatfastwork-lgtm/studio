'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Loader2 } from 'lucide-react';

type ChartDataPoint = {
  date: string;
  price: number;
};

type StockPriceChartProps = {
  ticker: string;
};

export function StockPriceChart({ ticker }: StockPriceChartProps) {
  const [data, setData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ticker) return;

    const fetchChartData = async () => {
      setLoading(true);
      setError(null);
      setData([]); // Reset data on new fetch
      try {
        const res = await fetch(`/api/stock-candles?ticker=${ticker}`);
        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.error || 'Failed to fetch chart data');
        }
        
        setData(result);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [ticker]);

  const chartConfig = {
    price: {
      label: 'Price',
      color: 'hsl(var(--chart-1))',
    },
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      );
    }

    if (error) {
        return (
          <div className="flex items-center justify-center h-full">
            <Alert variant="destructive" className="max-w-sm">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>เกิดข้อผิดพลาดในการโหลดข้อมูลกราฟ</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        );
    }
    
    if (!data || data.length === 0) {
        return (
             <div className="flex items-center justify-center h-full">
                <Alert className="max-w-sm">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>ไม่พบข้อมูลกราฟ</AlertTitle>
                  <AlertDescription>
                    ไม่สามารถแสดงผลกราฟสำหรับหุ้นตัวนี้ได้ อาจเนื่องจากข้อจำกัดของ API หรือเป็นหุ้นนอกตลาดหลัก
                  </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
      <ChartContainer config={chartConfig} className="w-full h-full">
        <ResponsiveContainer>
          <LineChart
            data={data}
            margin={{
              top: 5,
              right: 20,
              left: -10,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name, props) => (
                    <>
                      {`$${(value as number).toFixed(2)}`}
                      <div className="text-xs text-muted-foreground">{props.payload.date}</div>
                    </>
                  )}
                  label="Price"
                />
              }
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke="var(--color-price)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>
    );
  };

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle>กราฟราคาหุ้น (1 ปี)</CardTitle>
        <CardDescription>แสดงราคาปิดย้อนหลัง 1 ปี</CardDescription>
      </CardHeader>
      <CardContent className="h-96">
        {renderContent()}
      </CardContent>
    </Card>
  );
}
