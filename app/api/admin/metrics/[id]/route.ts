import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';
import { metricUpdateSchema } from '@/lib/validators';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const resolvedParams = await params;
  const rawId = Array.isArray(resolvedParams?.id)
    ? resolvedParams.id[0]
    : resolvedParams?.id;
  if (!rawId) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  const metric = await prisma.metric.findUnique({ where: { id: rawId } });
  if (!metric) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ data: metric });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const resolvedParams = await params;
  const rawId = Array.isArray(resolvedParams?.id)
    ? resolvedParams.id[0]
    : resolvedParams?.id;
  if (!rawId) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  const body = await req.json();
  const parsed = metricUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const metric = await prisma.metric.update({
    where: { id: rawId },
    data: {
      label: parsed.data.label,
      value: parsed.data.value,
      change: parsed.data.change ?? undefined,
      unit: parsed.data.unit ?? undefined,
      category: parsed.data.category,
      isActive: parsed.data.isActive,
      order: parsed.data.order,
      sourceUrl: parsed.data.sourceUrl ?? undefined,
    },
  });

  return NextResponse.json({ data: metric });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const resolvedParams = await params;
  const rawId = Array.isArray(resolvedParams?.id)
    ? resolvedParams.id[0]
    : resolvedParams?.id;
  if (!rawId) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  await prisma.metric.delete({ where: { id: rawId } });
  return NextResponse.json({ ok: true });
}
