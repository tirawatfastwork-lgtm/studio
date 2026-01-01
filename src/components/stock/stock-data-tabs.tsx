'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Stock, NewsArticle } from "@/lib/types";
import { AiAnalysis } from "./ai-analysis";
import { LatestNews } from "./latest-news";
import { ExecutiveAnalysis } from "./executive-analysis";

type StockDataTabsProps = {
    stock: Stock;
    news: NewsArticle[];
    newsError?: string;
    newsLoading: boolean;
};

export function StockDataTabs({ stock, news, newsError, newsLoading }: StockDataTabsProps) {
    
    if (!stock) {
        return <div className="p-4 text-center">กำลังโหลดข้อมูล...</div>;
    }

    return (
        <Tabs defaultValue="analysis" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="analysis">บทวิเคราะห์ธุรกิจ AI</TabsTrigger>
                <TabsTrigger value="news">ข่าวล่าสุด</TabsTrigger>
                <TabsTrigger value="executives">บทวิเคราะห์ผู้บริหาร</TabsTrigger>
            </TabsList>
            <TabsContent value="analysis">
                <Card>
                    <CardHeader>
                        <CardTitle>บทวิเคราะห์ธุรกิจด้วย AI</CardTitle>
                        <CardDescription>
                            AI ช่วยวิเคราะห์ปัจจัยเชิงคุณภาพของ {stock.ticker} เพื่อให้เห็นภาพรวมของธุรกิจ
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                       <AiAnalysis stock={stock} />
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="news">
                <Card>
                    <CardHeader>
                        <CardTitle>ข่าวล่าสุด</CardTitle>
                        <CardDescription>ข่าวที่เกี่ยวข้องล่าสุดสำหรับ {stock.ticker}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {newsLoading ? (
                             <p>กำลังโหลดข่าว...</p>
                        ) : (
                            <LatestNews news={news} error={newsError} />
                        )}
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="executives">
                <Card>
                    <CardHeader>
                        <CardTitle>บทวิเคราะห์ผู้บริหาร</CardTitle>
                        <CardDescription>
                            AI ช่วยวิเคราะห์ทีมผู้บริหารของ {stock.ticker}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <ExecutiveAnalysis stock={stock} />
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
}
