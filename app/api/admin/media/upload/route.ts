import { NextRequest, NextResponse } from 'next/server';
import { requireAdminKey } from '@/lib/api-auth';
import { prisma } from '@/lib/db';
import { resolveR2Folder, uploadToR2 } from '@/lib/r2';

const MAX_IMAGE_UPLOAD_SIZE = 12 * 1024 * 1024;
const MAX_VIDEO_UPLOAD_SIZE = 120 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const auth = requireAdminKey(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const formData = await req.formData();
  const file = formData.get('file');
  const alt = formData.get('alt');

  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'Archivo requerido' }, { status: 400 });
  }

  const folder = resolveR2Folder(formData.get('folder'), file.type);
  const isVideo = file.type.startsWith('video/');
  const maxSize = isVideo ? MAX_VIDEO_UPLOAD_SIZE : MAX_IMAGE_UPLOAD_SIZE;

  if (file.size > maxSize) {
    return NextResponse.json(
      { error: `Archivo demasiado grande (max. ${Math.round(maxSize / 1024 / 1024)}MB)` },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const uploadResult = await uploadToR2({ file, buffer, folder });

  const media = await prisma.media.create({
    data: {
      url: uploadResult.url,
      alt: typeof alt === 'string' ? alt : null,
      size: uploadResult.size,
    },
  });

  return NextResponse.json({ data: { ...media, storageKey: uploadResult.key } }, { status: 201 });
}
