import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import { Logo } from '@/components/logo';

const keyMetrics = [
  {
    metric: 'P/E Ratio (Price-to-Earnings)',
    description: 'บอกว่าเราจ่ายเงินซื้อหุ้นกี่บาทสำหรับทุกๆ 1 บาทของกำไรบริษัท P/E ต่ำอาจหมายถึงหุ้นราคาถูก',
  },
  {
    metric: 'P/BV Ratio (Price-to-Book Value)',
    description: 'เทียบราคาหุ้นกับมูลค่าทางบัญชีของบริษัท เหมาะกับการประเมินหุ้นในกลุ่มอุตสาหกรรมหนักหรือธนาคาร',
  },
  {
    metric: 'D/E Ratio (Debt-to-Equity)',
    description: 'อัตราส่วนหนี้สินต่อส่วนของผู้ถือหุ้น บอกความเสี่ยงทางการเงินของบริษัท D/E สูงอาจหมายถึงความเสี่ยงสูง',
  },
  {
    metric: 'ROE (Return on Equity)',
    description: 'ผลตอบแทนต่อส่วนของผู้ถือหุ้น บอกความสามารถในการทำกำไรของบริษัท ROE สูงและสม่ำเสมอหมายถึงบริษัทแข็งแกร่ง',
  },
  {
    metric: 'EPS Growth (Earnings Per Share Growth)',
    description: 'การเติบโตของกำไรต่อหุ้น เป็นสัญญาณสำคัญที่บอกว่าบริษัทกำลังเติบโตและมีแนวโน้มที่ดีในอนาคต',
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background font-body">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <Link href="/" className="flex items-center gap-2 font-headline text-lg font-semibold">
          <Logo className="size-6 shrink-0 text-primary" />
          <h1>AlphaKit.ai</h1>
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
                  <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    ปลดล็อกศักยภาพการลงทุน ด้วยข้อมูลเชิงลึก
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    AlphaKit.ai คือแพลตฟอร์มวิเคราะห์หุ้น US สำหรับนักลงทุนสายพื้นฐาน ที่จะช่วยให้คุณตัดสินใจลงทุนอย่างมั่นใจ
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/pricing">ทดลองใช้ฟรี 30 วัน</Link>
                  </Button>
                </div>
              </div>
              <Image
                src="https://picsum.photos/seed/invest-chart/650/550"
                width="650"
                height="550"
                alt="Infographic about investing"
                data-ai-hint="investment infographic"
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
                    สำหรับนักลงทุนมือใหม่
                  </div>
                  <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl">
                    ทำไมต้องวิเคราะห์พื้นฐานหุ้น?
                  </h2>
                  <p className="max-w-[600px] text-muted-foreground">
                    การลงทุนไม่ใช่การเสี่ยงโชค แต่คือการเป็นเจ้าของกิจการ การวิเคราะห์ปัจจัยพื้นฐานเปรียบเสมือนการตรวจสุขภาพของบริษัท ช่วยให้เราเข้าใจธุรกิจ, ความสามารถในการแข่งขัน, และศักยภาพการเติบโต เพื่อลงทุนในบริษัทที่ดีในราคาที่เหมาะสม
                  </p>
                </div>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>Key Metrics ที่ต้องรู้</CardTitle>
                  <CardDescription>
                    ตัวชี้วัดสำคัญที่ช่วยให้คุณประเมินสุขภาพทางการเงินของบริษัท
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
        <p className="text-xs text-muted-foreground">&copy; 2024 AlphaKit.ai. All rights reserved.</p>
      </footer>
    </div>
  );
}
