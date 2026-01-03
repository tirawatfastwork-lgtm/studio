import { AppSidebar } from '@/components/app/app-sidebar';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-slate-50 dark:bg-slate-950">
      <AppSidebar />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
