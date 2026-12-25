import { randomUUID } from 'node:crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import { env } from '../env.js';

export const storageReady = () => {
  const r = env.r2;
  console.log('storageReady', r.endpoint, r.accessKeyId, r.secretAccessKey, r.bucket, r.publicUrl);
  return !!(r.endpoint && r.accessKeyId && r.secretAccessKey && r.bucket && r.publicUrl);
};

let client;
const s3 = () =>
  (client ||= new S3Client({
    region: 'auto',
    endpoint: env.r2.endpoint,
    credentials: { accessKeyId: env.r2.accessKeyId, secretAccessKey: env.r2.secretAccessKey },
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  }));

/** Turns the photo upright, limits it to 1600 px, saves it as WebP in R2. R2 does not resize, so it is done here. */
export async function storeImage(buffer) {
  const body = await sharp(buffer).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  const key = `aushfoods/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.webp`;
  await s3().send(new PutObjectCommand({ Bucket: env.r2.bucket, Key: key, Body: body, ContentType: 'image/webp', CacheControl: 'public, max-age=31536000, immutable' }));
  return { url: `${env.r2.publicUrl}/${key}`, publicId: key };
}
