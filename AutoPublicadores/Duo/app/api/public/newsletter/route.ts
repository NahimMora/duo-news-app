import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requirePublicApiKey } from '@/lib/api-auth';
import { newsletterSchema } from '@/lib/validators';

export async function POST(req: NextRequest) {
  const auth = await requirePublicApiKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const body = await req.json();
  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const source = req.headers.get('origin') ?? req.headers.get('referer') ?? 'web';
  const { email, name } = parsed.data;

  const subscriber = await prisma.newsletterSubscriber.upsert({
    where: { email },
    update: {
      name: name ?? undefined,
      status: 'active',
      source,
    },
    create: {
      email,
      name: name ?? undefined,
      status: 'active',
      source,
    },
  });

  return NextResponse.json({
    data: {
      id: subscriber.id,
      email: subscriber.email,
      status: subscriber.status,
    },
  });
}
