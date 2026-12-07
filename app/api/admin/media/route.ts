// app/api/admin/media/route.ts — remplace la photo de profil ou le CV
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, isValidSessionToken } from '../../../_lib/auth';
import { MEDIA, MediaKind, hasValidSignature, saveMedia } from '../../../_lib/media';

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  if (!isValidSessionToken(cookieStore.get(SESSION_COOKIE)?.value)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const form = await req.formData();
  const kind = form.get('kind');
  const file = form.get('file');

  if (kind !== 'photo' && kind !== 'cv') {
    return NextResponse.json({ error: 'Type inconnu' }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Fichier manquant' }, { status: 400 });
  }
  const m = MEDIA[kind as MediaKind];
  if (file.size > m.maxSize) {
    return NextResponse.json({ error: `Fichier trop volumineux (${m.maxSize / 1024 / 1024} Mo max)` }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!hasValidSignature(kind, bytes)) {
    const expected = kind === 'photo' ? 'une image JPEG (.jpg)' : 'un PDF';
    return NextResponse.json({ error: `Le fichier doit être ${expected}` }, { status: 400 });
  }

  await saveMedia(kind, bytes);
  return NextResponse.json({ ok: true, url: kind === 'photo' ? '/photo.jpg' : '/Anas_Oufkir_CV.pdf' });
}
