
'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Settings2, Trash2, PlusCircle, Loader2, Info } from 'lucide-react';
import { AppHeader } from '@/components/app/app-header';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toaster';
import { useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { StockData } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type PortfolioStock = {
  id: string;
  ticker: string;
  avgPrice: number;
  amount: number;
};

type EnrichedStock = PortfolioStock & {
  currentPrice: number;
  changePercent: number;
  pe: number | null;
  yield: number | null;
  isLoading: boolean;
};

type ColumnVisibility = {
  pe: boolean;
  yield: boolean;
};

const PORTFOLIO_STORAGE_KEY = 'pohhoon-user-portfolio';

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<PortfolioStock[]>([]);
  const [enrichedPortfolio, setEnrichedPortfolio] = useState<EnrichedStock[]>([]);
  const { toast } = useToast();
  const firestore = useFirestore();

  // Form state
  const [newTicker, setNewTicker] = useState('');
  const [newAvgPrice, setNewAvgPrice] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibility>({
    pe: true,
    yield: true,
  });
  
  // Load portfolio from localStorage on initial render
  useEffect(() => {
    // This effect should only run once on the client side
    const savedPortfolio = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (savedPortfolio) {
      try {
        const parsedPortfolio = JSON.parse(savedPortfolio);
        if (Array.isArray(parsedPortfolio)) {
          setPortfolio(parsedPortfolio);
        }
      } catch (error) {
        console.error("Failed to parse portfolio from localStorage", error);
      }
    }
  }, []);

  // Save portfolio to localStorage whenever it changes
  useEffect(() => {
    // Avoid writing the initial empty array to localStorage on first render
    if (portfolio.length > 0) {
      localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(portfolio));
    } else {
      // If the portfolio becomes empty (e.g., last stock removed), clear storage
      const savedPortfolio = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
      if (savedPortfolio) {
        localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
      }
    }
  }, [portfolio]);


  const fetchStockData = useCallback(async (stock: PortfolioStock): Promise<EnrichedStock> => {
    try {
      // 1. Fetch live price from Finnhub API via our route
      const priceRes = await fetch(`/api/stock-price?ticker=${stock.ticker}`);
      if (!priceRes.ok) {
        const errorData = await priceRes.json().catch(() => ({ error: 'Failed to fetch price' }));
        throw new Error(errorData.error || `HTTP error! status: ${priceRes.status}`);
      }
      const priceData = await priceRes.json();
      
      // 2. Fetch fundamental data (P/E, Yield) from Firestore
      let pe = null;
      let divYield = null;
      if (firestore) {
        const stockRef = doc(firestore, 'stocks', stock.ticker.toUpperCase());
        const stockSnap = await getDoc(stockRef);
        if (stockSnap.exists()) {
          const stockDocData = stockSnap.data();
          const data = stockDocData.data as StockData;
          pe = (data.valuation?.['P/E']?.['LTM'] as number) ?? null;
          divYield = (data.dividends?.['Dividend Yield']?.['LTM'] as number) ? (data.dividends['Dividend Yield']['LTM'] as number) * 100 : null;
        }
      }

      return {
        ...stock,
        currentPrice: priceData.price ?? 0,
        changePercent: priceData.changePercent ?? 0,
        pe,
        yield: divYield,
        isLoading: false,
      };
    } catch (error: any) {
      console.error(`Error fetching data for ${stock.ticker}:`, error);
      toast({
        variant: 'destructive',
        title: `เกิดข้อผิดพลาดสำหรับหุ้น ${stock.ticker}`,
        description: error.message || 'ไม่สามารถดึงข้อมูลได้',
      });
      return {
        ...stock,
        currentPrice: stock.avgPrice, // Fallback to average price on error
        changePercent: 0,
        pe: null,
        yield: null,
        isLoading: false,
      };
    }
  }, [firestore, toast]);

  useEffect(() => {
    if (portfolio.length === 0) {
      setEnrichedPortfolio([]);
      return;
    }
    setEnrichedPortfolio(portfolio.map(s => ({...s, currentPrice: 0, changePercent: 0, pe: null, yield: null, isLoading: true })));
    Promise.all(portfolio.map(fetchStockData)).then(setEnrichedPortfolio);
  }, [portfolio, fetchStockData]);


  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    const ticker = newTicker.trim().toUpperCase();
    const avgPrice = parseFloat(newAvgPrice);
    const amount = parseInt(newAmount, 10);

    if (!ticker || isNaN(avgPrice) || isNaN(amount) || avgPrice <= 0 || amount <= 0) {
      toast({
        variant: 'destructive',
        title: 'ข้อมูลไม่ถูกต้อง',
        description: 'กรุณากรอกข้อมูล Ticker, ราคาซื้อ, และจำนวนหุ้นให้ถูกต้อง',
      });
      setIsAdding(false);
      return;
    }

    if (portfolio.some(s => s.ticker === ticker)) {
        toast({
            variant: 'destructive',
            title: 'มีหุ้นนี้ในพอร์ตแล้ว',
            description: `หุ้น ${ticker} มีอยู่ในพอร์ตของคุณแล้ว`,
        });
        setIsAdding(false);
        return;
    }

    setPortfolio(prev => [...prev, { id: ticker, ticker, avgPrice, amount }]);
    setNewTicker('');
    setNewAvgPrice('');
    setNewAmount('');
    setIsAdding(false);
  };

  const handleRemoveStock = (ticker: string) => {
    setPortfolio(prev => prev.filter(s => s.ticker !== ticker));
  };
  
  const totalCost = useMemo(() => {
    return portfolio.reduce((acc, stock) => acc + stock.avgPrice * stock.amount, 0);
  }, [portfolio]);

  const totalMarketValue = useMemo(() => {
    return enrichedPortfolio.reduce((acc, stock) => {
      const marketValue = stock.currentPrice * stock.amount;
      return acc + marketValue;
    }, 0);
  }, [enrichedPortfolio]);

  const totalProfitLoss = totalMarketValue - totalCost;
  const totalProfitLossPercent = totalCost > 0 ? (totalProfitLoss / totalCost) * 100 : 0;


  return (
    <div className="w-full">
      <AppHeader title="พอร์ตโฟลิโอจำลอง" />
      <div className="p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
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
                    </DropdownMenuContent>
                    </DropdownMenu>
                </CardHeader>
                <CardContent>
                    {portfolio.length > 0 ? (
                        <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>หุ้น</TableHead>
                            <TableHead>ต้นทุน/หุ้น</TableHead>
                            <TableHead>ราคาปัจจุบัน</TableHead>
                            <TableHead>กำไร/ขาดทุน (%)</TableHead>
                            <TableHead>สัดส่วน (%)</TableHead>
                            {columnVisibility.pe && <TableHead>P/E</TableHead>}
                            {columnVisibility.yield && <TableHead>Yield (%)</TableHead>}
                            <TableHead></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {enrichedPortfolio.map((stock) => {
                            const cost = stock.avgPrice * stock.amount;
                            const marketValue = stock.currentPrice * stock.amount;
                            const profitPercent = stock.avgPrice > 0 ? ((stock.currentPrice - stock.avgPrice) / stock.avgPrice) * 100 : 0;
                            const weight = totalMarketValue > 0 ? (marketValue / totalMarketValue) * 100 : 0;

                            return (
                                <TableRow key={stock.id}>
                                    <TableCell className="font-medium">{stock.ticker}</TableCell>
                                    <TableCell>{stock.avgPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                                    <TableCell>
                                        {stock.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : stock.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </TableCell>
                                    <TableCell className={cn(profitPercent >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
                                        {stock.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : `${profitPercent.toFixed(2)}%`}
                                    </TableCell>
                                    <TableCell>{weight.toFixed(2)}%</TableCell>
                                    {columnVisibility.pe && <TableCell>{stock.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : stock.pe?.toFixed(1) ?? 'N/A'}</TableCell>}
                                    {columnVisibility.yield && <TableCell>{stock.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : stock.yield?.toFixed(2) ?? 'N/A'}</TableCell>}
                                    <TableCell>
                                        <Button variant="ghost" size="icon" onClick={() => handleRemoveStock(stock.ticker)}>
                                            <Trash2 className="h-4 w-4 text-rose-500" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                            })}
                        </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-12">
                            <h3 className="text-lg font-medium text-slate-600">พอร์ตของคุณยังว่างอยู่</h3>
                            <p className="text-sm text-slate-500">เริ่มเพิ่มหุ้นเพื่อติดตามการลงทุนของคุณ</p>
                        </div>
                    )}
                </CardContent>
                 {portfolio.length > 0 && (
                    <CardFooter className="bg-slate-50 rounded-b-2xl p-4 flex justify-around">
                        <div>
                            <p className="text-sm text-slate-500">มูลค่าพอร์ตปัจจุบัน</p>
                            <p className="text-xl font-bold">{totalMarketValue.toLocaleString('en-US', { style: 'currency', currency: 'THB' })}</p>
                        </div>
                         <div>
                            <p className="text-sm text-slate-500">กำไร/ขาดทุนรวม</p>
                            <p className={cn("text-xl font-bold", totalProfitLoss >=0 ? 'text-emerald-600' : 'text-rose-600')}>
                                {totalProfitLoss.toLocaleString('en-US', { style: 'currency', currency: 'THB', signDisplay: 'always' })} ({totalProfitLossPercent.toFixed(2)}%)
                            </p>
                        </div>
                    </CardFooter>
                 )}
            </Card>
        </div>
        <div className="lg:col-span-1">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle>เพิ่มหุ้นในพอร์ต</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddStock} className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="ticker">Ticker</Label>
                  <Input id="ticker" placeholder="เช่น NVDA, SCC" value={newTicker} onChange={e => setNewTicker(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="avgPrice">ราคาซื้อ (เฉลี่ย)</Label>
                  <Input id="avgPrice" type="number" placeholder="0.00" value={newAvgPrice} onChange={e => setNewAvgPrice(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="amount">จำนวนหุ้น</Label>
                  <Input id="amount" type="number" placeholder="0" value={newAmount} onChange={e => setNewAmount(e.target.value)} />
                </div>
                <Button type="submit" className="w-full" disabled={isAdding}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  เพิ่มหุ้น
                </Button>
              </form>
            </CardContent>
          </Card>
          <Alert className="mt-6 rounded-xl">
             <Info className="h-4 w-4" />
             <AlertTitle>หมายเหตุ</AlertTitle>
             <AlertDescription>
                ข้อมูลในพอร์ตนี้เป็นการจำลองและถูกจัดเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น จะไม่มีการบันทึกข้อมูลแบบถาวร
             </AlertDescription>
           </Alert>
        </div>
      </div>
    </div>
  );
}
