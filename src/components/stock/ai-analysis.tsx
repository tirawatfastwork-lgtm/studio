'use client';

import { useState, useEffect } from 'react';
import { WandSparkles, Briefcase, ShieldCheck, TrendingUp, AlertTriangle, FileText } from 'lucide-react';
import { getQualitativeAnalysis } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Stock } from '@/lib/types';
import { useToast } from '@/hooks/use-toaster';
import { type AnalyzeCompanyQualitativelyOutput } from '@/ai/flows/ai-powered-qualitative-analysis';

type AiAnalysisProps = {
  stock: Stock;
};

const AnalysisSection = ({ title, content, icon }: { title: string, content: string, icon: React.ReactNode }) => (
    <div className="space-y-2">
        <h3 className="font-semibold text-base flex items-center gap-2">
            {icon}
            {title}
        </h3>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
            {content}
        </p>
    </div>
);


export function AiAnalysis({ stock }: AiAnalysisProps) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalyzeCompanyQualitativelyOutput | null>(null);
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
    // Automatically start analysis when component mounts for a new stock
    if (stock.ticker) {
        handleAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stock.ticker]);

  return (
    <div className="space-y-6">
      {!analysis && !loading && (
        <Button onClick={handleAnalysis} disabled={loading}>
          <WandSparkles className="mr-2 h-4 w-4" />
          {loading ? 'กำลังวิเคราะห์...' : 'เริ่มการวิเคราะห์ธุรกิจด้วย AI'}
        </Button>
      )}
      
      {loading && (
        <div className="space-y-4 pt-4">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-5 w-1/3 mt-4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      )}

      {analysis && (
        <div className="space-y-6">
            <AnalysisSection title="รูปแบบธุรกิจ" content={analysis.businessModel} icon={<Briefcase className="h-5 w-5 text-primary"/>} />
            <AnalysisSection title="ความได้เปรียบทางการแข่งขัน" content={analysis.competitiveAdvantage} icon={<ShieldCheck className="h-5 w-5 text-primary"/>} />
            <AnalysisSection title="ปัจจัยขับเคลื่อนการเติบโต" content={analysis.growthDrivers} icon={<TrendingUp className="h-5 w-5 text-primary"/>} />
            <AnalysisSection title="ปัจจัยเสี่ยง" content={analysis.riskFactors} icon={<AlertTriangle className="h-5 w-5 text-primary"/>} />
            <AnalysisSection title="สรุปภาพรวม" content={analysis.summary} icon={<FileText className="h-5 w-5 text-primary"/>} />
        </div>
      )}
    </div>
  );
}
