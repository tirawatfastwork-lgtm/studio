
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toaster';
import { seedStockData } from '@/lib/actions';
import { Loader2 } from 'lucide-react';
import stockTemplate from '@/lib/seed-template.json';

const templateString = JSON.stringify(stockTemplate, null, 2);

export default function SeedPage() {
  const [ticker, setTicker] = useState('');
  const [jsonData, setJsonData] = useState(templateString);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSeed = async () => {
    if (!ticker.trim()) {
      toast({
        variant: 'destructive',
        title: 'Ticker is required',
        description: 'Please enter a stock ticker symbol.',
      });
      return;
    }

    setLoading(true);
    const result = await seedStockData(ticker, jsonData);
    setLoading(false);

    if (result.success) {
      toast({
        title: 'Success!',
        description: `Data for ${ticker.toUpperCase()} has been saved to Firestore.`,
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Error Seeding Data',
        description: result.error || 'An unexpected error occurred.',
      });
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-muted p-4">
      <div className="w-full max-w-4xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Manual Stock Data Seeding</CardTitle>
            <CardDescription>
              Manually add or update stock data in Firestore. Copy the template, fill in your data from Google Sheets, and save.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="ticker" className="text-lg font-semibold">
                Stock Ticker Symbol
              </Label>
              <Input
                id="ticker"
                value={ticker}
                onChange={(e) => setTicker(e.target.value.toUpperCase())}
                placeholder="e.g., AAPL, NVDA"
                className="mt-2 text-base"
              />
            </div>
            <div>
               <Label htmlFor="json-data" className="text-lg font-semibold">
                Stock Data (JSON)
              </Label>
              <Textarea
                id="json-data"
                value={jsonData}
                onChange={(e) => setJsonData(e.target.value)}
                placeholder="Paste your stock JSON data here..."
                className="mt-2 h-[500px] font-mono text-xs"
              />
            </div>
            <Button onClick={handleSeed} disabled={loading} size="lg">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving to Firestore...
                </>
              ) : (
                'Save to Firestore'
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
