import type { Stock } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowDown, ArrowUp, Info, Minus } from 'lucide-react';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

const RatioTile = ({ label, value, growth, tooltip }: { label: string; value: string | number; growth?: number, tooltip: string }) => {
  const hasGrowth = typeof growth === 'number' && !isNaN(growth);
  const isPositive = hasGrowth && growth >= 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
         <TooltipProvider>
            <Tooltip>
                <TooltipTrigger className="flex items-center gap-1">
                    <CardTitle className="text-sm font-medium">{label}</CardTitle>
                    <Info className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent side="top" align="start">
                    <p>{tooltip}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
        {hasGrowth && (
           isPositive ? <ArrowUp className="h-4 w-4 text-green-500" /> : <ArrowDown className="h-4 w-4 text-red-500" />
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {hasGrowth && (
          <p className="text-xs text-muted-foreground">
            <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
              {growth.toFixed(1)}%
            </span>
            &nbsp; YoY
          </p>
        )}
      </CardContent>
    </Card>
  );
};

type RatiosGridProps = {
  stock: Stock;
};

export function RatiosGrid({ stock }: RatiosGridProps) {
  const ratios = [
    { label: 'P/E Ratio', value: stock.peRatio?.toFixed(2) ?? 'N/A', tooltip: 'อัตราส่วนราคาต่อกำไร: บอกว่านักลงทุนยินดีจ่ายเงินซื้อหุ้นกี่เท่าของกำไรสุทธิต่อหุ้นของบริษัท' },
    { label: 'PEG Ratio', value: stock.pegRatio?.toFixed(2) ?? 'N/A', tooltip: 'อัตราส่วนราคาต่อการเติบโตของกำไร: วัดความถูกแพงของหุ้นโดยเทียบ P/E กับการเติบโตของกำไร (ค่าต่ำกว่า 1 อาจดี)' },
    { label: 'P/S Ratio', value: stock.psRatio?.toFixed(2) ?? 'N/A', tooltip: 'อัตราส่วนราคาต่อยอดขาย: บอกว่านักลงทุนยินดีจ่ายเงินกี่เท่าของยอดขายต่อหุ้น' },
    { label: 'EPS Growth', value: `${stock.epsGrowth?.toFixed(1) ?? 'N/A'}%`, growth: stock.epsGrowth, tooltip: 'การเติบโตของกำไรต่อหุ้น (YoY): แสดงการเติบโตของกำไรต่อหุ้นเทียบกับปีก่อน' },
    { label: 'Dividend Yield', value: `${stock.dividendYield?.toFixed(2) ?? 'N/A'}%`, tooltip: 'อัตราผลตอบแทนจากเงินปันผล: บอกว่านักลงทุนจะได้รับเงินปันผลคิดเป็นกี่เปอร์เซ็นต์ของราคาหุ้น' },
    { label: 'Payout Ratio', value: `${stock.payoutRatio?.toFixed(1) ?? 'N/A'}%`, tooltip: 'อัตราการจ่ายเงินปันผล: สัดส่วนของกำไรที่บริษัทนำมาจ่ายเป็นเงินปันผล' },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {ratios.map((ratio) => (
        <RatioTile key={ratio.label} {...ratio} />
      ))}
    </div>
  );
}
