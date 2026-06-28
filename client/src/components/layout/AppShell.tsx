import React from 'react';
import { TopSearchBar } from './TopSearchBar';
import { BottomNavBar } from './BottomNavBar';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#F8F8F8] pb-[80px]">
      <TopSearchBar />
      <main className="max-w-md mx-auto px-4 pt-2">
        {children}
      </main>
      <BottomNavBar />
    </div>
  );
}
