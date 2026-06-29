import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { AdPlacement } from '@/generated/prisma';
import { requireAdminKey } from '@/lib/api-auth';
import { adCreateSchema } from '@/lib/validators';

const VALID_PLACEMENTS = new Set(['header', 'sidebar', 'inline', 'footer']);

export async function GET(req: NextRequest) {
  const auth = requireAdminKey(req);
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
    where: resolvedPlacement ? { placement: resolvedPlacement } : undefined,
    orderBy: [{ placement: 'asc' }, { order: 'asc' }, { createdAt: 'desc' }],
  });

  return NextResponse.json({ data: ads });
}

export async function POST(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = adCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const ad = await prisma.adSlot.create({
    data: {
      name: parsed.data.name,
      placement: parsed.data.placement,
      provider: parsed.data.provider ?? 'custom',
      imageUrl: parsed.data.imageUrl ?? undefined,
      linkUrl: parsed.data.linkUrl ?? undefined,
      html: parsed.data.html ?? undefined,
      googleSlot: parsed.data.googleSlot ?? undefined,
      googleFormat: parsed.data.googleFormat ?? undefined,
      googleResponsive: parsed.data.googleResponsive ?? true,
      isActive: parsed.data.isActive ?? true,
      order: parsed.data.order ?? 0,
    },
  });

  return NextResponse.json({ data: ad }, { status: 201 });
}
