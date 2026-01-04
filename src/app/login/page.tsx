
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState, useEffect } from 'react';
import { GoogleAuthProvider, signInWithRedirect, getRedirectResult, signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toaster';
import { useAuth } from '@/firebase';
import { GoogleIcon } from '@/components/google-icon';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    };
    setLoading(true);
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          router.push('/dashboard');
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Provider login redirect error', error);
        toast({
          variant: 'destructive',
          title: 'การเข้าสู่ระบบล้มเหลว',
          description: error.message,
        });
        setLoading(false);
      });
  }, [auth, router, toast]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
        toast({
          variant: 'destructive',
          title: 'การเข้าสู่ระบบล้มเหลว',
          description: 'Firebase ยังไม่ได้ตั้งค่าอย่างถูกต้อง',
        });
        return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Login error', error);
      toast({
        variant: 'destructive',
        title: 'การเข้าสู่ระบบล้มเหลว',
        description: 'กรุณาตรวจสอบอีเมลและรหัสผ่านของคุณ หรือสมัครสมาชิกหากยังไม่มีบัญชี',
      });
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    if (!auth) {
        toast({
          variant: 'destructive',
          title: 'การเข้าสู่ระบบล้มเหลว',
          description: 'Firebase ยังไม่ได้ตั้งค่าอย่างถูกต้อง',
        });
        return;
    }
    setLoading(true);
    const provider = new GoogleAuthProvider();
    await signInWithRedirect(auth, provider);
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4 font-body">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader className="text-center">
          <Link href="/" className="mb-4 flex items-center justify-center gap-3">
            <Image src="/Gemini_Generated_Image_qii82iqii82iqii8.png" alt="เพาะหุ้น Logo" width={48} height={48} />
            <span className="text-2xl font-bold text-slate-800">เพาะหุ้น</span>
          </Link>
          <CardTitle className="text-2xl font-body">เข้าสู่ระบบ</CardTitle>
          <CardDescription>
            กรอกอีเมลและรหัสผ่านของคุณเพื่อเข้าถึงแดชบอร์ด
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <form onSubmit={handleLogin} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">อีเมล</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">รหัสผ่าน</Label>
                  <Link href="#" className="ml-auto inline-block text-sm underline">
                    ลืมรหัสผ่าน?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
              </Button>
            </form>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  หรือเข้าสู่ระบบด้วย
                </span>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={loading} type="button">
               <GoogleIcon className="mr-2 h-4 w-4" /> Google
            </Button>
          </div>
          <div className="mt-4 text-center text-sm">
            ยังไม่มีบัญชี?{' '}
            <Link href="/signup" className="underline">
              สมัครสมาชิก
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
