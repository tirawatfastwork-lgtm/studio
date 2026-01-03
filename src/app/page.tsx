
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Logo } from '@/components/app/logo';
import { ShoppingCart } from 'lucide-react';

const affiliateBooks = [
  { title: 'The Intelligent Investor', author: 'Benjamin Graham', image: 'https://picsum.photos/seed/book1/300/450', link: '#' },
  { title: 'One Up On Wall Street', author: 'Peter Lynch', image: 'https://picsum.photos/seed/book2/300/450', link: '#' },
  { title: 'Common Stocks and Uncommon Profits', author: 'Philip Fisher', image: 'https://picsum.photos/seed/book3/300/450', link: '#' },
  { title: 'ตีแตก', author: 'ดร. นิเวศน์ เหมวชิรวรากร', image: 'https://picsum.photos/seed/book4/300/450', link: '#' },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50 font-body text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-20 items-center justify-between border-b bg-slate-50/80 px-4 backdrop-blur-sm md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Logo className="h-10" />
          <span className="text-xl font-bold text-slate-800">เพาะหุ้น</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="#features" className="text-slate-600 hover:text-emerald-700">Features</Link>
          <Link href="#articles" className="text-slate-600 hover:text-emerald-700">Articles</Link>
          <Link href="#books" className="text-slate-600 hover:text-emerald-700">Books</Link>
          <Link href="#contact" className="text-slate-600 hover:text-emerald-700">Contact</Link>
        </nav>
        <Button size="lg" className="rounded-xl bg-emerald-700 hover:bg-emerald-800" asChild>
          <Link href="/dashboard">เริ่มต้นใช้งานฟรี</Link>
        </Button>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 lg:py-40">
          <div className="container px-4 md:px-6">
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
              <div className="space-y-6">
                <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
                  เข้าใจธุรกิจ, เห็นอนาคต, ลงทุนอย่างสบายใจ
                </h1>
                <p className="max-w-2xl text-lg text-slate-600">
                  Financial Literacy ไม่ใช่เรื่องของการดูกราฟ แต่คือการเข้าใจ 'คุณค่า' ที่แท้จริงของกิจการ "เพาะหุ้น" คือเพื่อนคู่คิดที่ช่วยคุณวิเคราะห์ปัจจัยพื้นฐาน...ง่ายกว่าที่เคย
                </p>
                <Button size="lg" className="h-14 rounded-xl px-8 text-lg bg-emerald-700 hover:bg-emerald-800" asChild>
                  <Link href="/dashboard">สำรวจหุ้นและเริ่มวิเคราะห์</Link>
                </Button>
              </div>
              <div className="flex items-center justify-center">
                 <Image
                    src="https://images.unsplash.com/photo-1454942901704-3c44c11b2ad1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHxoYW5kcyUyMHBsYW50aW5nfGVufDB8fHx8MTc2MjYxNTUzM3ww&ixlib=rb-4.1.0&q=80&w=1080"
                    width="600"
                    height="400"
                    alt="A cinematic, high-detail photo of a person's hands gently planting a small green sapling in rich, dark soil. Warm golden hour sunlight filtering through the leaves, creating a hopeful and peaceful atmosphere, symbolizing long-term growth and care."
                    data-ai-hint="hands planting"
                    className="rounded-2xl object-cover shadow-lg"
                  />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full bg-white py-20 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="mx-auto max-w-4xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                แพลตฟอร์มสนับสนุนการตัดสินใจ (DSS)
              </h2>
              <p className="mt-4 text-lg text-slate-600">
                สำหรับนักลงทุนสายปัจจัยพื้นฐาน
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader>
                  <CardTitle>ใช้งานง่าย</CardTitle>
                  <CardDescription>สรุปข้อมูลงบการเงินที่ซับซ้อนให้เข้าใจง่ายในหน้าเดียว</CardDescription>
                </CardHeader>
              </Card>
              <Card className="rounded-2xl shadow-sm">
                <CardHeader>
                  <CardTitle>ไม่ต้องคำนวณเอง</CardTitle>
                  <CardDescription>ดูอัตราส่วนทางการเงินที่สำคัญพร้อมใช้งานได้ทันที</CardDescription>
                </CardHeader>
              </Card>
              <Card className="rounded-2xl shadow-sm">
                <CardHeader>
                  <CardTitle>ประเมินมูลค่าด้วยตัวคุณเอง</CardTitle>
                  <CardDescription>ปรับสมมติฐานเพื่อคำนวณมูลค่าที่แท้จริงในมุมมองของคุณ</CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* Articles Section */}
        <section id="articles" className="w-full bg-slate-50 py-20 md:py-24">
            <div className="container text-center">
                 <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">บทความการลงทุน</h2>
                 <p className="mt-4 text-lg text-slate-600">เร็วๆ นี้... เรากำลังเตรียมบทความคุณภาพเพื่อนักลงทุนทุกคน</p>
                 <Card className="mt-8 max-w-md mx-auto rounded-2xl bg-white/60">
                    <CardHeader>
                        <CardTitle className="text-slate-500">อยู่ในระหว่างจัดทำข้อมูล</CardTitle>
                    </CardHeader>
                 </Card>
            </div>
        </section>

        {/* Books Section */}
        <section id="books" className="w-full bg-white py-20 md:py-24">
          <div className="container">
            <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">แนะนำหนังสือ</h2>
            <p className="text-center mt-4 text-lg text-slate-600">เพิ่มความรู้การลงทุนด้วยหนังสือคุณภาพ</p>
            <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
              {affiliateBooks.map(book => (
                <Card key={book.title} className="group rounded-2xl shadow-sm overflow-hidden">
                  <CardContent className="p-0">
                    <Image src={book.image} alt={book.title} width={300} height={450} className="w-full object-cover transition-transform group-hover:scale-105" />
                    <div className="p-4">
                      <h3 className="font-semibold truncate">{book.title}</h3>
                      <p className="text-sm text-slate-500">{book.author}</p>
                      <Button variant="outline" size="sm" className="mt-4 w-full rounded-lg" asChild>
                        <Link href={book.link} target="_blank">
                          <ShoppingCart className="mr-2 h-4 w-4" /> ดูรายละเอียด
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="w-full bg-slate-800 text-slate-100 py-20">
            <div className="container text-center">
                <h2 className="text-3xl font-bold">ติดต่อเรา</h2>
                <p className="mt-4 text-slate-300">มีคำถามหรือข้อเสนอแนะ? อีเมลมาที่: contact@pohhoon.dev</p>
            </div>
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="container text-center text-slate-500">
          Copyright ©2026 PohHoon. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
