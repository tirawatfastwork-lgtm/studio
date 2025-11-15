'use client';

import type { NewsArticle } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ExternalLink, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { th } from 'date-fns/locale';
import { Alert, AlertTitle } from '../ui/alert';

function parseDate(dateString: string) {
    // Format: "20240722T043000"
    if (dateString.length < 12) return new Date(); // Invalid format
    const year = parseInt(dateString.substring(0, 4));
    const month = parseInt(dateString.substring(4, 6)) - 1; // Month is 0-indexed
    const day = parseInt(dateString.substring(6, 8));
    const hour = parseInt(dateString.substring(9, 11));
    const minute = parseInt(dateString.substring(11, 13));
    return new Date(year, month, day, hour, minute);
}


export function LatestNews({ news, error }: { news: NewsArticle[], error?: string }) {
  if (error) {
    return (
       <Alert variant="default" className="border-amber-500/50 text-amber-500 dark:border-amber-500 [&>svg]:text-amber-500">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>ไม่สามารถโหลดข่าวได้</AlertTitle>
        <CardDescription>
          {error}
        </CardDescription>
      </Alert>
    )
  }
  
  if (!news || news.length === 0) {
    return <p className="text-muted-foreground text-sm">ไม่พบข่าวล่าสุดสำหรับหุ้นตัวนี้</p>;
  }

  return (
    <div className="space-y-4">
      {news.map((article, index) => (
        <Card key={index}>
          <CardHeader>
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
              <CardTitle className="text-lg leading-tight flex items-start gap-2">
                <ExternalLink className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                <span>{article.title}</span>
              </CardTitle>
            </a>
             <CardDescription className="text-xs pt-1">
              {article.source} &bull;{' '}
              {formatDistanceToNow(parseDate(article.time_published), { addSuffix: true, locale: th })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground line-clamp-3">{article.summary}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
