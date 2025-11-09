import type { Stock } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowDown, ArrowUp, Info, Minus } from 'lucide-react';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

const formatNumber = (num: number | null | undefined): string => {
  if (num === null || num === undefined) return 'N/A';
  if (num >= 1e12) {
    return `${(num / 1e12).toFixed(2)}T`;
  }
  if (num >= 1e9) {
    return `${(num / 1e9).toFixed(2)}B`;
  }
  if (num >= 1e6) {
    return `${(num / 1e6).toFixed(2)}M`;
  }
  return num.toString();
};

const RatioTile = ({ label, value, growth, tooltip, unit = '' }: { label: string; value: string | number; growth?: number, tooltip: string, unit?: string }) => {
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
                    <p className="max-w-xs">{tooltip}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
         {hasGrowth && (
           isPositive ? <ArrowUp className="h-4 w-4 text-green-500" /> : <ArrowDown className="h-4 w-4 text-red-500" />
        )}
      </CardHeader>
      <CardContent>
        <div className="text-xl font-bold">{value}{unit}</div>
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
  
  const getLatestFinancial = (financials: { metric: string; values: (string | number)[] }[], metricName: string) => {
    const metric = financials.find(d => d.metric === metricName);
    return metric && typeof metric.values[0] === 'number' ? metric.values[0] : null;
  };
  
  const revenue = getLatestFinancial(stock.financials.incomeStatement.data, 'Total Revenue');
  const netIncome = getLatestFinancial(stock.financials.incomeStatement.data, 'Net Income');
  
  const ratios = [
    { label: 'Revenue', value: formatNumber(revenue), tooltip: 'รายได้รวมของบริษัทในรอบบัญชีล่าสุด (หน่วย: USD)', unit: '$' },
    { label: 'Net Income', value: formatNumber(netIncome), tooltip: 'กำไรสุทธิหลังหักค่าใช้จ่ายทั้งหมด (หน่วย: USD)', unit: '$' },
    { label: 'P/E Ratio', value: stock.peRatio?.toFixed(2) ?? 'N/A', tooltip: 'อัตราส่วนราคาต่อกำไร: บอกว่านักลงทุนยินดีจ่ายเงินซื้อหุ้นกี่เท่าของกำไรสุทธิต่อหุ้นของบริษัท' },
    { label: 'PEG Ratio', value: stock.pegRatio?.toFixed(2) ?? 'N/A', tooltip: 'อัตราส่วนราคาต่อการเติบโตของกำไร: วัดความถูกแพงของหุ้นโดยเทียบ P/E กับการเติบโตของกำไร (ค่าต่ำกว่า 1 อาจดี)' },
    { label: 'P/S Ratio', value: stock.psRatio?.toFixed(2) ?? 'N/A', tooltip: 'อัตราส่วนราคาต่อยอดขาย: บอกว่านักลงทุนยินดีจ่ายเงินกี่เท่าของยอดขายต่อหุ้น' },
    { label: 'EPS', value: stock.eps?.toFixed(2) ?? 'N/A', tooltip: 'กำไรต่อหุ้น (Earnings Per Share)', unit: '$' },
    { label: 'Dividend Yield', value: stock.dividendYield?.toFixed(2) ?? 'N/A', tooltip: 'อัตราผลตอบแทนจากเงินปันผล: บอกว่านักลงทุนจะได้รับเงินปันผลคิดเป็นกี่เปอร์เซ็นต์ของราคาหุ้น', unit: '%' },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
      {ratios.map((ratio) => (
        <RatioTile key={ratio.label} {...ratio} value={`${ratio.value}`} />
      ))}
    </div>
  );
}
