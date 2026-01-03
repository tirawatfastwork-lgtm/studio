'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/app/logo';
import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useUser();

  const handleSearchClick = () => {
    // This could open a search dialog or navigate to a dedicated search page
    // For now, let's just log it. A search dialog would be a good next step.
    console.log('Search initiated');
  };

  const welcomeMessage = user?.displayName ? `สวัสดี, ${user.displayName}` : 'ยินดีต้อนรับสู่';

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-lg text-center">
         <div className="mb-8 flex flex-col items-center justify-center gap-4">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              {welcomeMessage}
            </h1>
             <div className="flex items-center gap-3 text-slate-800">
                <Logo className="h-9"/>
                <span className="text-xl font-bold">เพาะหุ้น</span>
             </div>
            <p className="text-slate-500">
              เริ่มต้นเส้นทางการลงทุนของคุณโดยการค้นหาหุ้นที่น่าสนใจ
            </p>
        </div>

        <Button 
            variant="outline" 
            className="w-full h-12 rounded-full shadow-sm bg-white text-slate-500 justify-start px-4 text-base"
            onClick={() => router.push('/market')}
        >
            คลิกที่นี่เพื่อเริ่มต้นค้นหาหุ้น
        </Button>
      </div>
    </div>
  );
}
