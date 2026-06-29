import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminKey } from '@/lib/api-auth';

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

  const user = await prisma.user.findUnique({
    where: { id: rawId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      avatarUrl: true,
      createdAt: true,
      lastLogin: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ data: user });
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

  try {
    const [articleCount, commentCount] = await Promise.all([
      prisma.article.count({ where: { authorId: rawId } }),
      prisma.comment.count({ where: { userId: rawId } }),
    ]);

    if (articleCount > 0 || commentCount > 0) {
      return NextResponse.json(
        {
          error:
            'No se puede eliminar el usuario porque tiene artículos o comentarios asociados.',
        },
        { status: 409 }
      );
    }

    await prisma.user.delete({ where: { id: rawId } });
  } catch (error) {
    return NextResponse.json(
      { error: 'No se pudo eliminar el usuario' },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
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
  const role = body?.role;
  const status = body?.status;

  const data: { role?: 'admin' | 'viewer'; status?: 'active' | 'inactive' } = {};
  if (role === 'admin' || role === 'viewer') data.role = role;
  if (status === 'active' || status === 'inactive') data.status = status;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'No valid fields' }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: rawId },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      avatarUrl: true,
      createdAt: true,
      lastLogin: true,
    },
  });

  return NextResponse.json({ data: user });
}
