
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Calculator } from 'lucide-react';

export function ValuationTool() {
  const router = useRouter();

  const handleUpgrade = () => {
    router.push('/pricing?mode=upgrade');
  };

  return (
    <Button 
        size="lg" 
        className="w-full font-semibold h-12 text-lg bg-primary/80 text-primary-foreground hover:bg-primary" 
        onClick={handleUpgrade}>
      <Calculator className="mr-2 h-5 w-5" />
      ประเมินราคาหุ้นที่เหมาะสม
    </Button>
  );
}

    