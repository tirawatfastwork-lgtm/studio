'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Wallet, Store, List, Settings } from 'lucide-react';
import { Logo } from '@/components/app/logo';
import { cn } from '@/lib/utils';
import { UserNav } from '@/components/app/user-nav';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'แดชบอร์ด' },
  { href: '/portfolio', icon: Wallet, label: 'พอร์ตโฟลิโอ' },
  { href: '/market', icon: Store, label: 'ภาพรวมตลาด' },
  { href: '/watchlist', icon: List, label: 'หุ้นที่ติดตาม' },
];

const bottomNavItems = [
  { href: '/settings', icon: Settings, label: 'ตั้งค่า' },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-white">
        <div className="flex h-20 items-center justify-center border-b px-6">
            <Link href="/" className="flex items-center gap-3">
                <Logo className="size-8 text-emerald-800" />
                <span className="text-2xl font-semibold text-emerald-800">เพาะหุ้น</span>
            </Link>
        </div>

        <nav className="flex-1 space-y-1 p-4">
            {navItems.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-600 transition-all hover:bg-emerald-50 hover:text-emerald-800",
                            isActive && "bg-emerald-100 font-medium text-emerald-900"
                        )}
                    >
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </nav>

        <div className="mt-auto p-4 space-y-1">
            {bottomNavItems.map((item) => {
                 const isActive = pathname.startsWith(item.href);
                 return (
                    <Link
                        key={item.label}
                        href={item.href}
                         className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-600 transition-all hover:bg-emerald-50 hover:text-emerald-800",
                            isActive && "bg-emerald-100 font-medium text-emerald-900"
                        )}
                    >
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                    </Link>
                 )
            })}
             <div className="border-t pt-4">
                <UserNav />
             </div>
        </div>
    </aside>
  );
}
