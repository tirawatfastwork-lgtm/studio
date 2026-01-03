'use client';
import { AppHeader } from '@/components/app/app-header';

export default function SettingsPage() {
  return (
    <div className="w-full">
        <AppHeader title="ตั้งค่า" />
        <div className="p-8">
            <h2 className="text-2xl font-semibold">Coming Soon</h2>
            <p className="text-slate-500">หน้าตั้งค่าโปรไฟล์และการใช้งานจะพร้อมให้ใช้ในเร็วๆ นี้</p>
        </div>
    </div>
  );
}
