
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import { Logo } from '@/components/logo';

const keyMetrics = [
  {
    metric: 'Dividend Yield (อัตราผลตอบแทนปันผล)',
    description: 'บอกว่าเงินปันผลที่ได้รับคิดเป็นกี่เปอร์เซ็นต์ของราคาหุ้น เป็นจุดเริ่มต้นที่ดีในการหาหุ้นปันผล',
  },
  {
    metric: 'Payout Ratio (อัตราการจ่ายปันผล)',
    description: 'สัดส่วนเงินปันผลที่จ่ายเทียบกับกำไรของบริษัท ถ้าต่ำแปลว่ามั่นคง ถ้าสูงไปอาจเสี่ยง',
  },
  {
    metric: 'Dividend Growth (การเติบโตของปันผล)',
    description: 'บริษัทที่เพิ่มเงินปันผลได้อย่างสม่ำเสมอสะท้อนถึงธุรกิจที่แข็งแกร่งและเติบโต',
  },
  {
    metric: 'D/E Ratio (Debt-to-Equity)',
    description: 'อัตราส่วนหนี้สินต่อส่วนของผู้ถือหุ้น บอกความเสี่ยงทางการเงินของบริษัท D/E สูงอาจหมายถึงความเสี่ยงสูง',
  },
  {
    metric: 'ROE (Return on Equity)',
    description: 'ผลตอบแทนต่อส่วนของผู้ถือหุ้น บอกความสามารถในการทำกำไรของบริษัท ROE สูงและสม่ำเสมอหมายถึงบริษัทแข็งแกร่ง',
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background font-body">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <Logo className="size-6 shrink-0 text-primary" />
          <h1 className="font-body">เพาะหุ้น</h1>
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">เข้าสู่ระบบ</Link>
          </Button>
          <Button asChild>
            <Link href="/pricing">เริ่มต้นใช้งานฟรี</Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_550px] lg:gap-12 xl:grid-cols-[1fr_650px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="font-body text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    สร้างกระแสเงินสด ด้วยหุ้นปันผลคุณภาพ
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    "เพาะหุ้น" คือเครื่องมือวิเคราะห์หุ้นปันผลที่ออกแบบมาเพื่อนักลงทุนไทย ช่วยให้คุณค้นหาและประเมินหุ้นปันผลแกร่งได้อย่างมั่นใจ
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/pricing">ทดลองใช้ฟรี 30 วัน</Link>
                  </Button>
                </div>
              </div>
              <Image
                src="https://picsum.photos/seed/dividend-growth/650/550"
                width="650"
                height="550"
                alt="Dividend income chart"
                data-ai-hint="dividend growth chart"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
              />
            </div>
          </div>
        </section>

        {/* Tutorial Section */}
        <section id="tutorial" className="w-full bg-muted py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-2 lg:gap-12">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm">
                    ลงทุนอย่างเข้าใจ
                  </div>
                  <h2 className="font-body text-3xl font-bold tracking-tighter sm:text-4xl">
                    ทำไมต้องลงทุนในหุ้นปันผล?
                  </h2>
                  <p className="max-w-[600px] text-muted-foreground">
                    การลงทุนในหุ้นปันผลไม่ใช่แค่การรอรับเงิน แต่คือการเป็นเจ้าของกิจการที่แข็งแกร่งและแบ่งปันผลกำไรให้คุณอย่างสม่ำเสมอ เป็นการสร้าง Passive Income และความมั่งคั่งในระยะยาว
                  </p>
                </div>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>Key Metrics สำหรับนักลงทุนสายปันผล</CardTitle>
                  <CardDescription>
                    ตัวชี้วัดสำคัญที่ช่วยให้คุณประเมินคุณภาพของหุ้นปันผล
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {keyMetrics.map((item) => (
                    <div key={item.metric} className="flex items-start gap-3">
                      <CheckCircle className="mt-1 size-4 shrink-0 text-primary" />
                      <div>
                        <p className="font-semibold">{item.metric}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="flex items-center justify-center p-6 md:px-8 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 เพาะหุ้น. All rights reserved.</p>
      </footer>
    </div>
  );
}
