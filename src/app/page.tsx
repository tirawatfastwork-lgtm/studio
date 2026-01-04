import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShoppingCart } from 'lucide-react';

const affiliateBooks = [
  { title: 'The Intelligent Investor', author: 'Benjamin Graham', image: 'https://picsum.photos/seed/book1/300/450', link: '#' },
  { title: 'One Up On Wall Street', author: 'Peter Lynch', image: 'https://down-th.img.susercontent.com/file/sg-11134201-821fb-mh743hyriwi472.webp', link: 'https://s.shopee.co.th/3LKIyTNOV6' },
  { title: 'Mastering The Market Cycle', author: 'Howard Marks', image: 'https://down-th.img.susercontent.com/file/de8e90061fedb2f8a4db8f30fec503e1.webp', link: 'https://s.shopee.co.th/4fpgZMy8kT' },
  { title: 'ตีแตก', author: 'ดร. นิเวศน์ เหมวชิรวรากร', image: 'https://picsum.photos/seed/book4/300/450', link: '#' },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50 font-body text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-20 items-center justify-between border-b bg-slate-50/80 px-4 backdrop-blur-sm md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/Gemini_Generated_Image_qii82iqii82iqii8.png" alt="เพาะหุ้น Logo" width={48} height={48} />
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
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl md:text-4xl leading-loose">
                  หยุดเดา... แล้วเริ่ม 'เพาะ' อย่างถูกวิธี เปลี่ยนข้อมูลมหาศาล เป็นโอกาสที่จับต้องได้
                </h1>
                <p className="max-w-2xl text-lg text-slate-600">
                  ราคาหุ้นอาจมีขึ้นมีลง แต่ 'คุณภาพกิจการ' คือเข็มทิศที่แท้จริง เราออกแบบ "เพาะหุ้น" มาเพื่อนักลงทุนรายย่อยที่ต้องการข้ามผ่านความซับซ้อนของงบการเงิน ด้วยระบบ Decision Support ที่ช่วยสรุปความแข็งแกร่งของธุรกิจให้คุณเห็นในทันที ลงทุนอย่างมีหลักการ สบายใจในทุกสภาวะตลาด
                </p>
                <Button size="lg" className="h-14 rounded-xl px-8 text-lg bg-emerald-700 hover:bg-emerald-800" asChild>
                  <Link href="/dashboard">สำรวจหุ้นและเริ่มวิเคราะห์</Link>
                </Button>
              </div>
              <div className="flex items-center justify-center">
                 <Image
                    src="https://picsum.photos/seed/growth-chart/600/400"
                    width="600"
                    height="400"
                    alt="An abstract image symbolizing growth investment. A stylized, glowing stock chart line graph moves upwards, and at its peak, a small, vibrant green sapling is sprouting, with digital leaves made of light particles. The background is a clean, modern, slightly out-of-focus financial data screen."
                    data-ai-hint="stock growth"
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
                  <CardTitle>การประเมินมูลค่า</CardTitle>
                  <CardDescription>เครื่องมือช่วยตัดสินใจ ที่บอกได้ทันทีว่าหุ้นถูกหรือแพงโดยไม่ต้องคำนวณเอง</CardDescription>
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
              {affiliateBooks.map((book) => (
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
