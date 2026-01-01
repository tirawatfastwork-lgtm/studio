'use client';

import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase';
import { differenceInDays, addDays } from 'date-fns';
import Link from 'next/link';
import { ProfileCard } from '@/components/settings/profile-card';
import { Progress } from '@/components/ui/progress';

export default function SettingsPage() {
  const { user } = useUser();

  const getDaysRemaining = () => {
    if (user?.metadata.creationTime) {
      const creationDate = new Date(user.metadata.creationTime);
      const expiryDate = addDays(creationDate, 30);
      const daysLeft = differenceInDays(expiryDate, new Date());
      return Math.max(0, daysLeft); // Ensure it doesn't go below 0
    }
    return 0;
  };

  const daysRemaining = getDaysRemaining();
  const trialProgress = ((30 - daysRemaining) / 30) * 100;

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-950 text-slate-100">
      <AppHeader title="ตั้งค่า" />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-6">
          <ProfileCard />
          <Card className="rounded-xl border-slate-800 bg-slate-900/50">
            <CardHeader>
              <CardTitle>แผนของคุณ</CardTitle>
              <CardDescription>
                จัดการแผนการใช้งานและข้อมูลการชำระเงินของคุณ
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="rounded-lg border border-slate-800 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold">Free Trial</p>
                    <p className="text-muted-foreground">เหลือเวลาอีก <span className="font-bold text-foreground">{daysRemaining}</span> วัน</p>
                  </div>
                  <Progress value={trialProgress} className="mt-2 h-2" />
                  <p className="text-xs text-muted-foreground mt-2">
                    คุณกำลังใช้งานแผนทดลองใช้ฟรี 30 วัน
                  </p>
               </div>
            </CardContent>
            <CardFooter className="border-t border-slate-800 px-6 py-4">
                <div className="flex w-full items-center justify-between">
                    <p className="text-sm text-muted-foreground">อัปเกรดเพื่อปลดล็อกฟีเจอร์ทั้งหมด</p>
                    <Button asChild>
                        <Link href="/pricing?mode=upgrade">อัปเกรดเป็น Pro</Link>
                    </Button>
                </div>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
