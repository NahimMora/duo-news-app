import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

export type R2Folder = 'img' | 'img_temp' | 'vid' | 'vid_temp';

const ALLOWED_FOLDERS = new Set<R2Folder>(['img', 'img_temp', 'vid', 'vid_temp']);

function getRequiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Falta configurar ${name}`);
  }
  return value;
}

function getR2Client() {
  const accountId = getRequiredEnv('R2_ACCOUNT_ID');
  const accessKeyId = getRequiredEnv('R2_ACCESS_KEY_ID');
  const secretAccessKey = getRequiredEnv('R2_SECRET_ACCESS_KEY');

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

export function resolveR2Folder(value: FormDataEntryValue | null, contentType: string): R2Folder {
  if (typeof value === 'string' && ALLOWED_FOLDERS.has(value as R2Folder)) {
    return value as R2Folder;
  }

  return contentType.startsWith('video/') ? 'vid' : 'img';
}

function sanitizeFilename(value: string) {
  const ext = value.includes('.') ? value.split('.').pop()?.toLowerCase() : '';
  const safeExt = ext?.replace(/[^a-z0-9]/g, '').slice(0, 8);
  return safeExt ? `${randomUUID()}.${safeExt}` : randomUUID();
}

export async function uploadToR2({
  file,
  buffer,
  folder,
}: {
  file: File;
  buffer: Buffer;
  folder: R2Folder;
}) {
  const bucket = getRequiredEnv('R2_BUCKET_NAME');
  const publicUrl = getRequiredEnv('R2_PUBLIC_URL').replace(/\/+$/, '');
  const key = `${folder}/${sanitizeFilename(file.name)}`;

  await getR2Client().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: file.type || 'application/octet-stream',
      CacheControl: folder.endsWith('_temp')
        ? 'public, max-age=86400'
        : 'public, max-age=31536000, immutable',
    })
  );

  return {
    key,
    url: `${publicUrl}/${key}`,
    size: buffer.byteLength,
  };
}
