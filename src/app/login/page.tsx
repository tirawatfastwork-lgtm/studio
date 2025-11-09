'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/logo';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4 font-body">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mb-4 flex justify-center">
            <Link href="/">
              <Logo className="size-10 text-primary" />
            </Link>
          </div>
          <CardTitle className="text-2xl font-body">เข้าสู่ระบบ AlphaKit.ai</CardTitle>
          <CardDescription>
            กรอกอีเมลและรหัสผ่านของคุณเพื่อเข้าถึงแดชบอร์ด
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">อีเมล</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                required
                defaultValue="investor@alphakit.ai"
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">รหัสผ่าน</Label>
                <Link href="#" className="ml-auto inline-block text-sm underline">
                  ลืมรหัสผ่าน?
                </Link>
              </div>
              <Input id="password" type="password" required defaultValue="password123" />
            </div>
            <Button type="submit" className="w-full" asChild>
              <Link href="/dashboard">เข้าสู่ระบบ</Link>
            </Button>
            <Button variant="outline" className="w-full">
              เข้าสู่ระบบด้วย Google
            </Button>
          </div>
          <div className="mt-4 text-center text-sm">
            ยังไม่มีบัญชี?{' '}
            <Link href="/pricing" className="underline">
              สมัครสมาชิก
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
