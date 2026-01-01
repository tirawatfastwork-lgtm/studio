
'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { collection, query, doc, deleteDoc } from 'firebase/firestore';
import { useCollection, useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';

import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Pencil, Info, Trash2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';
import type { Stock, WatchlistItem } from '@/lib/types';

// A component to fetch and display data for a single watchlist item
const WatchlistItemRow = ({ ticker, isEditing, onRemove }: { ticker: string; isEditing: boolean, onRemove: (ticker: string) => void; }) => {
  const firestore = useFirestore();
  const stockRef = useMemoFirebase(() => firestore ? doc(firestore, 'stocks', ticker) : null, [firestore, ticker]);
  const { data: stock, isLoading } = useDoc<Stock>(stockRef);

  if (isLoading || !stock) {
    return (
      <TableRow className="border-slate-800">
        <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
        <TableCell><Skeleton className="h-5 w-[150px]" /></TableCell>
        <TableCell className="text-right"><Skeleton className="h-5 w-[60px] ml-auto" /></TableCell>
        <TableCell className="text-right"><Skeleton className="h-5 w-[60px] ml-auto" /></TableCell>
        <TableCell className="text-right"><Skeleton className="h-5 w-[50px] ml-auto" /></TableCell>
        {isEditing && <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto rounded-full" /></TableCell>}
      </TableRow>
    );
  }

  const price = stock.data?.valuation?.['Stock Price']?.['LTM'] as number ?? 0;
  const changePercent = stock.data?.valuation?.['% Change']?.['LTM'] as number ?? 0;
  const peRatio = stock.data?.valuation?.['P/E']?.['LTM'];


  return (
    <TableRow key={stock.ticker} className="border-slate-800 hover:bg-slate-900">
      <TableCell className="font-medium">
        <Link href={`/stock/${stock.ticker}`} className="hover:underline">
          {stock.ticker}
        </Link>
      </TableCell>
      <TableCell>{stock.companyName}</TableCell>
      <TableCell className="text-right">${price.toFixed(2)}</TableCell>
      <TableCell className="text-right">
        <span className={cn(changePercent >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
          {changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%
        </span>
      </TableCell>
      <TableCell className="text-right">{typeof peRatio === 'number' ? peRatio.toFixed(2) : 'N/A'}</TableCell>
      {isEditing && (
        <TableCell className="text-right">
          <Button variant="ghost" size="icon" onClick={() => onRemove(stock.ticker)}>
            <Trash2 className="h-4 w-4 text-rose-500" />
            <span className="sr-only">Remove {stock.ticker}</span>
          </Button>
        </TableCell>
      )}
    </TableRow>
  );
};


const TableHeadWithTooltip = ({ children, tooltip }: { children: React.ReactNode, tooltip: string }) => (
    <TableHead>
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger className="flex items-center gap-1">
                    {children}
                    <Info className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{tooltip}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    </TableHead>
);


export default function DashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isEditing, setIsEditing] = useState(false);

  const watchlistCollectionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'watchlist');
  }, [user, firestore]);

  const { data: watchlist, isLoading: watchlistLoading } = useCollection<WatchlistItem>(watchlistCollectionRef);
  
  const handleRemove = async (ticker: string) => {
     if (!user || !firestore) return;
     const docRef = doc(firestore, 'users', user.uid, 'watchlist', ticker);
     try {
        await deleteDoc(docRef);
     } catch(e) {
        console.error("Error removing document: ", e);
     }
  };

  const isLoading = watchlistLoading;

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-950 text-slate-100">
      <AppHeader title="แดชบอร์ด / รายการหุ้นที่ติดตาม" />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Card className="rounded-xl border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>หุ้นที่ติดตาม</CardTitle>
              <CardDescription>ภาพรวมของหุ้นที่คุณสนใจ</CardDescription>
            </div>
            {watchlist && watchlist.length > 0 && (
                <Button variant="ghost" size="icon" onClick={() => setIsEditing(!isEditing)}>
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">แก้ไขรายการ</span>
                </Button>
            )}
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <Table>
                    <TableHeader>
                        <TableRow className="border-slate-800">
                            <TableHead className="w-[100px]">สัญลักษณ์</TableHead>
                            <TableHead>บริษัท</TableHead>
                            <TableHead className="text-right">ราคาล่าสุด</TableHead>
                            <TableHead className="text-right">เปลี่ยนแปลง (%)</TableHead>
                            <TableHeadWithTooltip tooltip="อัตราส่วนราคาต่อกำไร">
                                <span className="text-right w-full block">P/E</span>
                            </TableHeadWithTooltip>
                             {isEditing && <TableHead className="text-right w-[50px]">ลบ</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {Array.from({ length: 3 }).map((_, i) => (
                           <TableRow key={i} className="border-slate-800">
                                <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-[150px]" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[60px] ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[60px] ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[50px] ml-auto" /></TableCell>
                                {isEditing && <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto rounded-full" /></TableCell>}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            ) : watchlist && watchlist.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow className="border-slate-800 hover:bg-slate-900">
                    <TableHead className="w-[100px]">สัญลักษณ์</TableHead>
                    <TableHead>บริษัท</TableHead>
                    <TableHead className="text-right">ราคาล่าสุด</TableHead>
                    <TableHead className="text-right">เปลี่ยนแปลง (%)</TableHead>
                     <TableHeadWithTooltip tooltip="อัตราส่วนราคาต่อกำไร: บอกว่านักลงทุนยินดีจ่ายเงินซื้อหุ้นกี่เท่าของกำไรสุทธิต่อหุ้นของบริษัท">
                        <span className="text-right w-full block">P/E</span>
                    </TableHeadWithTooltip>
                    {isEditing && <TableHead className="text-right w-[50px]">ลบ</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {watchlist.map((item) => (
                      <WatchlistItemRow 
                        key={item.id} 
                        ticker={item.ticker} 
                        isEditing={isEditing}
                        onRemove={handleRemove}
                      />
                    ))}
                </TableBody>
                </Table>
            ) : (
                <div className="text-center py-10">
                    <p className="text-muted-foreground">คุณยังไม่ได้เพิ่มหุ้นในรายการติดตาม</p>
                    <Button variant="link" asChild><Link href="/stock/NVDA">ลองค้นหาหุ้นเพื่อเริ่มต้น</Link></Button>
                </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
