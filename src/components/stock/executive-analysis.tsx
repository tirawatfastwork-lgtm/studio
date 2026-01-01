'use client';

import { useState, useEffect } from 'react';
import { WandSparkles } from 'lucide-react';
import { getExecutiveAnalysis as getExecutiveAnalysisAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Stock } from '@/lib/types';
import { useToast } from '@/hooks/use-toaster';
import type { ExecutiveAnalysisOutput } from '@/ai/flows/executive-analysis';


type ExecutiveAnalysisProps = {
  stock: Stock;
};

export function ExecutiveAnalysis({ stock }: ExecutiveAnalysisProps) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ExecutiveAnalysisOutput | null>(null);
  const { toast } = useToast();

  const handleAnalysis = async () => {
    setLoading(true);
    setAnalysis(null);
    const result = await getExecutiveAnalysisAction({
      companyName: stock.companyName,
      ticker: stock.ticker,
    });
    setLoading(false);
    if (result.success && result.analysis) {
      setAnalysis(result.analysis);
    } else {
      toast({
        variant: 'destructive',
        title: 'เกิดข้อผิดพลาด',
        description: result.error,
      });
    }
  };

  useEffect(() => {
    if(stock.ticker) {
        handleAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stock.ticker]);

  return (
    <div className="space-y-4">
       {!analysis && !loading && (
        <Button onClick={handleAnalysis} disabled={loading}>
          <WandSparkles className="mr-2 h-4 w-4" />
          {loading ? 'กำลังวิเคราะห์...' : 'เริ่มการวิเคราะห์ผู้บริหารด้วย AI'}
        </Button>
      )}

      {loading && (
        <div className="space-y-4 pt-4">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      )}

      {analysis && (
        <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
          {analysis.executiveAnalysis}
        </div>
      )}
    </div>
  );
}
