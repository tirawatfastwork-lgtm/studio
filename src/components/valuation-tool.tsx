'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calculator, ChevronLeft, Info, Wand } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const Step1 = ({ nextStep }: { nextStep: () => void }) => (
  <div className="space-y-4">
    <DialogHeader>
      <DialogTitle>ขั้นตอนที่ 1: การคาดการณ์การเติบโต</DialogTitle>
      <DialogDescription>
        ใส่อัตราการเติบโตของกำไรต่อหุ้น (EPS Growth Rate) ที่คุณคาดการณ์
      </DialogDescription>
    </DialogHeader>
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="growth-1-5" className="text-right">
          ปีที่ 1-5 (%)
        </Label>Src
        <Input id="growth-1-5" defaultValue="15" className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="growth-6-10" className="text-right">
          ปีที่ 6-10 (%)
        </Label>
        <Input id="growth-6-10" defaultValue="10" className="col-span-3" />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="growth-terminal" className="text-right">
          Terminal Rate (%)
        </Label>
        <Input id="growth-terminal" defaultValue="3" className="col-span-3" />
      </div>
    </div>
    <DialogFooter>
      <Button onClick={nextStep} className="w-full sm:w-auto">ถัดไป</Button>
    </DialogFooter>
  </div>
);

const Step2 = ({ nextStep, prevStep }: { nextStep: () => void; prevStep: () => void }) => (
    <div className="space-y-4">
        <DialogHeader>
            <DialogTitle>ขั้นตอนที่ 2: อัตราคิดลด</DialogTitle>
            <DialogDescription>
            ใส่อัตราคิดลด (Discount Rate) หรือผลตอบแทนที่คุณต้องการ
            </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="discount-rate" className="text-right">
                Discount Rate (%)
                </Label>
                <Input id="discount-rate" defaultValue="12" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="current-eps" className="text-right">
                Current EPS ($)
                </Label>
                <Input id="current-eps" defaultValue="6.27" className="col-span-3" />
            </div>
        </div>
        <DialogFooter className="flex-col sm:flex-row sm:justify-between w-full">
            <Button variant="outline" onClick={prevStep}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                ย้อนกลับ
            </Button>
            <Button onClick={nextStep}>คำนวณมูลค่า</Button>
        </DialogFooter>
    </div>
);


const ResultStep = ({ prevStep, close }: { prevStep: () => void, close: () => void }) => (
    <div className="space-y-4">
        <DialogHeader>
            <DialogTitle>ผลการประเมินมูลค่า</DialogTitle>
            <DialogDescription>
            นี่คือราคาที่เหมาะสมตามสมมติฐานที่คุณกำหนด
            </DialogDescription>
        </DialogHeader>
        <div className="text-center py-8 bg-accent/50 rounded-lg">
            <p className="text-sm text-muted-foreground">ราคาที่เหมาะสม (Fair Value)</p>
            <p className="text-5xl font-bold font-headline text-primary">$210.45</p>
        </div>
        <Accordion type="single" collapsible>
            <AccordionItem value="item-1">
                <AccordionTrigger>
                    <div className="flex items-center gap-2">
                        <Info className="h-4 w-4" />
                        <span>สมมติฐานและสูตรคำนวณที่ใช้</span>
                    </div>
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground space-y-2">
                    <p>โมเดลนี้ใช้ Discounted Cash Flow (DCF) แบบ 2-stage model ในการประเมินมูลค่าหุ้น</p>
                    <p><strong>สูตร:</strong> Fair Value = Σ [EPSt / (1+r)^t] + [Terminal Value / (1+r)^n]</p>
                    <p><strong>สมมติฐานของคุณ:</strong></p>
                    <ul className="list-disc pl-5">
                        <li>EPS Growth (1-5Y): 15%</li>
                        <li>EPS Growth (6-10Y): 10%</li>
                        <li>Terminal Growth Rate: 3%</li>
                        <li>Discount Rate: 12%</li>
                        <li>Current EPS: $6.27</li>
                    </ul>
                </AccordionContent>
            </AccordionItem>
        </Accordion>

        <DialogFooter className="flex-col sm:flex-row sm:justify-between w-full">
            <Button variant="ghost" onClick={prevStep}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                แก้ไขข้อมูล
            </Button>
            <Button onClick={close}>เสร็จสิ้น</Button>
        </DialogFooter>
    </div>
);


export function ValuationTool() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);
  const reset = () => setStep(1);
  const close = () => setOpen(false);


  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
            reset();
        }
    }}>
      <DialogTrigger asChild>
        <Button size="lg" className="w-full font-semibold">
          <Calculator className="mr-2 h-4 w-4" />
          ประเมินราคาหุ้นที่เหมาะสม
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogTitle className="sr-only">ประเมินราคาหุ้นที่เหมาะสม</DialogTitle>
        {step === 1 && <Step1 nextStep={nextStep} />}
        {step === 2 && <Step2 nextStep={nextStep} prevStep={prevStep} />}
        {step === 3 && <ResultStep prevStep={prevStep} close={close} />}
      </DialogContent>
    </Dialog>
  );
}
