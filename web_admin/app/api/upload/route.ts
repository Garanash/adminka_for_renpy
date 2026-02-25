import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { GAME_IMAGES_DIR, GAME_AUDIO_DIR } from '../_paths';

function sanitizeFilename(name: string): string {
  return name
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_.-]/g, '')
    .replace(/^\.+/, '') || 'image';
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const subdir = (formData.get('subdir') as string) || '';
    const targetName = (formData.get('targetName') as string) || '';

    if (!file) {
      return NextResponse.json({ ok: false, error: 'Файл не передан' }, { status: 400 });
    }

    const ext = path.extname(file.name)?.toLowerCase() || '.png';
    const allowedExts = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.webm', '.ogv', '.ogg'];
    const safeExt = allowedExts.includes(ext) ? ext : '.png';

    let fileName: string;
    if (targetName.trim()) {
      const base = sanitizeFilename(path.basename(targetName, path.extname(targetName)));
      const targetExt = path.extname(targetName)?.toLowerCase();
      const useExt = allowedExts.includes(targetExt || '') ? targetExt : safeExt;
      fileName = base ? `${base}${useExt}` : `file_${Date.now()}${safeExt}`;
    } else {
      const baseName = sanitizeFilename(path.basename(file.name, ext));
      fileName = `${baseName}_${Date.now()}${safeExt}`;
    }

    const targetDir = subdir === 'audio' ? GAME_AUDIO_DIR : (subdir ? path.join(GAME_IMAGES_DIR, subdir) : GAME_IMAGES_DIR);
    await fs.mkdir(targetDir, { recursive: true });
    const targetPath = path.join(targetDir, fileName);
    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(targetPath, Buffer.from(arrayBuffer));

    let relativePath: string;
    if (subdir === 'audio') {
      relativePath = `audio/${fileName}`;
    } else {
      relativePath = subdir ? `images/${subdir}/${fileName}` : `images/${fileName}`;
    }
    return NextResponse.json({ ok: true, path: relativePath, file: relativePath });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
