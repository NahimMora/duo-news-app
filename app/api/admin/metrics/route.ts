import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { MetricCategory } from '@/generated/prisma';
import { requireAdminKey } from '@/lib/api-auth';
import { metricSchema } from '@/lib/validators';

const VALID_CATEGORIES = new Set(['market', 'interest']);

export async function GET(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const resolvedCategory = category && VALID_CATEGORIES.has(category)
    ? (category as MetricCategory)
    : null;

  if (category && !VALID_CATEGORIES.has(category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
  }

  const metrics = await prisma.metric.findMany({
    where: resolvedCategory ? { category: resolvedCategory } : undefined,
    orderBy: [{ category: 'asc' }, { order: 'asc' }, { updatedAt: 'desc' }],
  });

  return NextResponse.json({ data: metrics });
}

export async function POST(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = metricSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const metric = await prisma.metric.create({
    data: {
      label: parsed.data.label,
      value: parsed.data.value,
      change: parsed.data.change ?? undefined,
      unit: parsed.data.unit ?? undefined,
      category: parsed.data.category,
      isActive: parsed.data.isActive ?? true,
      order: parsed.data.order ?? 0,
      sourceUrl: parsed.data.sourceUrl ?? undefined,
    },
  });

  return NextResponse.json({ data: metric }, { status: 201 });
}
