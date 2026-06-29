import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { MetricCategory } from '@/generated/prisma';
import { requirePublicApiKey } from '@/lib/api-auth';

const VALID_CATEGORIES = new Set(['market', 'interest']);

type LiveMetric = {
  id: string;
  label: string;
  value: string;
  change?: string | null;
  unit?: string | null;
  category: MetricCategory;
  isActive: boolean;
  order: number;
  sourceUrl?: string | null;
  updatedAt?: string;
};

function formatCurrency(value: number, currency: 'ARS' | 'USD') {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCurrencyCode(value: number, currency: string) {
  const zeroDecimals = new Set(['CLP', 'PYG']);
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency,
    maximumFractionDigits: zeroDecimals.has(currency) ? 0 : 2,
  }).format(value);
}

function formatChange(value?: number | null) {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

async function fetchLiveMarketMetrics(): Promise<LiveMetric[]> {
  try {
    const [blueRes, cryptoRes, fxRes] = await Promise.all([
      fetch('https://api.bluelytics.com.ar/v2/latest', { next: { revalidate: 60 } }),
      fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true',
        { next: { revalidate: 120 } }
      ),
      fetch('https://open.er-api.com/v6/latest/USD', { next: { revalidate: 3600 } }),
    ]);

    const metrics: LiveMetric[] = [];
    const updatedAt = new Date().toISOString();

    if (blueRes.ok) {
      const blueData = await blueRes.json();
      if (blueData?.oficial?.value_buy) {
        metrics.push({
          id: 'live-usd-oficial-buy',
          label: 'D?lar oficial compra',
          value: formatCurrency(Number(blueData.oficial.value_buy), 'ARS'),
          change: null,
          unit: 'ARS',
          category: 'market',
          isActive: true,
          order: 1,
          sourceUrl: 'https://api.bluelytics.com.ar/v2/latest',
          updatedAt,
        });
      }
      if (blueData?.oficial?.value_sell) {
        metrics.push({
          id: 'live-usd-oficial-sell',
          label: 'D?lar oficial venta',
          value: formatCurrency(Number(blueData.oficial.value_sell), 'ARS'),
          change: null,
          unit: 'ARS',
          category: 'market',
          isActive: true,
          order: 2,
          sourceUrl: 'https://api.bluelytics.com.ar/v2/latest',
          updatedAt,
        });
      }
      if (blueData?.blue?.value_buy) {
        metrics.push({
          id: 'live-usd-blue-buy',
          label: 'D?lar blue compra',
          value: formatCurrency(Number(blueData.blue.value_buy), 'ARS'),
          change: null,
          unit: 'ARS',
          category: 'market',
          isActive: true,
          order: 3,
          sourceUrl: 'https://api.bluelytics.com.ar/v2/latest',
          updatedAt,
        });
      }
      if (blueData?.blue?.value_sell) {
        metrics.push({
          id: 'live-usd-blue-sell',
          label: 'D?lar blue venta',
          value: formatCurrency(Number(blueData.blue.value_sell), 'ARS'),
          change: null,
          unit: 'ARS',
          category: 'market',
          isActive: true,
          order: 4,
          sourceUrl: 'https://api.bluelytics.com.ar/v2/latest',
          updatedAt,
        });
      }
    }

    if (cryptoRes.ok) {
      const cryptoData = await cryptoRes.json();
      if (cryptoData?.bitcoin?.usd) {
        metrics.push({
          id: 'live-btc',
          label: 'Bitcoin',
          value: formatCurrency(Number(cryptoData.bitcoin.usd), 'USD'),
          change: formatChange(cryptoData.bitcoin.usd_24h_change),
          unit: 'USD',
          category: 'market',
          isActive: true,
          order: 5,
          sourceUrl: 'https://www.coingecko.com/',
          updatedAt,
        });
      }
      if (cryptoData?.ethereum?.usd) {
        metrics.push({
          id: 'live-eth',
          label: 'Ethereum',
          value: formatCurrency(Number(cryptoData.ethereum.usd), 'USD'),
          change: formatChange(cryptoData.ethereum.usd_24h_change),
          unit: 'USD',
          category: 'market',
          isActive: true,
          order: 6,
          sourceUrl: 'https://www.coingecko.com/',
          updatedAt,
        });
      }
    }

    if (fxRes.ok) {
      const fxData = await fxRes.json();
      const rates = fxData?.rates ?? {};
      const fxItems: Array<{ code: string; label: string; order: number }> = [
        { code: 'BRL', label: 'Real brasileño', order: 7 },
        { code: 'CLP', label: 'Peso chileno', order: 8 },
        { code: 'PYG', label: 'Guaraní paraguayo', order: 9 },
        { code: 'BOB', label: 'Boliviano', order: 10 },
        { code: 'UYU', label: 'Peso uruguayo', order: 11 },
      ];
      fxItems.forEach((item) => {
        const rate = Number(rates[item.code]);
        if (!Number.isFinite(rate)) return;
        metrics.push({
          id: `live-${item.code.toLowerCase()}`,
          label: item.label,
          value: formatCurrencyCode(rate, item.code),
          change: null,
          unit: item.code,
          category: 'market',
          isActive: true,
          order: item.order,
          sourceUrl: 'https://open.er-api.com/v6/latest/USD',
          updatedAt,
        });
      });
    }

    return metrics;
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const auth = await requirePublicApiKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const source = searchParams.get('source') ?? 'auto';
  const resolvedCategory = category && VALID_CATEGORIES.has(category)
    ? (category as MetricCategory)
    : null;

  if (category && !VALID_CATEGORIES.has(category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
  }

  const metrics = await prisma.metric.findMany({
    where: {
      isActive: true,
      ...(resolvedCategory ? { category: resolvedCategory } : {}),
    },
    orderBy: [{ order: 'asc' }, { updatedAt: 'desc' }],
  });

  if (resolvedCategory === 'market' && source !== 'manual') {
    const live = await fetchLiveMarketMetrics();
    if (live.length) {
      return NextResponse.json({ data: live });
    }
  }

  return NextResponse.json({ data: metrics });
}
