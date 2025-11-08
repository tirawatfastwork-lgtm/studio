'use client';

import { getWatchlist } from '@/lib/mock-data';
import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { WatchlistItem } from '@/lib/types';
import { Trash2, Pencil } from 'lucide-react';

const GrowthBadge = ({ value }: { value: number }) => {
  const isPositive = value >= 0;
  return (
    <span className={cn(
      'font-medium',
      isPositive ? 'text-green-600 dark:text-green-500' : 'text-red-600 dark:text-red-500'
    )}>
      {isPositive ? '+' : ''}{value.toFixed(1)}%
    </span>
  );
};

export default function DashboardPage() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    getWatchlist().then(setWatchlist);
  }, []);
  
  const handleRemove = (ticker: string) => {
    setWatchlist(current => current.filter(stock => stock.ticker !== ticker));
  };


  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader title="แดชบอร์ด / รายการหุ้นที่ติดตาม" />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>หุ้นที่ติดตาม</CardTitle>
              <CardDescription>ภาพรวมของหุ้นที่คุณสนใจ</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsEditing(!isEditing)}>
              <Pencil className="h-4 w-4" />
              <span className="sr-only">แก้ไขรายการ</span>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">สัญลักษณ์</TableHead>
                  <TableHead>บริษัท</TableHead>
                  <TableHead className="text-right">ราคาล่าสุด</TableHead>
                  <TableHead className="text-right">เปลี่ยนแปลง (%)</TableHead>
                  <TableHead className="text-right">P/E</TableHead>
                  <TableHead className="text-right">PEG</TableHead>
                  <TableHead className="text-right">P/S</TableHead>
                  <TableHead className="text-right">รายได้ (YoY)</TableHead>
                  <TableHead className="text-right">กำไรสุทธิ (YoY)</TableHead>
                  {isEditing && <TableHead className="text-right w-[50px]">ลบ</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {watchlist.map((stock) => (
                  <TableRow key={stock.ticker}>
                    <TableCell className="font-medium">
                       <Link href={`/stock/${stock.ticker}`} className="hover:underline">
                        {stock.ticker}
                      </Link>
                    </TableCell>
                    <TableCell>{stock.companyName}</TableCell>
                    <TableCell className="text-right">${stock.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <span className={cn(stock.changePercent >= 0 ? 'text-green-600' : 'text-red-600', 'dark:text-green-500 dark:text-red-500')}>
                        {stock.changePercent.toFixed(2)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right">{stock.peRatio?.toFixed(2) ?? 'N/A'}</TableCell>
                    <TableCell className="text-right">{stock.pegRatio?.toFixed(2) ?? 'N/A'}</TableCell>
                    <TableCell className="text-right">{stock.psRatio?.toFixed(2) ?? 'N/A'}</TableCell>
                    <TableCell className="text-right">
                      <GrowthBadge value={stock.revenueGrowthYoY} />
                    </TableCell>
                    <TableCell className="text-right">
                       <GrowthBadge value={stock.netIncomeGrowthYoY} />
                    </TableCell>
                    {isEditing && (
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleRemove(stock.ticker)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                          <span className="sr-only">Remove {stock.ticker}</span>
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
