'use client';

import { useState, useEffect } from 'react';
import { WandSparkles } from 'lucide-react';
import { getQualitativeAnalysis } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { Stock } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

type AiAnalysisProps = {
  stock: Stock;
};

export function AiAnalysis({ stock }: AiAnalysisProps) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const { toast } = useToast();

  const handleAnalysis = async () => {
    setLoading(true);
    setAnalysis(null);
    const result = await getQualitativeAnalysis({
      companyName: stock.companyName,
      ticker: stock.ticker,
      businessSummary: stock.businessSummary,
    });
    setLoading(false);
    if (result.success) {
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
    handleAnalysis();
  }, []);

  return (
    <div className="space-y-4">
      {!analysis && !loading && (
        <Button onClick={handleAnalysis} disabled={loading}>
          <WandSparkles className="mr-2 h-4 w-4" />
          {loading ? 'กำลังวิเคราะห์...' : 'เริ่มการวิเคราะห์เชิงคุณภาพด้วย AI'}
        </Button>
      )}
      
      {loading && (
        <div className="space-y-2 pt-4">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      )}

      {analysis && (
        <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: analysis.replace(/\n/g, '<br />') }} />
      )}
    </div>
  );
}
