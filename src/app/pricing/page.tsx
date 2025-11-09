'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check } from 'lucide-react';

const freeFeatures = [
  'เข้าถึงข้อมูลพื้นฐานหุ้น',
  'สร้าง Watchlist ได้ 1 รายการ',
  'ประเมินมูลค่าหุ้น (จำกัด)',
];

const proFeatures = [
  'ทุกอย่างใน Free Trial',
  'AI-Powered Qualitative Analysis',
  'AI-Powered Executive Analysis',
  'ข้อมูลทางการเงินย้อนหลัง 10 ปี',
  'สร้าง Watchlist ไม่จำกัด',
  'ไม่มีโฆษณา',
];

export default function PricingPage() {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  const isUpgradeMode = mode === 'upgrade';

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted p-4 font-body">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-body">
          {isUpgradeMode ? 'Upgrade แผน Pro' : 'เลือกแผนที่ใช่สำหรับคุณ'}
        </h1>
        <p className="text-muted-foreground">
          {isUpgradeMode ? 'Upgrade แผน Pro เพื่อใช้งานเครื่องคิดเลขประเมินราคาหุ้น' : 'เริ่มต้นเส้นทางการลงทุนของคุณวันนี้'}
        </p>
      </div>
      <div className="grid gap-8 md:grid-cols-2 max-w-4xl w-full justify-center">
        {!isUpgradeMode && (
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle>Free Trial</CardTitle>
              <CardDescription>เริ่มต้นวิเคราะห์หุ้นด้วยฟีเจอร์พื้นฐาน</CardDescription>
              <div className="pt-4">
                <span className="text-4xl font-bold">฿0</span>
                <span className="text-muted-foreground">/ 30 วัน</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-2">
              {freeFeatures.map((feature) => (
                <div key={feature} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>{feature}</span>
                </div>
              ))}
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/signup">เริ่มต้นทดลองใช้</Link>
              </Button>
            </CardFooter>
          </Card>
        )}
        <Card className="border-primary flex flex-col">
          <CardHeader>
            <CardTitle>Pro</CardTitle>
            <CardDescription>ปลดล็อกเครื่องมือวิเคราะห์ขั้นสูงด้วย AI</CardDescription>
            <div className="pt-4">
              <span className="text-4xl font-bold">฿60</span>
              <span className="text-muted-foreground">/ เดือน</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1 space-y-2">
            {proFeatures.map((feature) => (
              <div key={feature} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary" />
                <span className="font-medium">{feature}</span>
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Button className="w-full" asChild>
              <Link href="/subscribe">เลือกแผน Pro</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
       <div className="mt-8 text-center">
          <Link 
            href={isUpgradeMode ? "/dashboard" : "/"} 
            className="text-sm text-muted-foreground underline hover:text-primary"
          >
            {isUpgradeMode ? 'กลับไปหน้าแดชบอร์ด / รายการหุ้นที่ติดตาม' : 'กลับไปหน้าหลัก'}
          </Link>
        </div>
    </div>
  );
}
