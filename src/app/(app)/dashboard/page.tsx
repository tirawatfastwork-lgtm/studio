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
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default async function DashboardPage() {
  const watchlist = await getWatchlist();

  return (
    <div className="flex min-h-screen w-full flex-col">
      <AppHeader title="แดชบอร์ด / รายการหุ้นที่ติดตาม" />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle className='font-headline'>หุ้นที่ติดตาม</CardTitle>
            <CardDescription>ภาพรวมของหุ้นที่คุณสนใจ</CardDescription>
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {watchlist.map((stock) => (
                  <TableRow key={stock.ticker} className="cursor-pointer">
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
                    <TableCell className="text-right">{stock.peRatio ?? 'N/A'}</TableCell>
                    <TableCell className="text-right">{stock.pegRatio ?? 'N/A'}</TableCell>
                    <TableCell className="text-right">{stock.psRatio ?? 'N/A'}</TableCell>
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
