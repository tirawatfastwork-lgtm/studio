'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Star, Check, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { doc, setDoc, deleteDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function AddToWatchlistButton({ ticker }: { ticker: string }) {
  const { user, isLoggedIn } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isAdded, setIsAdded] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Start with loading true to check initial state

  const watchlistRef = useMemo(() => {
    if (!firestore || !user?.uid || !ticker) return null;
    return doc(firestore, 'users', user.uid, 'watchlist', ticker.toUpperCase());
  }, [firestore, user?.uid, ticker]);

  useEffect(() => {
    if (!watchlistRef) {
      setIsLoading(false);
      return;
    }
    
    // Listen for real-time changes to the watchlist item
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
  }, [watchlistRef, toast]);


  const handleClick = async () => {
    if (!isLoggedIn || !watchlistRef) {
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
        // Remove from watchlist
        deleteDoc(watchlistRef).catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: watchlistRef.path,
            operation: 'delete',
          });
          errorEmitter.emit('permission-error', permissionError);
        });

        toast({
          title: 'นำออกจากรายการโปรดแล้ว',
          description: `${ticker} ได้ถูกนำออกจากรายการที่คุณติดตาม`,
        });
      } else {
        // Add to watchlist
        setDoc(watchlistRef, {
            ticker: ticker.toUpperCase(),
            addedAt: serverTimestamp()
        }).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: watchlistRef.path,
                operation: 'create',
                requestResourceData: { ticker: ticker.toUpperCase() }
            });
            errorEmitter.emit('permission-error', permissionError);
        });
        
        toast({
          title: 'เพิ่มในรายการโปรดแล้ว',
          description: `${ticker} ได้ถูกเพิ่มในรายการที่คุณติดตาม`,
        });
      }
      // State will be updated by the onSnapshot listener, no need to setIsAdded here
    } catch (error) {
      console.error("Error updating watchlist:", error);
      toast({
        variant: 'destructive',
        title: 'เกิดข้อผิดพลาด',
        description: 'ไม่สามารถอัปเดตรายการติดตามได้',
      });
    } finally {
        // isLoading will be set to false by the onSnapshot listener
    }
  };

  const Icon = isLoading ? Loader2 : isAdded ? Check : Star;

  return (
    <Button 
      onClick={handleClick} 
      disabled={isLoading || !isLoggedIn}
      variant={isAdded ? "secondary" : "outline"} 
      size="sm"
      className="w-full transition-all"
    >
      <Icon className={cn(
          "mr-2 h-4 w-4", 
          isLoading && "animate-spin",
          isAdded && !isLoading && "text-yellow-400 fill-yellow-400"
      )} />
      {isLoading ? 'กำลังโหลด...' : isAdded ? 'อยู่ในรายการติดตาม' : 'เพิ่มในรายการติดตาม'}
    </Button>
  );
}
