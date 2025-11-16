'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { seedStockData } from '@/lib/actions';
import { Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

// Define the lists of stocks for each day
const stockLists: Record<string, string[]> = {
  day1: ['NVDA', 'AAPL', 'MSFT', 'AMZN'],
  day2: ['META', 'GOOGL', 'TSLA', 'PLTR'],
  // You can add more days here
  // day3: ['TICKER1', 'TICKER2', 'TICKER3', 'TICKER4'],
};

type SeedStatus = 'idle' | 'loading' | 'success' | 'error';

export default function SeedPage() {
  const [statuses, setStatuses] = useState<Record<string, SeedStatus>>({});
  const { toast } = useToast();

  const handleSeeding = async (ticker: string) => {
    setStatuses(prev => ({ ...prev, [ticker]: 'loading' }));
    toast({
      title: `กำลังเริ่มดึงข้อมูลสำหรับ ${ticker}...`,
      description: `กระบวนการนี้อาจใช้เวลาประมาณ 1-2 นาที กรุณาอย่าปิดหน้านี้`,
    });

    const result = await seedStockData(ticker);

    if (result.success) {
      setStatuses(prev => ({ ...prev, [ticker]: 'success' }));
      toast({
        title: `ดึงข้อมูล ${ticker} สำเร็จ!`,
        description: `ข้อมูลสำหรับ ${ticker} ได้ถูกบันทึกลงในฐานข้อมูลเรียบร้อยแล้ว`,
      });
    } else {
      setStatuses(prev => ({ ...prev, [ticker]: 'error' }));
      toast({
        variant: 'destructive',
        title: `เกิดข้อผิดพลาดในการดึงข้อมูล ${ticker}`,
        description: result.error || 'มีข้อผิดพลาดที่ไม่คาดคิดเกิดขึ้น โปรดดูที่คอนโซลของเซิร์ฟเวอร์',
      });
    }
  };

  const isAnyLoading = Object.values(statuses).some(s => s === 'loading');

  const StatusIcon = ({ status }: { status: SeedStatus }) => {
    switch (status) {
      case 'loading':
        return <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle>เครื่องมือดึงข้อมูลหุ้น (Data Seeding)</CardTitle>
          <CardDescription>
            ใช้หน้านี้เพื่อดึงข้อมูลหุ้นจาก Alpha Vantage และบันทึกลงในฐานข้อมูล Firestore
            <br />
            <strong className="text-destructive">สำคัญ:</strong> กรุณาดึงข้อมูลทีละตัว และรอให้การทำงานปัจจุบันเสร็จสิ้นก่อนเริ่มตัวถัดไป เพื่อหลีกเลี่ยงข้อจำกัดของ API
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          {Object.entries(stockLists).map(([day, tickers]) => (
            <div key={day}>
              <h3 className="mb-3 text-lg font-semibold">ชุดข้อมูลวันที่ {day.replace('day', '')}</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {tickers.map(ticker => (
                  <Card key={ticker}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-xl font-bold">{ticker}</CardTitle>
                      <StatusIcon status={statuses[ticker] || 'idle'} />
                    </CardHeader>
                    <CardContent>
                      <Button
                        onClick={() => handleSeeding(ticker)}
                        disabled={isAnyLoading}
                        className="w-full"
                        variant={statuses[ticker] === 'success' ? 'secondary' : 'default'}
                      >
                        {statuses[ticker] === 'loading' ? 'กำลังดึง...' : 
                         statuses[ticker] === 'success' ? 'ดึงข้อมูลแล้ว' : 'เริ่มดึงข้อมูล'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
