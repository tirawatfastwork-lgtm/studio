'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings } from 'lucide-react';
import { Logo } from '@/components/logo';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter
} from '@/components/ui/sidebar';
import { UserNav } from '@/components/user-nav';
import { useUser } from '@/firebase/auth/use-user';


const navItems = [
  { href: '/dashboard', icon: Home, label: 'แดชบอร์ด' },
  { href: '/settings', icon: Settings, label: 'ตั้งค่า' },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <Sidebar
      className="border-r"
      collapsible="icon"
    >
      <SidebarHeader>
        <Link
          href="/dashboard"
          className="flex items-center justify-center gap-2 rounded-lg p-2 font-headline text-lg font-semibold text-sidebar-primary group-data-[collapsible=icon]:hidden"
        >
          <Logo className="size-6 shrink-0" />
          <h1>AlphaKit.ai</h1>
        </Link>
         <Link
          href="/dashboard"
          className="hidden items-center justify-center gap-2 rounded-lg bg-sidebar-primary p-2 font-headline text-lg font-semibold text-sidebar-primary-foreground group-data-[collapsible=icon]:flex"
        >
          <Logo className="size-6 shrink-0" />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="items-center">
         <div className="hidden group-data-[collapsible=icon]:block">
            <UserNav />
         </div>
         <div className="flex w-full items-center justify-between p-2 group-data-[collapsible=icon]:hidden">
            {user && (
              <div className="text-sm">
                  <p className="font-semibold">{user.displayName || 'User'}</p>
                  <p className="text-xs text-muted-foreground">Free Trial</p>
              </div>
            )}
            <UserNav />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
