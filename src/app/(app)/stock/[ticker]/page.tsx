'use client';

import { useParams } from 'next/navigation';
import { useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { useMemo } from 'react';
import type { Stock } from '@/lib/types';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const StockDetailPageSkeleton = () => (
  <div className="flex min-h-screen w-full flex-col">
    <AppHeader title="กำลังโหลดข้อมูล..." />
    <main className="flex-1 p-4 md:p-8">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    </main>
  </div>
);

export default function StockDetailPage() {
  const params = useParams();
  const ticker = params.ticker as string;
  const firestore = useFirestore();

  const stockRef = useMemo(() => {
    if (!firestore || !ticker) return null;
    return doc(firestore, 'stocks', ticker.toUpperCase());
  }, [firestore, ticker]);

  const { data: stock, loading, error } = useDoc<Stock>(stockRef, { deps: [stockRef] });

  const getRevenueData = () => {
    if (!stock?.financials?.incomeStatement?.data) return null;
    const revenueRow = stock.financials.incomeStatement.data.find(
      (item) => item.metric === 'Total Revenue'
    );
    if (!revenueRow) return null;
    const latestYear = stock.financials.incomeStatement.labels[stock.financials.incomeStatement.labels.length - 1];
    const latestRevenue = revenueRow.values[revenueRow.values.length - 1];
    return { year: latestYear, revenue: latestRevenue };
  };

  const revenueData = getRevenueData();

  if (loading) {
    return <StockDetailPageSkeleton />;
  }

  if (error) {
    return (
      <div className="flex min-h-screen w-full flex-col">
         <AppHeader title="เกิดข้อผิดพลาด" />
         <main className="flex flex-1 items-center justify-center p-4">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>เกิดข้อผิดพลาดในการดึงข้อมูล</AlertTitle>
                <AlertDescription>
                    {error.message}
                </AlertDescription>
            </Alert>
         </main>
      </div>
    );
  }

  if (!stock) {
    return (
       <div className="flex min-h-screen w-full flex-col">
         <AppHeader title="ไม่พบข้อมูล" />
         <main className="flex flex-1 flex-col items-center justify-center gap-4 p-4">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>ไม่พบข้อมูล</AlertTitle>
                <AlertDescription>
                    ไม่พบข้อมูลสำหรับสัญลักษณ์หุ้น &quot;{ticker.toUpperCase()}&quot;.
                </AlertDescription>
            </Alert>
            <Button asChild variant="outline">
                <Link href="/seed">ไปหน้าเพิ่มข้อมูล</Link>
            </Button>
         </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader title={`ข้อมูลหุ้น: ${stock.ticker}`} />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto w-full max-w-4xl space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Financial Health (ตัวอย่าง)</CardTitle>
              <CardDescription>แสดงข้อมูลรายได้ล่าสุดเพื่อทดสอบการเข้าถึงข้อมูล</CardDescription>
            </CardHeader>
            <CardContent>
              {revenueData ? (
                <div>
                  <p className="text-sm text-muted-foreground">รายได้รวม ({revenueData.year})</p>
                  <p className="text-2xl font-bold">
                    ${Number(revenueData.revenue).toLocaleString()} M
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">ไม่พบข้อมูลรายได้</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Raw JSON Data</CardTitle>
              <CardDescription>
                ข้อมูลดิบจาก Firestore สำหรับ &quot;{stock.ticker}&quot;
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="w-full overflow-x-auto rounded-md bg-muted p-4 text-xs font-code">
                {JSON.stringify(stock, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
