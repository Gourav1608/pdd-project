'use client';

import { Sidebar } from '@/components/layout';
import { Header } from '@/components/layout';
import { useDashboardStore } from '@/lib/stores/dashboard';
import { classNames } from '@/lib/utils/format';
import { ReactNode } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { sidebarOpen } = useDashboardStore();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <Header />
      <main
        className={classNames(
          'pt-16 min-h-screen transition-all duration-300',
          sidebarOpen ? 'md:ml-64' : 'ml-0'
        )}
      >
        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}