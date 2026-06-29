import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';
import { adUpdateSchema } from '@/lib/validators';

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

  const ad = await prisma.adSlot.findUnique({ where: { id: rawId } });
  if (!ad) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ data: ad });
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
  const parsed = adUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const currentAd = await prisma.adSlot.findUnique({ where: { id: rawId } });
  if (!currentAd) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const nextProvider = parsed.data.provider ?? currentAd.provider;
  const nextGoogleSlot = parsed.data.googleSlot ?? currentAd.googleSlot;
  const nextImage = parsed.data.imageUrl ?? currentAd.imageUrl;
  const nextHtml = parsed.data.html ?? currentAd.html;

  if (nextProvider === 'google') {
    if (!nextGoogleSlot) {
      return NextResponse.json(
        { error: 'googleSlot is required for Google ads' },
        { status: 400 }
      );
    }
  } else {
    if (!nextImage && !nextHtml) {
      return NextResponse.json(
        { error: 'imageUrl or html is required' },
        { status: 400 }
      );
    }
  }

  const updatedAd = await prisma.adSlot.update({
    where: { id: rawId },
    data: {
      name: parsed.data.name,
      placement: parsed.data.placement,
      provider: parsed.data.provider,
      imageUrl: parsed.data.imageUrl ?? undefined,
      linkUrl: parsed.data.linkUrl ?? undefined,
      html: parsed.data.html ?? undefined,
      googleSlot: parsed.data.googleSlot ?? undefined,
      googleFormat: parsed.data.googleFormat ?? undefined,
      googleResponsive: parsed.data.googleResponsive,
      isActive: parsed.data.isActive,
      order: parsed.data.order,
    },
  });

  return NextResponse.json({ data: updatedAd });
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

  await prisma.adSlot.delete({ where: { id: rawId } });
  return NextResponse.json({ ok: true });
}
