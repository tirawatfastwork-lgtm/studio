'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser } from '@/firebase';
import { Skeleton } from '../ui/skeleton';
import { Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toaster';


export function ProfileCard() {
  const { user, loading } = useUser();
  const { toast } = useToast();

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const handleUploadClick = () => {
    // This would trigger a file input click
    toast({
        title: "ฟีเจอร์เร็วๆ นี้",
        description: "ฟังก์ชันอัปโหลดรูปโปรไฟล์จะพร้อมใช้งานเร็วๆ นี้",
    })
  };

  if (loading) {
    return (
        <Card className="rounded-xl border-slate-800 bg-slate-900/50">
            <CardHeader>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-4">
                    <Skeleton className="h-16 w-16 rounded-full" />
                    <Skeleton className="h-10 w-28" />
                </div>
            </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-xl border-slate-800 bg-slate-900/50">
      <CardHeader>
        <CardTitle>โปรไฟล์</CardTitle>
        <CardDescription>
          นี่คือข้อมูลโปรไฟล์สาธารณะของคุณ
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            {user?.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User avatar'} />}
            <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
          </Avatar>
          <Button variant="outline" onClick={handleUploadClick}>
            <Upload className="mr-2 h-4 w-4" />
            เปลี่ยนรูปภาพ
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
