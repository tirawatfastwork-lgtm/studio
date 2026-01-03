'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Calculator, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StockData } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';


type DdmCalculatorProps = {
  stockData: StockData;
};

export function DdmCalculator({ stockData }: DdmCalculatorProps) {
  const lastDps = (stockData.dividends?.['DPS']?.['LTM'] as number) ?? 0;
  const currentPrice = (stockData.valuation?.['Stock Price']?.['LTM'] as number) ?? 0;

  const [growthRate, setGrowthRate] = useState(5); // default g = 5%
  const [discountRate, setDiscountRate] = useState(8); // default r = 8%

  const intrinsicValue = useMemo(() => {
    const g = growthRate / 100;
    const r = discountRate / 100;
    if (r <= g || lastDps === 0) {
      return null;
    }
    const nextYearDps = lastDps * (1 + g);
    return nextYearDps / (r - g);
  }, [lastDps, growthRate, discountRate]);

  const marginOfSafety = useMemo(() => {
    if (intrinsicValue === null || currentPrice === 0) {
      return null;
    }
    return ((intrinsicValue - currentPrice) / intrinsicValue) * 100;
  }, [intrinsicValue, currentPrice]);

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Calculator className="text-emerald-700" />
            <span>เครื่องคำนวณมูลค่า (DDM Model)</span>
        </CardTitle>
        <CardDescription>
          ปรับแก้สมมติฐานเพื่อหามูลค่าที่เหมาะสมในมุมมองของคุณ
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-slate-100 p-4 text-center">
                <p className="text-sm text-slate-500">ปันผลล่าสุด (DPS)</p>
                <p className="text-2xl font-bold text-slate-800">${lastDps.toFixed(3)}</p>
            </div>
             <div className="rounded-lg bg-slate-100 p-4 text-center">
                <p className="text-sm text-slate-500">ราคาปัจจุบัน</p>
                <p className="text-2xl font-bold text-slate-800">${currentPrice.toFixed(2)}</p>
            </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="growthRate" className="flex items-center gap-1">
              อัตราการเติบโตของปันผล (g)
               <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger><HelpCircle className="h-4 w-4 text-slate-400" /></TooltipTrigger>
                    <TooltipContent>คาดการณ์ว่าปันผลจะโตปีละกี่เปอร์เซ็นต์ในระยะยาว</TooltipContent>
                </Tooltip>
               </TooltipProvider>
            </Label>
            <span className="font-semibold">{growthRate.toFixed(1)}%</span>
          </div>
          <Slider
            id="growthRate"
            min={0}
            max={15}
            step={0.5}
            value={[growthRate]}
            onValueChange={(value) => setGrowthRate(value[0])}
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="discountRate" className="flex items-center gap-1">
              อัตราคิดลด / ผลตอบแทนที่คาดหวัง (r)
               <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger><HelpCircle className="h-4 w-4 text-slate-400" /></TooltipTrigger>
                    <TooltipContent>ผลตอบแทนขั้นต่ำที่คุณต้องการจากการลงทุนนี้</TooltipContent>
                </Tooltip>
               </TooltipProvider>
            </Label>
            <span className="font-semibold">{discountRate.toFixed(1)}%</span>
          </div>
          <Slider
            id="discountRate"
            min={5}
            max={20}
            step={0.5}
            value={[discountRate]}
            onValueChange={(value) => setDiscountRate(value[0])}
          />
        </div>
      </CardContent>
      <CardFooter className="flex-col items-stretch space-y-4 rounded-b-2xl bg-slate-100 p-6">
        <div className="text-center">
            <p className="text-sm text-slate-500">มูลค่าที่เหมาะสม (Intrinsic Value)</p>
            {intrinsicValue !== null && intrinsicValue > 0 ? (
                <p className="text-4xl font-bold text-emerald-700">${intrinsicValue.toFixed(2)}</p>
            ) : (
                <p className="text-xl font-semibold text-slate-500 py-3">N/A</p>
            )}
        </div>
        {marginOfSafety !== null && intrinsicValue !== null && (
            <div className="text-center">
                <p className="text-sm text-slate-500">ส่วนเผื่อเพื่อความปลอดภัย (MOS)</p>
                <Badge className={cn(
                    "text-lg",
                    marginOfSafety > 20 ? "bg-emerald-100 text-emerald-800" : marginOfSafety > 0 ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"
                )}>
                    {marginOfSafety.toFixed(2)}%
                </Badge>
            </div>
        )}
      </CardFooter>
    </Card>
  );
}
