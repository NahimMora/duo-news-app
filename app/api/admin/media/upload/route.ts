import { NextRequest, NextResponse } from 'next/server';
import { requireAdminKey } from '@/lib/api-auth';
import { cloudinaryClient } from '@/lib/cloudinary';
import { prisma } from '@/lib/db';

const MAX_UPLOAD_SIZE = 8 * 1024 * 1024;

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

  if (file.size > MAX_UPLOAD_SIZE) {
    return NextResponse.json(
      { error: 'Archivo demasiado grande (máx. 8MB)' },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const folder = process.env.CLOUDINARY_FOLDER ?? 'Duo';

  const uploadResult = await new Promise<{
    secure_url: string;
    width: number;
    height: number;
    bytes: number;
  }>((resolve, reject) => {
    const stream = cloudinaryClient.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error('No se pudo subir la imagen'));
          return;
        }
        resolve({
          secure_url: result.secure_url,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
        });
      }
    );
    stream.end(buffer);
  });

  const media = await prisma.media.create({
    data: {
      url: uploadResult.secure_url,
      alt: typeof alt === 'string' ? alt : null,
      width: uploadResult.width,
      height: uploadResult.height,
      size: uploadResult.bytes,
    },
  });

  return NextResponse.json({ data: media }, { status: 201 });
}
