'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Building, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { searchStocks } from '@/lib/mock-data';
import type { StockSearchResult } from '@/lib/types';
import { useDebounce } from '@/hooks/use-debounce';
import { DialogTitle } from '@/components/ui/dialog';

export function StockSearch() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const debouncedQuery = useDebounce(query, 300);
  const [results, setResults] = React.useState<StockSearchResult[]>([]);
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  React.useEffect(() => {
    if (debouncedQuery) {
      setLoading(true);
      searchStocks(debouncedQuery).then((res) => {
        // Filter out duplicate tickers
        const uniqueResults = res.filter(
          (stock, index, self) =>
            index === self.findIndex((s) => s.ticker === stock.ticker)
        );
        setResults(uniqueResults);
        setLoading(false);
      });
    } else {
      setResults([]);
    }
  }, [debouncedQuery]);

  const handleSelect = (ticker: string) => {
    setOpen(false);
    setQuery('');
    router.push(`/stock/${ticker}`);
  };

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-full justify-start text-sm text-muted-foreground sm:pr-12 md:w-64 lg:w-96"
        onClick={() => setOpen(true)}
      >
        <Search className="mr-2 h-4 w-4" />
        <span className="hidden lg:inline-flex">ค้นหาหุ้น...</span>
        <span className="inline-flex lg:hidden">ค้นหา...</span>
        <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <DialogTitle className="sr-only">ค้นหาหุ้น</DialogTitle>
        <CommandInput
          placeholder="พิมพ์ชื่อบริษัทหรือสัญลักษณ์หุ้น..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {loading && <CommandEmpty>กำลังค้นหา...</CommandEmpty>}
          {!loading && !results.length && debouncedQuery && <CommandEmpty>ไม่พบผลลัพธ์</CommandEmpty>}
          <CommandGroup heading="หุ้น">
            {results.map((stock, index) => (
              <CommandItem
                key={`${stock.ticker}-${index}`}
                value={`${stock.ticker} ${stock.companyName}`}
                onSelect={() => handleSelect(stock.ticker)}
                className="cursor-pointer"
              >
                <Building className="mr-2 h-4 w-4" />
                <span className="font-bold mr-2">{stock.ticker}</span>
                <span>{stock.companyName}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
