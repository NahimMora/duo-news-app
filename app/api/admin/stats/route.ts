import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');

  const where =
    from && to
      ? { date: { gte: new Date(from), lte: new Date(to) } }
      : undefined;

  const stats = await prisma.statsDaily.findMany({
    where,
    orderBy: { date: 'asc' },
  });

  return NextResponse.json({ data: stats });
}
