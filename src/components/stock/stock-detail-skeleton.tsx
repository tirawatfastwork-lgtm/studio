
'use client';

import { AppHeader } from '@/components/app-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export const StockDetailPageSkeleton = () => (
  <div className="min-h-screen w-full bg-slate-950 text-slate-100 font-body">
    <AppHeader title="กำลังโหลดข้อมูล..." />
    <main className="p-4 md:p-8 space-y-8">

      {/* Header Skeleton */}
      <Card className="rounded-xl border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Skeleton className="h-12 w-32 rounded-md" />
            <Skeleton className="mt-2 h-6 w-48 rounded-md" />
          </div>
          <div className="text-right">
            <Skeleton className="ml-auto h-16 w-40 rounded-md" />
            <Skeleton className="ml-auto mt-2 h-8 w-24 rounded-md" />
          </div>
        </div>
        <div className="mt-6 border-t border-slate-800 pt-4 flex items-center justify-between">
            <Skeleton className="h-5 w-36 rounded-md" />
            <Skeleton className="h-5 w-32 rounded-md" />
        </div>
      </Card>

      {/* Tabs Skeleton */}
      <div className="w-full">
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>
      
       {/* Actions Skeleton */}
       <Card className="rounded-xl border-slate-800 bg-slate-900/50">
            <CardHeader>
                <Skeleton className="h-7 w-48 rounded-md" />
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Skeleton className="h-12 w-full rounded-md" />
                <Skeleton className="h-12 w-full rounded-md" />
            </CardContent>
        </Card>

    </main>
  </div>
);


    