
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Star, Check, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toaster';
import { cn } from '@/lib/utils';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { doc, setDoc, deleteDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function AddToWatchlistButton({ ticker }: { ticker: string }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isAdded, setIsAdded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const watchlistRef = useMemo(() => {
    if (!firestore || !user?.uid || !ticker) return null;
    return doc(firestore, 'users', user.uid, 'watchlist', ticker.toUpperCase());
  }, [firestore, user?.uid, ticker]);

  useEffect(() => {
    if (isUserLoading) return;

    if (!user || !watchlistRef) {
      setIsLoading(false);
      return;
    }
    
    const unsubscribe = onSnapshot(watchlistRef, (doc) => {
      setIsAdded(doc.exists());
      setIsLoading(false);
    }, (error) => {
      console.error("Error checking watchlist:", error);
      setIsLoading(false);
       toast({
        variant: 'destructive',
        title: 'เกิดข้อผิดพลาด',
        description: 'ไม่สามารถตรวจสอบรายการติดตามได้',
      });
    });

    return () => unsubscribe();
  }, [watchlistRef, toast, user, isUserLoading]);


  const handleClick = async () => {
    if (!user || !watchlistRef) {
      toast({
        variant: 'destructive',
        title: 'จำเป็นต้องเข้าสู่ระบบ',
        description: 'กรุณาเข้าสู่ระบบเพื่อเพิ่มหุ้นในรายการติดตาม',
      });
      return;
    }

    setIsLoading(true);

    try {
      if (isAdded) {
        await deleteDoc(watchlistRef);
        toast({
          title: 'นำออกจากรายการโปรดแล้ว',
          description: `${ticker} ได้ถูกนำออกจากรายการที่คุณติดตาม`,
        });
      } else {
        await setDoc(watchlistRef, {
            ticker: ticker.toUpperCase(),
            addedAt: serverTimestamp()
        });
        toast({
          title: 'เพิ่มในรายการโปรดแล้ว',
          description: `${ticker} ได้ถูกเพิ่มในรายการที่คุณติดตาม`,
        });
      }
    } catch (error: any) {
      console.error("Error updating watchlist:", error);
      
      const permissionError = new FirestorePermissionError({
        path: watchlistRef.path,
        operation: isAdded ? 'delete' : 'create',
        requestResourceData: isAdded ? undefined : { ticker: ticker.toUpperCase() }
      });
      errorEmitter.emit('permission-error', permissionError);

      toast({
        variant: 'destructive',
        title: 'เกิดข้อผิดพลาด',
        description: error.message || 'ไม่สามารถอัปเดตรายการติดตามได้',
      });
    }
  };

  const Icon = isLoading ? Loader2 : isAdded ? Check : Star;

  if (!user && !isUserLoading) {
    return (
       <Button 
          disabled
          variant="outline" 
          className="h-12 text-lg w-full bg-slate-800 border-slate-700 hover:bg-slate-700 hover:text-slate-50"
        >
          <Star className="mr-2 h-5 w-5" />
          เข้าสู่ระบบเพื่อติดตาม
      </Button>
    );
  }

  return (
    <Button 
      onClick={handleClick} 
      disabled={isLoading || isUserLoading}
      variant={isAdded ? "secondary" : "outline"} 
      className="h-12 text-lg w-full bg-slate-800 border-slate-700 hover:bg-slate-700 hover:text-slate-50 data-[state=secondary]:bg-sky-500/10 data-[state=secondary]:text-sky-400"
    >
      <Icon className={cn(
          "mr-2 h-5 w-5", 
          isLoading && "animate-spin",
          isAdded && !isLoading && "text-sky-400"
      )} />
      {isLoading ? 'กำลังโหลด...' : isAdded ? 'อยู่ในรายการติดตาม' : 'เพิ่มในรายการติดตาม'}
    </Button>
  );
}

    