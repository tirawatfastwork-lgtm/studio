'use client';

import type { StockData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

type ValuationTabProps = {
  stockData: StockData;
};

const getNumber = (value: any): number | null => {
    return typeof value === 'number' ? value : null;
}

export function ValuationTab({ stockData }: ValuationTabProps) {
  const router = useRouter();
  const valuation = stockData.valuation;
  
  const pe = getNumber(valuation?.['P/E']?.['LTM']);
  const ps = getNumber(valuation?.['P/S']?.['LTM']);
  const evSales = getNumber(valuation?.['EV/Sales']?.['LTM']);
  const evEbitda = getNumber(valuation?.['EV/EBITDA']?.['LTM']);
  const fcfYield = getNumber(valuation?.['FCF Yield']?.['LTM']) * 100;
  
  const valuationMetrics = [
    { label: 'P/E Ratio', value: pe, unit: 'x' },
    { label: 'P/S Ratio', value: ps, unit: 'x' },
    { label: 'EV/Sales', value: evSales, unit: 'x' },
    { label: 'EV/EBITDA', value: evEbitda, unit: 'x' },
    { label: 'FCF Yield', value: fcfYield, unit: '%' },
  ];

  const handleUpgrade = () => {
    router.push('/pricing?mode=upgrade');
  };

  return (
    <div className="space-y-6">
        <Card className="rounded-2xl shadow-sm">
            <CardHeader>
                <CardTitle>Relative Valuation</CardTitle>
                <CardDescription>เปรียบเทียบมูลค่าหุ้นกับค่าเฉลี่ยในอดีตหรืออุตสาหกรรม</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {valuationMetrics.map(metric => (
                        <div key={metric.label} className="bg-slate-100 rounded-xl p-4 text-center">
                            <p className="text-sm text-slate-500">{metric.label}</p>
                            <p className="text-3xl font-bold text-slate-800">
                                {metric.value !== null ? `${metric.value.toFixed(2)}${metric.unit}` : 'N/A'}
                            </p>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm relative overflow-hidden">
            <div className="absolute inset-0 bg-slate-200/50 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                 <Lock className="h-10 w-10 text-slate-500 mb-4" />
                 <h3 className="text-xl font-semibold text-slate-700">ปลดล็อคการประเมินมูลค่าขั้นสูง</h3>
                 <p className="text-slate-500 mb-6">เข้าถึงการประเมินมูลค่าที่แท้จริง (DCF Model) แบบอาจารย์ Damodaran's</p>
                 <Button className="rounded-xl" onClick={handleUpgrade}>อัพเกรดเป็น Pro</Button>
            </div>
            <CardHeader>
                <CardTitle>Damodaran's Intrinsic Value</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-100 rounded-xl p-4">
                        <p className="text-sm text-slate-500">Risk-Free Rate</p>
                        <p className="text-xl font-semibold text-slate-800">3.5%</p>
                    </div>
                    <div className="bg-slate-100 rounded-xl p-4">
                        <p className="text-sm text-slate-500">Equity Risk Premium</p>
                        <p className="text-xl font-semibold text-slate-800">5.0%</p>
                    </div>
                </div>
                <div className="text-center pt-4">
                     <p className="text-slate-500">Calculated Intrinsic Value</p>
                     <p className="text-4xl font-bold text-emerald-700">$150.75</p>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
