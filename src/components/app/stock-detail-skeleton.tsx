'use client';

import { AppHeader } from '@/components/app/app-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

export const StockDetailPageSkeleton = () => (
  <div className="w-full bg-slate-50 min-h-screen">
    <AppHeader title="กำลังโหลด..." />
    <main className="p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="mt-6 h-12 w-full rounded-xl" />
        <Card className="mt-6 p-6 rounded-2xl">
           <div className="grid md:grid-cols-2 gap-8">
                <div>
                    <Skeleton className="h-8 w-1/3 mb-4" />
                    <Skeleton className="h-64 w-full" />
                </div>
                <div>
                    <Skeleton className="h-8 w-1/3 mb-4" />
                    <div className="space-y-4">
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                    </div>
                </div>
           </div>
        </Card>
      </div>
    </main>
  </div>
);
