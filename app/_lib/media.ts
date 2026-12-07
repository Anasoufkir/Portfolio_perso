// Photo de profil et CV : une version par défaut versionnée dans assets/,
// remplaçable depuis l'admin. La version uploadée est stockée dans MEDIA_DIR
// (volume persistant en Docker) et servie sans redémarrage.
import { readFile, stat, writeFile, rename, mkdir } from 'fs/promises';
import path from 'path';

export type MediaKind = 'photo' | 'cv';

export const MEDIA: Record<MediaKind, { file: string; contentType: string; maxSize: number; filename: string }> = {
  photo: { file: 'photo.jpg', contentType: 'image/jpeg', maxSize: 5 * 1024 * 1024, filename: 'photo.jpg' },
  cv: { file: 'Anas_Oufkir_CV.pdf', contentType: 'application/pdf', maxSize: 10 * 1024 * 1024, filename: 'Anas_Oufkir_CV.pdf' },
};

const mediaDir = () => process.env.MEDIA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), 'data', 'media');
const assetsDir = () => path.join(/*turbopackIgnore: true*/ process.cwd(), 'assets');

/** Vérifie la signature binaire du fichier (on ne se fie pas au type envoyé par le navigateur). */
export function hasValidSignature(kind: MediaKind, bytes: Buffer) {
  if (kind === 'photo') return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  return bytes.subarray(0, 5).toString('latin1') === '%PDF-';
}

export async function saveMedia(kind: MediaKind, bytes: Buffer) {
  const dir = mediaDir();
  await mkdir(dir, { recursive: true });
  const target = path.join(/*turbopackIgnore: true*/ dir, MEDIA[kind].file);
  const tmp = `${target}.${process.pid}.tmp`;
  await writeFile(tmp, bytes);
  await rename(tmp, target); // remplacement atomique
}

async function readFirst(paths: string[]) {
  for (const p of paths) {
    try {
      const [data, info] = await Promise.all([readFile(p), stat(p)]);
      return { data, mtime: info.mtime };
    } catch {
      // essaie le suivant
    }
  }
  return null;
}

export async function serveMedia(kind: MediaKind, download = false) {
  const m = MEDIA[kind];
  const found = await readFirst([path.join(/*turbopackIgnore: true*/ mediaDir(), m.file), path.join(/*turbopackIgnore: true*/ assetsDir(), m.file)]);
  if (!found) return new Response('Not found', { status: 404 });

  const headers: Record<string, string> = {
    'Content-Type': m.contentType,
    'Content-Length': String(found.data.length),
    'Last-Modified': found.mtime.toUTCString(),
    // Toujours revalider : un nouveau fichier uploadé est visible immédiatement.
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
  };
  if (download) headers['Content-Disposition'] = `inline; filename="${m.filename}"`;
  return new Response(new Uint8Array(found.data), { headers });
}
