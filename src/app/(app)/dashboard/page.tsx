'use client';

import { getWatchlist } from '@/lib/actions';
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
import { Trash2, Pencil, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';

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
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchWatchlist = async () => {
      setLoading(true);
      const result = await getWatchlist();
      if (result.success && result.watchlist) {
        setWatchlist(result.watchlist);
      }
      // TODO: Handle error case
      setLoading(false);
    };
    fetchWatchlist();
  }, []);
  
  const handleRemove = (ticker: string) => {
    // This should call a server action to remove from the database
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
            {watchlist.length > 0 && (
                <Button variant="ghost" size="icon" onClick={() => setIsEditing(!isEditing)}>
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">แก้ไขรายการ</span>
                </Button>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[100px]">สัญลักษณ์</TableHead>
                            <TableHead>บริษัท</TableHead>
                            <TableHead className="text-right">ราคาล่าสุด</TableHead>
                            <TableHead className="text-right">เปลี่ยนแปลง (%)</TableHead>
                            <TableHeadWithTooltip tooltip="อัตราส่วนราคาต่อกำไร: บอกว่านักลงทุนยินดีจ่ายเงินซื้อหุ้นกี่เท่าของกำไรสุทธิต่อหุ้นของบริษัท">
                                <span className="text-right w-full block">P/E</span>
                            </TableHeadWithTooltip>
                            <TableHeadWithTooltip tooltip="อัตราส่วนราคาต่อการเติบโตของกำไร: วัดความถูกแพงของหุ้นโดยเทียบ P/E กับการเติบโตของกำไร (ค่าต่ำกว่า 1 อาจดี)">
                                <span className="text-right w-full block">PEG</span>
                            </TableHeadWithTooltip>
                            <TableHeadWithTooltip tooltip="อัตราส่วนราคาต่อยอดขาย: บอกว่านักลงทุนยินดีจ่ายเงินกี่เท่าของยอดขายต่อหุ้น">
                                <span className="text-right w-full block">P/S</span>
                            </TableHeadWithTooltip>
                            <TableHeadWithTooltip tooltip="การเติบโตของรายได้เทียบกับช่วงเดียวกันของปีก่อน (Year-over-Year)">
                                <span className="text-right w-full block">รายได้ (YoY)</span>
                            </TableHeadWithTooltip>
                            <TableHeadWithTooltip tooltip="การเติบโตของกำไรสุทธิเทียบกับช่วงเดียวกันของปีก่อน (Year-over-Year)">
                                <span className="text-right w-full block">กำไรสุทธิ (YoY)</span>
                            </TableHeadWithTooltip>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-[80px]" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-[150px]" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[60px] ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[60px] ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[50px] ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[50px] ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[50px] ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[70px] ml-auto" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-5 w-[70px] ml-auto" /></TableCell>
                                {isEditing && <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto rounded-full" /></TableCell>}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            ) : watchlist.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead className="w-[100px]">สัญลักษณ์</TableHead>
                    <TableHead>บริษัท</TableHead>
                    <TableHead className="text-right">ราคาล่าสุด</TableHead>
                    <TableHead className="text-right">เปลี่ยนแปลง (%)</TableHead>
                    <TableHeadWithTooltip tooltip="อัตราส่วนราคาต่อกำไร: บอกว่านักลงทุนยินดีจ่ายเงินซื้อหุ้นกี่เท่าของกำไรสุทธิต่อหุ้นของบริษัท">
                        <span className="text-right w-full block">P/E</span>
                    </TableHeadWithTooltip>
                    <TableHeadWithTooltip tooltip="อัตราส่วนราคาต่อการเติบโตของกำไร: วัดความถูกแพงของหุ้นโดยเทียบ P/E กับการเติบโตของกำไร (ค่าต่ำกว่า 1 อาจดี)">
                        <span className="text-right w-full block">PEG</span>
                    </TableHeadWithTooltip>
                    <TableHeadWithTooltip tooltip="อัตราส่วนราคาต่อยอดขาย: บอกว่านักลงทุนยินดีจ่ายเงินกี่เท่าของยอดขายต่อหุ้น">
                        <span className="text-right w-full block">P/S</span>
                    </TableHeadWithTooltip>
                    <TableHeadWithTooltip tooltip="การเติบโตของรายได้เทียบกับช่วงเดียวกันของปีก่อน (Year-over-Year)">
                        <span className="text-right w-full block">รายได้ (YoY)</span>
                    </TableHeadWithTooltip>
                    <TableHeadWithTooltip tooltip="การเติบโตของกำไรสุทธิเทียบกับช่วงเดียวกันของปีก่อน (Year-over-Year)">
                        <span className="text-right w-full block">กำไรสุทธิ (YoY)</span>
                    </TableHeadWithTooltip>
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
            ) : (
                <div className="text-center py-10">
                    <p className="text-muted-foreground">คุณยังไม่ได้เพิ่มหุ้นในรายการติดตาม</p>
                    <Button variant="link" asChild><Link href="/stock/AAPL">ลองค้นหาหุ้นเพื่อเริ่มต้น</Link></Button>
                </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
