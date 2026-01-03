'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TreeDeciduous, Package, Sprout } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type PohHoonScoreProps = {
  score: number;
};

export function PohHoonScore({ score }: PohHoonScoreProps) {
  const getScoreDetails = () => {
    if (score > 70) {
      return {
        label: 'หุ้นเติบโตเต็มที่',
        icon: <TreeDeciduous className="h-10 w-10 text-emerald-600" />,
        color: 'text-emerald-700',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        tooltip: 'หุ้นคุณภาพเยี่ยม มีพื้นฐานแข็งแกร่งและเติบโตอย่างสม่ำเสมอ'
      };
    }
    if (score > 50) {
      return {
        label: 'หุ้นกำลังเติบโต',
        icon: <Sprout className="h-10 w-10 text-amber-600" />,
        color: 'text-amber-700',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        tooltip: 'หุ้นคุณภาพดี อยู่ในช่วงเติบโต มีโอกาสพัฒนาเป็นหุ้นชั้นยอด'
      };
    }
    return {
      label: 'หุ้นรอการพิสูจน์',
      icon: <Package className="h-10 w-10 text-slate-500" />,
      color: 'text-slate-600',
      bgColor: 'bg-slate-100',
      borderColor: 'border-slate-200',
      tooltip: 'หุ้นที่ยังต้องใช้เวลาในการพิสูจน์ตัวเอง หรือมีความเสี่ยงที่ต้องพิจารณา'
    };
  };

  const details = getScoreDetails();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
            <Card className={cn("rounded-2xl shadow-sm", details.bgColor, details.borderColor)}>
              <CardContent className="p-4 flex items-center gap-6">
                <div className={cn("p-4 rounded-xl", details.bgColor)}>
                    {details.icon}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">PohHoon Score</p>
                  <p className={cn("text-2xl font-bold", details.color)}>{score.toFixed(0)} / 100</p>
                </div>
                 <div className="ml-auto text-right">
                    <p className={cn("text-lg font-semibold", details.color)}>{details.label}</p>
                 </div>
              </CardContent>
            </Card>
        </TooltipTrigger>
        <TooltipContent>
          <p>{details.tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
