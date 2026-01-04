
'use client';

import * as React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { StockSearch } from '@/components/app/stock-search';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useUser();

  const welcomeMessage = user?.displayName ? `สวัสดี, ${user.displayName}` : 'ยินดีต้อนรับสู่';

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-lg text-center">
         <div className="mb-8 flex flex-col items-center justify-center gap-4">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              {welcomeMessage}
            </h1>
             <div className="flex items-center gap-3 text-slate-800">
                <Image src="/Gemini_Generated_Image_qii82iqii82iqii8.png" alt="เพาะหุ้น Logo" width={48} height={48} />
                <span className="text-xl font-bold">เพาะหุ้น</span>
             </div>
            <p className="text-slate-500">
              เริ่มต้นเส้นทางการลงทุนของคุณโดยการค้นหาหุ้นที่น่าสนใจ
            </p>
        </div>

        <div className="flex justify-center">
            <StockSearch />
        </div>
      </div>
    </div>
  );
}
