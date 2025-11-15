'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { seedStockData } from '@/lib/actions';
import { Loader2 } from 'lucide-react';

// Define the lists of stocks for each day
const stockLists: Record<string, string[]> = {
  day1: ['NVDA', 'AAPL', 'MSFT', 'AMZN'],
  day2: ['META', 'GOOGL', 'TSLA', 'PLTR'],
  // You can add more days here
  // day3: ['TICKER1', 'TICKER2', 'TICKER3', 'TICKER4'],
};


export default function SeedPage() {
  const [loadingSet, setLoadingSet] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSeeding = async (dayKey: string, tickers: string[]) => {
    setLoadingSet(dayKey);
    toast({
      title: `กำลังเริ่มดึงข้อมูล (ชุด ${dayKey.replace('day', '')})...`,
      description: `กำลังดึงข้อมูลสำหรับ: ${tickers.join(', ')}. อาจใช้เวลาหลายนาที กรุณาอย่าปิดหน้านี้`,
    });

    const result = await seedStockData(tickers);

    setLoadingSet(null);
    if (result.success) {
      toast({
        title: `ดึงข้อมูลสำเร็จ! (ชุด ${dayKey.replace('day', '')})`,
        description: `ข้อมูลสำหรับ ${tickers.join(', ')} ได้ถูกบันทึกลงในฐานข้อมูลเรียบร้อยแล้ว`,
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'เกิดข้อผิดพลาดในการดึงข้อมูล',
        description: result.error || 'มีข้อผิดพลาดที่ไม่คาดคิดเกิดขึ้น โปรดดูที่คอนโซลของเซิร์ฟเวอร์',
      });
    }
  };

  const isLoading = loadingSet !== null;

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>เครื่องมือดึงข้อมูลหุ้น (Data Seeding)</CardTitle>
          <CardDescription>
            ใช้หน้านี้เพื่อดึงข้อมูลหุ้นจาก Alpha Vantage และบันทึกลงในฐานข้อมูล Firestore
            กระบวนการนี้อาจใช้เวลาหลายนาทีต่อชุดข้อมูล โปรดรอให้การทำงานปัจจุบันเสร็จสิ้นก่อนเริ่มชุดถัดไป
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
            {Object.entries(stockLists).map(([day, tickers]) => (
                 <div key={day} className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                        <p className="font-semibold">ชุดข้อมูลวันที่ {day.replace('day', '')}</p>
                        <p className="text-sm text-muted-foreground">{tickers.join(', ')}</p>
                    </div>
                    <Button onClick={() => handleSeeding(day, tickers)} disabled={isLoading}>
                        {loadingSet === day ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                กำลังทำงาน...
                            </>
                        ) : (
                           `เริ่มดึงข้อมูลชุดนี้`
                        )}
                    </Button>
                </div>
            ))}
         
        </CardContent>
      </Card>
    </div>
  );
}
