'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Settings2 } from 'lucide-react';
import { AppHeader } from '@/components/app/app-header';


// Mock data for portfolio
const initialPortfolio = [
  { id: 1, ticker: 'NVDA', avgPrice: 120.50, amount: 100, pe: 75.5, yield: 0.05, roic: 25.1, evSales: 20.3 },
  { id: 2, ticker: 'SCC', avgPrice: 350.00, amount: 500, pe: 15.2, yield: 3.5, roic: 8.5, evSales: 1.2 },
  { id: 3, ticker: 'AOT', avgPrice: 65.25, amount: 1000, pe: 30.1, yield: 1.2, roic: 12.3, evSales: 15.8 },
];

const marketPrices: { [key: string]: number } = {
  NVDA: 135.80,
  SCC: 348.00,
  AOT: 68.50,
};

type ColumnVisibility = {
  pe: boolean;
  yield: boolean;
  roic: boolean;
  evSales: boolean;
};

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState(initialPortfolio);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibility>({
    pe: true,
    yield: true,
    roic: false,
    evSales: false,
  });

  const totalMarketValue = portfolio.reduce((acc, stock) => acc + (marketPrices[stock.ticker] * stock.amount), 0);

  return (
    <div className="w-full">
      <AppHeader title="พอร์ตโฟลิโอจำลอง" />
      <div className="p-4 md:p-6 lg:p-8">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>ภาพรวมพอร์ต</CardTitle>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings2 className="mr-2 h-4 w-4" />
                  ปรับแต่งคอลัมน์
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuCheckboxItem checked={columnVisibility.pe} onCheckedChange={(c) => setColumnVisibility(prev => ({...prev, pe: Boolean(c)}))}>
                  P/E
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={columnVisibility.yield} onCheckedChange={(c) => setColumnVisibility(prev => ({...prev, yield: Boolean(c)}))}>
                  Yield (%)
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={columnVisibility.roic} onCheckedChange={(c) => setColumnVisibility(prev => ({...prev, roic: Boolean(c)}))}>
                  ROIC (%)
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={columnVisibility.evSales} onCheckedChange={(c) => setColumnVisibility(prev => ({...prev, evSales: Boolean(c)}))}>
                  EV/Sales
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>หุ้น</TableHead>
                  <TableHead>ต้นทุน</TableHead>
                  <TableHead>มูลค่าปัจจุบัน</TableHead>
                  <TableHead>กำไร/ขาดทุน (%)</TableHead>
                  <TableHead>สัดส่วน (%)</TableHead>
                  {columnVisibility.pe && <TableHead>P/E</TableHead>}
                  {columnVisibility.yield && <TableHead>Yield (%)</TableHead>}
                  {columnVisibility.roic && <TableHead>ROIC (%)</TableHead>}
                  {columnVisibility.evSales && <TableHead>EV/Sales</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {portfolio.map((stock) => {
                  const cost = stock.avgPrice * stock.amount;
                  const marketValue = marketPrices[stock.ticker] * stock.amount;
                  const profit = marketValue - cost;
                  const profitPercent = (profit / cost) * 100;
                  const weight = (marketValue / totalMarketValue) * 100;

                  return (
                    <TableRow key={stock.id}>
                      <TableCell className="font-medium">{stock.ticker}</TableCell>
                      <TableCell>{cost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                      <TableCell>{marketValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                      <TableCell className={profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                        {profitPercent.toFixed(2)}%
                      </TableCell>
                      <TableCell>{weight.toFixed(2)}%</TableCell>
                      {columnVisibility.pe && <TableCell>{stock.pe.toFixed(1)}</TableCell>}
                      {columnVisibility.yield && <TableCell>{stock.yield.toFixed(2)}</TableCell>}
                      {columnVisibility.roic && <TableCell>{stock.roic.toFixed(1)}</TableCell>}
                      {columnVisibility.evSales && <TableCell>{stock.evSales.toFixed(1)}</TableCell>}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
