import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { SubscriberStatus } from '@/generated/prisma';
import { requireAdminKey } from '@/lib/api-auth';

const VALID_STATUS = new Set(['active', 'unsubscribed']);

export async function GET(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const resolvedStatus = status && VALID_STATUS.has(status)
    ? (status as SubscriberStatus)
    : null;

  if (status && !VALID_STATUS.has(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const subscribers = await prisma.newsletterSubscriber.findMany({
    where: resolvedStatus ? { status: resolvedStatus } : undefined,
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ data: subscribers });
}
