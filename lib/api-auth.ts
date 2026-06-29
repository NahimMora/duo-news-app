import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';

export async function requirePublicApiKey(req: NextRequest) {
  const apiKey = req.headers.get('x-api-key');
  if (!apiKey) {
    return { ok: false as const, status: 401, message: 'Missing API key' };
  }

  const key = await prisma.apiKey.findFirst({
    where: { token: apiKey, status: 'active' },
    select: { id: true },
  });

  if (!key) {
    return { ok: false as const, status: 403, message: 'Invalid API key' };
  }

  return { ok: true as const };
}

export function requireAdminKey(req: NextRequest) {
  const adminKey = req.headers.get('x-admin-key');
  const expected = process.env.ADMIN_API_KEY;
  if (!expected) {
    return { ok: false as const, status: 500, message: 'Admin key not configured' };
  }
  if (!adminKey || adminKey !== expected) {
    return { ok: false as const, status: 403, message: 'Forbidden' };
  }
  return { ok: true as const };
}
