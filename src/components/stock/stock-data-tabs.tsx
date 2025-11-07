import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Stock } from '@/lib/types';
import { AiAnalysis } from './ai-analysis';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const FinancialsTable = ({ data }: { data: Stock['financials']['incomeStatement'] }) => (
    <div className="overflow-x-auto">
        <Table>
            <TableHeader>
                <TableRow>
                <TableHead>รายการ</TableHead>
                {data.labels.map(label => <TableHead key={label} className="text-right">{label}</TableHead>)}
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.data.map(row => (
                <TableRow key={row.metric}>
                    <TableCell className="font-medium">{row.metric}</TableCell>
                    {row.values.map((value, index) => (
                    <TableCell key={index} className="text-right font-mono">
                        {typeof value === 'number' ? value.toLocaleString() : value}
                    </TableCell>
                    ))}
                </TableRow>
                ))}
            </TableBody>
        </Table>
    </div>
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


export function StockDataTabs({ stock }: { stock: Stock }) {
  return (
    <Tabs defaultValue="overview">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="overview">ภาพรวม</TabsTrigger>
        <TabsTrigger value="financials">งบการเงิน</TabsTrigger>
        <TabsTrigger value="ratios">อัตราส่วน</TabsTrigger>
        <TabsTrigger value="dividends">เงินปันผล</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">สรุปบริษัท</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{stock.businessSummary}</p>
            <AiAnalysis stock={stock} />
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="financials" className="mt-4 space-y-4">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">งบกำไรขาดทุน</CardTitle>
            </CardHeader>
            <CardContent>
                <FinancialsTable data={stock.financials.incomeStatement} />
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">งบดุล</CardTitle>
            </CardHeader>
            <CardContent>
                <FinancialsTable data={stock.financials.balanceSheet} />
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">งบกระแสเงินสด</CardTitle>
            </CardHeader>
            <CardContent>
                <FinancialsTable data={stock.financials.cashFlow} />
            </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="ratios" className="mt-4">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">อัตราส่วนทางการเงิน</CardTitle>
            </CardHeader>
            <CardContent>
                <RatiosTable data={stock.ratios} />
            </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="dividends" className="mt-4">
      <Card>
            <CardHeader>
                <CardTitle className="font-headline">ประวัติการจ่ายเงินปันผล</CardTitle>
            </CardHeader>
            <CardContent>
                <DividendsTable data={stock.dividends} />
            </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
