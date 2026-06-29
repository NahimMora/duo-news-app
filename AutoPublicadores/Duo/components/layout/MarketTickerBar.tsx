'use client';

import { useEffect, useState } from 'react';
import { getBaseUrl, getPublicApiKey } from '@/lib/api';

interface MetricItem {
  id: string;
  label: string;
  value: string;
  change?: string | null;
}

export function MarketTickerBar() {
  const [items, setItems] = useState<MetricItem[]>([]);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await fetch(
          `${getBaseUrl()}/api/public/metrics?category=market&source=auto`,
          {
            headers: { 'x-api-key': getPublicApiKey() },
            cache: 'no-store',
          }
        );
        if (!res.ok) return;
        const data = await res.json();
        setItems(data.data ?? []);
      } catch {
        setItems([]);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 60000);
    return () => clearInterval(interval);
  }, []);

  if (!items.length) return null;

  return (
    <div className="border-b border-gray-800 bg-background-secondary/90">
      <div className="flex items-center gap-4 h-10 overflow-hidden">
        <div className="flex-shrink-0 px-4 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-text-tertiary">
          Mercados
          <span className="text-[10px] normal-case tracking-normal text-text-tertiary/70">
            Rates by ExchangeRate-API
          </span>
        </div>
        <div className="relative flex-1 overflow-hidden">
          <div className="flex animate-marquee-loop whitespace-nowrap text-sm text-text-secondary">
            <div className="flex">
              {items.map((item) => (
                <span key={item.id} className="px-4 inline-flex items-center gap-2">
                  <span className="font-semibold text-text-primary">{item.label}</span>
                  <span>{item.value}</span>
                  {item.change ? (
                    <span
                      className={item.change.startsWith('-') ? 'text-red-400' : 'text-green-400'}
                    >
                      {item.change}
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
            <div className="flex" aria-hidden="true">
              {items.map((item) => (
                <span key={`${item.id}-dup`} className="px-4 inline-flex items-center gap-2">
                  <span className="font-semibold text-text-primary">{item.label}</span>
                  <span>{item.value}</span>
                  {item.change ? (
                    <span
                      className={item.change.startsWith('-') ? 'text-red-400' : 'text-green-400'}
                    >
                      {item.change}
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
