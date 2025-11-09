'use client';

import Link from 'next/link';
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
import { Logo } from '@/components/logo';
import { useState } from 'react';
import { getAuth, createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup, FacebookAuthProvider } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { app } from '@/firebase/client-app';
import { GoogleIcon } from '@/components/google-icon';
import { FacebookIcon } from '@/components/facebook-icon';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = getAuth(app);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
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
      toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description: error.message,
      });
    }
    setLoading(false);
  };
  
  const handleProviderSignup = async (provider: GoogleAuthProvider | FacebookAuthProvider) => {
    setLoading(true);
    try {
      await signInWithPopup(auth, provider);
      toast({
        title: 'สมัครสมาชิกสำเร็จ',
        description: 'กำลังนำคุณไปยังแดชบอร์ด',
      });
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Provider signup error', error);
       toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description: error.message,
      });
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4 font-body">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mb-4 flex justify-center">
            <Link href="/">
              <Logo className="size-10 text-primary" />
            </Link>
          </div>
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
                <Label htmlFor="password">รหัสผ่าน</Label>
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
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="w-full" onClick={() => handleProviderSignup(new GoogleAuthProvider())} disabled={loading} type="button">
                <GoogleIcon className="mr-2 h-4 w-4" /> Google
              </Button>
               <Button variant="outline" className="w-full" onClick={() => handleProviderSignup(new FacebookAuthProvider())} disabled={loading} type="button">
                <FacebookIcon className="mr-2 h-4 w-4" /> Facebook
              </Button>
            </div>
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
