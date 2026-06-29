import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { AdPlacement } from '@/generated/prisma';
import { requirePublicApiKey } from '@/lib/api-auth';

const VALID_PLACEMENTS = new Set(['header', 'sidebar', 'inline', 'footer']);

export async function GET(req: NextRequest) {
  const auth = await requirePublicApiKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const placement = searchParams.get('placement');
  const resolvedPlacement = placement && VALID_PLACEMENTS.has(placement)
    ? (placement as AdPlacement)
    : null;

  if (placement && !VALID_PLACEMENTS.has(placement)) {
    return NextResponse.json({ error: 'Invalid placement' }, { status: 400 });
  }

  const ads = await prisma.adSlot.findMany({
    where: {
      isActive: true,
      ...(resolvedPlacement ? { placement: resolvedPlacement } : {}),
    },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  });

  return NextResponse.json({ data: ads });
}
