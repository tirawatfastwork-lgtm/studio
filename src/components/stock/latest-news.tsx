'use client';

import type { NewsArticle } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ExternalLink, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { th } from 'date-fns/locale';
import { Alert, AlertTitle } from '../ui/alert';

export function LatestNews({ news, error }: { news: NewsArticle[], error?: string }) {
  if (error) {
    return (
       <Alert variant="default" className="border-amber-500/50 text-amber-500 dark:border-amber-500 [&>svg]:text-amber-500">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>ไม่สามารถโหลดข่าวได้</AlertTitle>
        <CardDescription>
          ฟีเจอร์นี้ต้องใช้ NEWS_API_KEY โปรดตรวจสอบการตั้งค่าของคุณ
        </CardDescription>
      </Alert>
    )
  }
  
  if (!news || news.length === 0) {
    return <p>ไม่พบข่าวล่าสุดสำหรับหุ้นตัวนี้</p>;
  }

  return (
    <div className="space-y-4">
      {news.map((article, index) => (
        <Card key={index}>
          <CardHeader>
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
              <CardTitle className="text-lg font-headline leading-tight flex items-start gap-2">
                <ExternalLink className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                <span>{article.title}</span>
              </CardTitle>
            </a>
             <CardDescription className="text-xs">
              {article.source.name} &bull;{' '}
              {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true, locale: th })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground line-clamp-3">{article.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
