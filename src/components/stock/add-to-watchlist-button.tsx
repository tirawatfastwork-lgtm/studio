
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Star, Check, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toaster';
import { cn } from '@/lib/utils';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, deleteDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';

export function AddToWatchlistButton({ ticker }: { ticker: string }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isAdded, setIsAdded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const watchlistRef = useMemo(() => {
    if (!firestore || !user?.uid || !ticker) return null;
    // Use the ticker as the document ID for easy lookup
    return doc(firestore, 'users', user.uid, 'watchlists', ticker.toUpperCase());
  }, [firestore, user?.uid, ticker]);

  useEffect(() => {
    if (isUserLoading || !user || !watchlistRef) {
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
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
            userId: user.uid,
            stockTickers: [ticker.toUpperCase()], // The schema expects an array
            name: ticker.toUpperCase(), // Use ticker as the name for this simple implementation
            addedAt: serverTimestamp()
        });
        toast({
          title: 'เพิ่มในรายการโปรดแล้ว',
          description: `${ticker} ได้ถูกเพิ่มในรายการที่คุณติดตาม`,
        });
      }
    } catch (error: any) {
      console.error("Error updating watchlist:", error);
      toast({
        variant: 'destructive',
        title: 'เกิดข้อผิดพลาด',
        description: error.message || 'ไม่สามารถอัปเดตรายการติดตามได้',
      });
    } finally {
        // Let the onSnapshot listener handle the final loading state
    }
  };

  const Icon = isLoading ? Loader2 : isAdded ? Check : Star;

  if (!user && !isUserLoading) {
    return (
       <Button 
          disabled
          variant="outline" 
          className="h-12 text-lg w-full rounded-xl"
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
      variant={isAdded ? "secondary" : "default"} 
      className={cn("h-12 text-lg w-full rounded-xl",
         isAdded ? "bg-sky-100 text-sky-800 hover:bg-sky-200" : "bg-emerald-600 hover:bg-emerald-700"
      )}
    >
      <Icon className={cn(
          "mr-2 h-5 w-5", 
          isLoading && "animate-spin"
      )} />
      {isLoading ? 'กำลังโหลด...' : isAdded ? 'อยู่ในรายการติดตาม' : 'เพิ่มในรายการติดตาม'}
    </Button>
  );
}
