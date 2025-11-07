import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader title="ตั้งค่า" />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">ตั้งค่าบัญชี</CardTitle>
            <CardDescription>
              จัดการการตั้งค่าบัญชีและโปรไฟล์ของคุณ
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>หน้าตั้งค่าจะพร้อมใช้งานเร็วๆ นี้</p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
