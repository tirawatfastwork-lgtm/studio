'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2, Building } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { searchStocks } from '@/lib/actions';
import type { StockSearchResult } from '@/lib/types';
import { useDebounce } from '@/hooks/use-debounce';
import { Logo } from '@/components/app/logo';
import { useUser } from '@/firebase';

export default function DashboardPage() {
  const [query, setQuery] = React.useState('');
  const debouncedQuery = useDebounce(query, 300);
  const [results, setResults] = React.useState<StockSearchResult[]>([]);
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();
  const { user } = useUser();

  React.useEffect(() => {
    if (debouncedQuery) {
      setLoading(true);
      searchStocks(debouncedQuery).then((res) => {
        setResults(res);
        setLoading(false);
      });
    } else {
      setResults([]);
    }
  }, [debouncedQuery]);

  const handleSelect = (ticker: string) => {
    setQuery('');
    router.push(`/stock/${ticker}`);
  };

  const welcomeMessage = user?.displayName ? `สวัสดี, ${user.displayName}` : 'ยินดีต้อนรับสู่';

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-lg text-center">
         <div className="mb-8 flex flex-col items-center justify-center gap-4">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              {welcomeMessage}
            </h1>
             <div className="flex items-center gap-3 text-slate-800">
                <Logo className="h-9"/>
                <span className="text-xl font-bold">เพาะหุ้น</span>
             </div>
            <p className="text-slate-500">
              เริ่มต้นเส้นทางการลงทุนของคุณโดยการค้นหาหุ้นที่น่าสนใจ
            </p>
        </div>

        <Command className="overflow-visible rounded-full border shadow-sm bg-white">
          <div className="relative">
            <CommandInput
              className="h-11 rounded-full border-0 pl-11 text-sm focus:ring-0"
              placeholder="ค้นหาหุ้นด้วยชื่อหรือสัญลักษณ์..."
              value={query}
              onValueChange={setQuery}
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
              ) : (
                <Search className="h-4 w-4 text-slate-400" />
              )}
            </div>
          </div>
          {query.length > 0 && (
            <CommandList className="absolute top-full z-10 mt-2 w-full rounded-xl border bg-white shadow-lg">
              {results.length === 0 && !loading && <CommandEmpty>ไม่พบผลลัพธ์</CommandEmpty>}
              <CommandGroup heading="ผลการค้นหา">
                {results.map((stock) => (
                  <CommandItem
                    key={stock.ticker}
                    value={`${stock.ticker} ${stock.companyName}`}
                    onSelect={() => handleSelect(stock.ticker)}
                    className="flex cursor-pointer items-center justify-between p-2.5"
                  >
                    <div className="flex items-center gap-3">
                       <Building className="h-4 w-4 text-slate-400" />
                       <span className="font-medium text-sm">{stock.companyName}</span>
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-mono">{stock.ticker}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          )}
        </Command>
      </div>
    </div>
  );
}
