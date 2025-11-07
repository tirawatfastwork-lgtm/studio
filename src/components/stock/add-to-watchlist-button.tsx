'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Star, Plus, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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
        action: <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />,
      });
    }, 500);
  };

  const Icon = isAdded ? Check : Plus;

  return (
    <Button onClick={handleClick} disabled={isLoading} variant="outline" className="w-full">
      <Icon className="mr-2 h-4 w-4" />
      {isLoading ? 'กำลังดำเนินการ...' : isAdded ? 'อยู่ในรายการติดตาม' : 'เพิ่มในรายการติดตาม'}
    </Button>
  );
}
