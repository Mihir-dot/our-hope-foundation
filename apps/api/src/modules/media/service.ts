import fs from 'node:fs/promises';
import path from 'node:path';
import { nanoid } from 'nanoid';
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env, hasS3 } from '../../config/env.js';
import { s3 } from '../../config/s3.js';
import { ApiError } from '../../lib/ApiError.js';
import { listQuery } from '../../lib/listQuery.js';
import { present } from '../../lib/present.js';
import { Event } from '../events/model.js';
import { Page } from '../pages/model.js';
import { Program } from '../programs/model.js';
import { Resource } from '../resources/model.js';
import { Speaker } from '../speakers/model.js';
import { Story } from '../stories/model.js';
import { TeamMember } from '../team/model.js';
import { Media } from './model.js';

const MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

const IMAGES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const PDF = 'application/pdf';

export function mediaRoot() {
  return path.resolve(process.cwd(), env.LOCAL_MEDIA_DIR);
}

export function resolveMediaPath(key: string) {
  const root = mediaRoot();
  const full = path.resolve(root, key);
  if (full !== root && !full.startsWith(root + path.sep)) throw ApiError.badRequest('Invalid media path');
  return full;
}

export function safeFilename(name?: string | null) {
  const base = path.basename(String(name || 'file')).replace(/["\r\n\\;]/g, '_').trim();
  return base || 'file';
}

function detectMimeFromMagic(header: Buffer): string | null {
  if (header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    header.length >= 12 &&
    header.subarray(0, 4).toString('ascii') === 'RIFF' &&
    header.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  if (header.length >= 5 && header.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }
  return null;
}

async function sniffFileMime(filePath: string): Promise<string | null> {
  const handle = await fs.open(filePath, 'r');
  try {
    const buf = Buffer.alloc(16);
    const { bytesRead } = await handle.read(buf, 0, 16, 0);
    return detectMimeFromMagic(buf.subarray(0, bytesRead));
  } finally {
    await handle.close();
  }
}

function assertFile(mime: string, bytes: number, alt?: string) {
  if (bytes <= 0) throw ApiError.badRequest('That file is empty.');
  if (IMAGES.has(mime)) {
    if (bytes > 5 * 1024 * 1024) throw ApiError.badRequest('Images must be 5 MB or smaller.');
    if (!alt?.trim()) throw ApiError.badRequest('Please add a short image description (alt text) so visitors using screen readers know what the photo shows.');
    return;
  }
  if (mime === PDF) {
    if (bytes > 25 * 1024 * 1024) throw ApiError.badRequest('PDF files must be 25 MB or smaller.');
    return;
  }
  throw ApiError.badRequest('Please choose a JPEG, PNG, WebP image, or a PDF file.');
}

function visibilityFor(mime: string, requested?: string) {
  if (requested === 'public' || requested === 'private') return requested;
  return mime === PDF ? 'private' : 'public';
}

function presentMedia(row: unknown) {
  const doc = present<Record<string, unknown>>(row);
  if (doc.storage === 'local' && doc.id) {
    doc.url = `/api/v1/media/local/${doc.id}`;
  }
  return doc;
}

export async function listMedia(query: Record<string, unknown>) {
  const { page, limit, skip, filter } = listQuery(query, ['originalName', 'alt', 'mime']);
  const [rows, total] = await Promise.all([
    Media.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Media.countDocuments(filter),
  ]);
  return { items: rows.map((row) => presentMedia(row)), total, page, limit };
}

export async function getMedia(id: string) {
  const media = await Media.findById(id);
  if (!media) throw ApiError.notFound('Media not found');
  return media;
}

export async function presignMedia(
  input: { filename: string; mime: string; bytes: number; alt?: string; visibility?: 'public' | 'private' },
  userId: string,
) {
  assertFile(input.mime, input.bytes, input.alt);
  if (!hasS3 || !s3) {
    return { mode: 'local' as const, uploadUrl: '/api/v1/admin/media/upload' };
  }
  const visibility = visibilityFor(input.mime, input.visibility);
  const ext = MIME_EXT[input.mime] || '';
  const key = `${visibility}/${nanoid(16)}${ext}`;
  const media = await Media.create({
    key,
    visibility,
    mime: input.mime,
    bytes: input.bytes,
    alt: input.alt?.trim() ?? '',
    originalName: safeFilename(input.filename),
    storage: 's3',
    url: '',
    createdBy: userId,
  });
  const uploadUrl = await getSignedUrl(
    s3,
    new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
      ContentType: input.mime,
      ContentLength: input.bytes,
    }),
    { expiresIn: 300 },
  );
  return { mode: 's3' as const, uploadUrl, media: presentMedia(media) };
}

export async function saveLocalOrUpload(
  file: Express.Multer.File,
  meta: { alt?: string; visibility?: string },
  userId: string,
) {
  try {
    const detected = await sniffFileMime(file.path);
    if (!detected || !MIME_EXT[detected]) {
      throw ApiError.badRequest('That file is not a valid JPEG, PNG, WebP image, or PDF.');
    }
    assertFile(detected, file.size, meta.alt);
    const visibility = visibilityFor(detected, meta.visibility);
    const ext = MIME_EXT[detected];
    const filename = `${nanoid(16)}${ext}`;
    const key = `${visibility}/${filename}`;
    const cleanName = safeFilename(file.originalname);

    if (hasS3 && s3) {
      const body = await fs.readFile(file.path);
      await s3.send(
        new PutObjectCommand({
          Bucket: env.S3_BUCKET,
          Key: key,
          Body: body,
          ContentType: detected,
        }),
      );
      await fs.unlink(file.path).catch(() => undefined);
      const base = env.S3_PUBLIC_BASE_URL.replace(/\/$/, '');
      const media = await Media.create({
        key,
        visibility,
        mime: detected,
        bytes: file.size,
        alt: meta.alt?.trim() ?? '',
        originalName: cleanName,
        storage: 's3',
        url: visibility === 'public' && base ? `${base}/${key}` : '',
        createdBy: userId,
      });
      return presentMedia(media);
    }

    const dir = path.join(mediaRoot(), visibility);
    await fs.mkdir(dir, { recursive: true });
    await fs.rename(file.path, path.join(dir, filename));
    const media = await Media.create({
      key,
      visibility,
      mime: detected,
      bytes: file.size,
      alt: meta.alt?.trim() ?? '',
      originalName: cleanName,
      storage: 'local',
      url: '',
      createdBy: userId,
    });
    media.url = `/api/v1/media/local/${media._id}`;
    await media.save();
    return presentMedia(media);
  } catch (err) {
    await fs.unlink(file.path).catch(() => undefined);
    throw err;
  }
}

export async function completeMedia(id: string, input: { width?: number; height?: number }) {
  const media = await getMedia(id);
  if (input.width) media.width = input.width;
  if (input.height) media.height = input.height;
  if (media.storage === 's3' && media.visibility === 'public' && env.S3_PUBLIC_BASE_URL) {
    media.url = `${env.S3_PUBLIC_BASE_URL.replace(/\/$/, '')}/${media.key}`;
  }
  if (media.storage === 'local') {
    media.url = `/api/v1/media/local/${media._id}`;
  }
  await media.save();
  return presentMedia(media);
}

async function isReferenced(id: string) {
  const localUrl = `/api/v1/media/local/${id}`;
  const [program, event, story, speaker, team, resource, page] = await Promise.all([
    Program.exists({ coverId: id }),
    Event.exists({ coverId: id }),
    Story.exists({ coverId: id }),
    Speaker.exists({ photoId: id }),
    TeamMember.exists({ photoId: id }),
    Resource.exists({ fileId: id }),
    Page.exists({
      $or: [
        { 'blocks.data.imageId': id },
        { 'blocks.data.mediaId': id },
        { 'blocks.data.coverId': id },
        { 'blocks.data.fileId': id },
        { 'blocks.data.image': localUrl },
      ],
    }),
  ]);
  return Boolean(program || event || story || speaker || team || resource || page);
}

export async function deleteMedia(id: string) {
  const media = await getMedia(id);
  if (await isReferenced(id)) {
    throw ApiError.conflict('This file is still attached to a page or content item. Remove it from that item first.');
  }
  if (media.storage === 's3' && s3) {
    await s3.send(new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: media.key }));
  } else {
    await fs.unlink(resolveMediaPath(media.key)).catch(() => undefined);
  }
  await media.deleteOne();
}

export async function signedDownload(mediaId: string) {
  const media = await getMedia(mediaId);
  if (media.storage === 'local') {
    return { url: `/api/v1/media/local/${media.id}`, storage: 'local' as const, media };
  }
  if (!s3) throw ApiError.internal('File storage is not available');
  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: media.key }),
    { expiresIn: 120 },
  );
  return { url, storage: 's3' as const, media };
}
