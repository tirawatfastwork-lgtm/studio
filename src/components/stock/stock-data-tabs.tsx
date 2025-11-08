import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Stock, NewsArticle } from '@/lib/types';
import { AiAnalysis } from './ai-analysis';
import { ExecutiveAnalysis } from './executive-analysis';
import { LatestNews } from './latest-news';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const FinancialsTable = ({ data, title }: { data: Stock['financials']['incomeStatement'], title: string }) => (
    <Card>
      <CardHeader>
          <CardTitle className="font-headline">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>รายการ (ล้าน USD)</TableHead>
                    {data.labels.map(label => <TableHead key={label} className="text-right">{label}</TableHead>)}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.data.map(row => (
                    <TableRow key={row.metric}>
                        <TableCell className="font-medium">{row.metric}</TableCell>
                        {row.values.map((value, index) => (
                        <TableCell key={index} className="text-right font-mono">
                            {typeof value === 'number' ? value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }) : value}
                        </TableCell>
                        ))}
                    </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
      </CardContent>
    </Card>
);

const RatiosTable = ({ data }: { data: Stock['ratios'] }) => (
    <div className="space-y-4">
      {data.map(category => (
        <div key={category.category}>
          <h3 className="text-lg font-semibold mb-2 font-headline">{category.category}</h3>
          <div className="rounded-md border">
            <Table>
              <TableBody>
                {category.ratios.map(ratio => (
                  <TableRow key={ratio.metric}>
                    <TableCell className="font-medium">{ratio.metric}</TableCell>
                    <TableCell className="text-right font-mono">{ratio.value}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ))}
    </div>
);

const DividendsTable = ({ data }: { data: Stock['dividends'] }) => (
    <Table>
        <TableHeader>
            <TableRow>
                <TableHead>วันที่จ่าย</TableHead>
                <TableHead className="text-right">เงินปันผลต่อหุ้น</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
            {data.map(div => (
            <TableRow key={div.date}>
                <TableCell>{new Date(div.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</TableCell>
                <TableCell className="text-right font-mono">${div.dividend.toFixed(2)}</TableCell>
            </TableRow>
            ))}
        </TableBody>
    </Table>
);


export function StockDataTabs({ stock, news, newsError }: { stock: Stock, news: NewsArticle[], newsError?: string }) {
  const hasFinancials = stock.financials.incomeStatement.data.length > 0 ||
                        stock.financials.balanceSheet.data.length > 0 ||
                        stock.financials.cashFlow.data.length > 0;

  return (
    <Tabs defaultValue="overview">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="overview">ภาพรวม</TabsTrigger>
        <TabsTrigger value="analysis">บทวิเคราะห์ AI</TabsTrigger>
        <TabsTrigger value="news">ข่าวล่าสุด</TabsTrigger>
        <TabsTrigger value="financials" disabled={!hasFinancials}>งบการเงิน</TabsTrigger>
        <TabsTrigger value="ratios" disabled={stock.ratios.length === 0}>อัตราส่วน</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">สรุปบริษัท</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{stock.businessSummary}</p>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="analysis" className="mt-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">การวิเคราะห์เชิงคุณภาพด้วย AI</CardTitle>
          </CardHeader>
          <CardContent>
            <AiAnalysis stock={stock} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">บทวิเคราะห์ผู้บริหารด้วย AI</CardTitle>
          </CardHeader>
          <CardContent>
            <ExecutiveAnalysis stock={stock} />
          </CardContent>
        </Card>
      </TabsContent>
       <TabsContent value="news" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">ข่าวล่าสุด</CardTitle>
          </CardHeader>
          <CardContent>
            <LatestNews news={news} error={newsError} />
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="financials" className="mt-4 space-y-4">
        {stock.financials.incomeStatement.data.length > 0 && <FinancialsTable data={stock.financials.incomeStatement} title="งบกำไรขาดทุน" />}
        {stock.financials.balanceSheet.data.length > 0 && <FinancialsTable data={stock.financials.balanceSheet} title="งบดุล" />}
        {stock.financials.cashFlow.data.length > 0 && <FinancialsTable data={stock.financials.cashFlow} title="งบกระแสเงินสด" />}
        {!hasFinancials && <p>ไม่มีข้อมูลงบการเงินสำหรับหุ้นตัวนี้</p>}
      </TabsContent>
      <TabsContent value="ratios" className="mt-4">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">อัตราส่วนทางการเงิน</CardTitle>
            </CardHeader>
            <CardContent>
                <RatiosTable data={stock.ratios} />
                 {stock.ratios.length === 0 && <p>ไม่มีข้อมูลอัตราส่วนสำหรับหุ้นตัวนี้</p>}
            </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
