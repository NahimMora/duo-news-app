'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { BreakingNewsBar } from '@/components/layout/BreakingNewsBar';
import { MarketTickerBar } from '@/components/layout/MarketTickerBar';
import { Footer } from '@/components/layout/Footer';
import { getBaseUrl, getPublicApiKey } from '@/lib/api';
import { MenuItem } from '@/lib/types';

interface AppShellProps {
  children: React.ReactNode;
  menuItems: MenuItem[];
}

export function AppShell({ children, menuItems }: AppShellProps) {
  const pathname = usePathname();
  const isAdmin = useMemo(() => pathname?.startsWith('/admin'), [pathname]);
  const [breakingItems, setBreakingItems] = useState<string[]>([]);

  useEffect(() => {
    if (isAdmin) return;

    const fetchBreaking = async () => {
      try {
        const res = await fetch(`${getBaseUrl()}/api/public/breaking`, {
          headers: { 'x-api-key': getPublicApiKey() },
        });
        if (!res.ok) {
          setBreakingItems([]);
          return;
        }
        const data = await res.json();
        setBreakingItems((data.data ?? []).map((item: { title: string }) => item.title));
      } catch {
        setBreakingItems([]);
      }
    };

    fetchBreaking();
  }, [isAdmin]);

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <Header menuItems={menuItems} />
      <MarketTickerBar />
      <BreakingNewsBar items={breakingItems} />
      <main>{children}</main>
      <Footer />
    </>
  );
}
