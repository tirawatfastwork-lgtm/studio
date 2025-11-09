'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Star, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function AddToWatchlistButton({ ticker }: { ticker: string }) {
  const [isAdded, setIsAdded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleClick = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      const newStatus = !isAdded;
      setIsAdded(newStatus);
      setIsLoading(false);
      toast({
        title: newStatus ? 'เพิ่มในรายการโปรดแล้ว' : 'นำออกจากรายการโปรดแล้ว',
        description: `${ticker} ได้${newStatus ? 'ถูกเพิ่มใน' : 'ถูกนำออกจาก'}รายการที่คุณติดตาม`,
      });
    }, 500);
  };

  const Icon = isAdded ? Check : Star;

  return (
    <Button 
      onClick={handleClick} 
      disabled={isLoading} 
      variant={isAdded ? "secondary" : "outline"} 
      size="sm"
      className="w-full transition-all"
    >
      <Icon className={cn("mr-2 h-4 w-4", isAdded && "text-yellow-400 fill-yellow-400")} />
      {isLoading ? 'กำลังดำเนินการ...' : isAdded ? 'อยู่ในรายการติดตาม' : 'เพิ่มในรายการติดตาม'}
    </Button>
  );
}
