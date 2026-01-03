'use client';

import { useState, useEffect } from 'react';
import type { NewsArticle } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { th } from 'date-fns/locale';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

// Helper function to safely parse dates
function parseDate(dateString: string | undefined): Date {
    if (!dateString) return new Date();
    // Example format: "20240722T043000"
    if (dateString.length < 14) return new Date();
    try {
        const year = parseInt(dateString.substring(0, 4), 10);
        const month = parseInt(dateString.substring(4, 6), 10) - 1;
        const day = parseInt(dateString.substring(6, 8), 10);
        const hour = parseInt(dateString.substring(9, 11), 10);
        const minute = parseInt(dateString.substring(11, 13), 10);
        return new Date(year, month, day, hour, minute);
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
    
    const API_KEY = process.env.NEXT_PUBLIC_NEWS_API_KEY;
    if (!API_KEY) {
        setError('NEWS_API_KEY is not configured in environment variables.');
        setLoading(false);
        return;
    }
    
    const url = `https://newsapi.org/v2/everything?q=${ticker}&apiKey=${API_KEY}`;
    
    setLoading(true);
    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'error') {
          setError(data.message || 'Could not fetch news.');
        } else if (data.articles && Array.isArray(data.articles)) {
          setNews(data.articles.slice(0, 5)); // Limit to 5 articles
        } else {
          setNews([]);
        }
      })
      .catch(() => setError('เกิดข้อผิดพลาดในการเชื่อมต่อกับ News API'))
      .finally(() => setLoading(false));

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
              {article.publishedAt ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true, locale: th }) : ''}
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
