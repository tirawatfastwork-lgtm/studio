'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const plans = [
  {
    id: 'monthly',
    name: 'รายเดือน',
    price: 60,
    priceText: '฿60/เดือน',
    total: 'ชำระ ฿60',
  },
  {
    id: '2-months',
    name: 'ราย 2 เดือน',
    price: 50,
    priceText: '฿50/เดือน',
    total: 'ชำระ ฿100 ทุก 2 เดือน',
    badge: 'ประหยัด 17%',
  },
  {
    id: 'yearly',
    name: 'รายปี',
    price: 40,
    priceText: '฿40/เดือน',
    total: 'ชำระ ฿480 ทุกปี',
    badge: 'ประหยัด 33%',
  },
];

export default function SubscribePage() {
  const [selectedPlan, setSelectedPlan] = useState('yearly');

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted p-4 font-body">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>สรุปรายการและชำระเงิน</CardTitle>
          <CardDescription>คุณกำลังจะสมัครแผน Pro เลือกรูปแบบการชำระเงินของคุณ</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={selectedPlan} onValueChange={setSelectedPlan} className="grid gap-4">
            {plans.map((plan) => (
              <Label
                key={plan.id}
                htmlFor={plan.id}
                className={cn(
                  'flex items-center justify-between rounded-lg border p-4 cursor-pointer transition-colors',
                  selectedPlan === plan.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent'
                )}
              >
                <div className="flex items-center gap-4">
                  <RadioGroupItem value={plan.id} id={plan.id} />
                  <div>
                    <div className="flex items-center gap-2">
                        <p className="font-semibold">{plan.name}</p>
                        {plan.badge && <Badge variant="destructive">{plan.badge}</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{plan.total}</p>
                  </div>
                </div>
                <p className="font-semibold text-lg">{plan.priceText}</p>
              </Label>
            ))}
          </RadioGroup>
          <div className="mt-6 rounded-lg border bg-background p-4">
            <h3 className="font-semibold">สรุปยอด</h3>
            <div className="flex justify-between items-center mt-2 text-sm">
              <p className="text-muted-foreground">แผน Pro ({plans.find(p => p.id === selectedPlan)?.name})</p>
              <p>{plans.find(p => p.id === selectedPlan)?.total}</p>
            </div>
            <div className="flex justify-between items-center mt-2 font-bold text-lg">
              <p>ยอดชำระวันนี้</p>
              <p>
                {
                  plans.find(p => p.id === selectedPlan)?.id === 'monthly' ? '฿60' :
                  plans.find(p => p.id === selectedPlan)?.id === '2-months' ? '฿100' : '฿480'
                }
              </p>
            </div>
          </div>
          <Button className="w-full mt-6" size="lg">
            ดำเนินการชำระเงิน
          </Button>
        </CardContent>
         <div className="p-6 pt-0 text-center">
            <Link href="/pricing" className="text-sm text-muted-foreground underline hover:text-primary">
                กลับไปหน้าเลือกแผน
            </Link>
        </div>
      </Card>
    </div>
  );
}
