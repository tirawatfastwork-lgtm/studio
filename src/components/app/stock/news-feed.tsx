'use client';

import { useState, useEffect } from 'react';
import type { NewsArticle } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { th } from 'date-fns/locale';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { getStockNews } from '@/lib/actions';

// Helper function to safely parse dates
function parseDate(dateString: string | undefined): Date {
    if (!dateString) return new Date();
    try {
        // Standard ISO 8601 format from NewsAPI
        return new Date(dateString);
    } catch (e) {
        return new Date();
    }
}

export function NewsFeed({ ticker }: { ticker: string }) {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ticker) return;

    const fetchNews = async () => {
      setLoading(true);
      setError(null);
      
      const result = await getStockNews(ticker);
      
      if (result.success && result.articles) {
        setNews(result.articles.slice(0, 5)); // Limit to 5 articles
      } else {
        setError(result.error || 'เกิดข้อผิดพลาดในการดึงข้อมูลข่าว');
        setNews([]);
      }
      
      setLoading(false);
    };

    fetchNews();
  }, [ticker]);

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="rounded-2xl shadow-sm">
            <CardHeader>
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-1/4 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="bg-rose-50 border-rose-200">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>เกิดข้อผิดพลาด</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }
  
  if (news.length === 0) {
    return <p className="text-slate-500">ไม่พบข่าวล่าสุดสำหรับหุ้นตัวนี้</p>;
  }

  return (
    <div className="space-y-4">
      {news.map((article, index) => (
        <Card key={index} className="rounded-2xl shadow-sm transition-shadow hover:shadow-md">
          <CardHeader>
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="group">
              <CardTitle className="text-base font-semibold text-slate-800 group-hover:text-emerald-700">
                {article.title}
              </CardTitle>
            </a>
            <CardDescription className="text-xs pt-1">
              <span className="font-medium">{article.source.name}</span> &bull;{' '}
              {article.publishedAt ? formatDistanceToNow(parseDate(article.publishedAt), { addSuffix: true, locale: th }) : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 line-clamp-3">{article.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
