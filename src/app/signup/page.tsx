
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toaster';
import { useAuth } from '@/firebase';
import { GoogleIcon } from '@/components/google-icon';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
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
    }
    setLoading(true);
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          toast({
            title: 'สมัครสมาชิกสำเร็จ',
            description: 'กำลังนำคุณไปยังแดชบอร์ด',
          });
          router.push('/dashboard');
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Provider signup redirect error', error);
        toast({
          variant: 'destructive',
          title: 'Signup Failed',
          description: error.message,
        });
        setLoading(false);
      });
  }, [auth, router, toast]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
        toast({
          variant: 'destructive',
          title: 'การสมัครสมาชิกล้มเหลว',
          description: 'Firebase ยังไม่ได้ตั้งค่าอย่างถูกต้อง',
        });
        return;
    }
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: fullName,
        });
      }
      toast({
        title: 'สมัครสมาชิกสำเร็จ',
        description: 'กำลังนำคุณไปยังแดชบอร์ด',
      });
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Signup error', error);
      let title = 'การสมัครสมาชิกผิดพลาด';
      let description = 'เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง';

      if (error.code === 'auth/email-already-in-use') {
        title = 'อีเมลนี้ถูกใช้งานแล้ว';
        description = 'อีเมลนี้ได้ลงทะเบียนไว้แล้ว กรุณาเข้าสู่ระบบแทน';
      } else if (error.code === 'auth/weak-password') {
        title = 'รหัสผ่านไม่ปลอดภัย';
        description = 'รหัสผ่านควรมีความยาวอย่างน้อย 6 ตัวอักษร';
      } else {
        description = error.message;
      }
      
      toast({
        variant: 'destructive',
        title: title,
        description: description,
      });
    }
    setLoading(false);
  };
  
  const handleGoogleSignup = async () => {
     if (!auth) {
        toast({
          variant: 'destructive',
          title: 'การสมัครสมาชิกล้มเหลว',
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
          <CardTitle className="text-2xl font-body">สร้างบัญชีใหม่</CardTitle>
          <CardDescription>
            กรอกข้อมูลเพื่อเริ่มต้นทดลองใช้ AlphaKit.ai ฟรี
          </CardDescription>
        </CardHeader>
        <CardContent>
           <div className="grid gap-4">
            <form onSubmit={handleSignup} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="full-name">ชื่อ-นามสกุล</Label>
                <Input 
                  id="full-name" 
                  placeholder="นักลงทุน สายพื้นฐาน" 
                  required 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={loading}
                />
              </div>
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
                <Label htmlFor="password">รหัสผ่าน</Label>                <Input 
                  id="password" 
                  type="password" 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'กำลังสร้างบัญชี...' : 'สมัครสมาชิก'}
              </Button>
            </form>
             <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  หรือสมัครด้วย
                </span>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={handleGoogleSignup} disabled={loading} type="button">
              <GoogleIcon className="mr-2 h-4 w-4" /> Google
            </Button>
          </div>
          <div className="mt-4 text-center text-sm">
            มีบัญชีอยู่แล้ว?{' '}
            <Link href="/login" className="underline">
              เข้าสู่ระบบ
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
